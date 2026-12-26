import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import bcrypt from "bcryptjs";
import type { z } from "zod";
import { db } from "./db.js";
import {
  authenticate,
  endSession,
  requireOrigin,
  startSession,
} from "./security.js";
import {
  categorySchema,
  projectSchema,
  projectImageSchema,
  comparisonSchema,
  bannerSchema,
  reviewSchema,
  faqSchema,
  settingSchema,
  statusSchema,
  loginSchema,
} from "./validation.js";
import {
  privateUploads,
  publicUploads,
  removePrivateImages,
  saveImage,
  saveVideo,
  upload,
  uploadName,
  videoUpload,
} from "./uploads.js";

export const adminRouter = Router();
adminRouter.use((_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
adminRouter.use(requireOrigin);
const loginLimit = rateLimit({
  windowMs: 15 * 60_000,
  limit: 8,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { error: "Too many login attempts. Try again later." },
});
const dummyHash = bcrypt.hashSync("unused-account-placeholder", 12);
adminRouter.post("/login", loginLimit, async (req, res) => {
  const input = loginSchema.parse(req.body);
  const user = await db.adminUser.findUnique({ where: { email: input.email } });
  const valid = await bcrypt.compare(
    input.password,
    user?.passwordHash ?? dummyHash,
  );
  if (!user || !valid)
    return res.status(401).json({ error: "Email or password is incorrect." });
  startSession(res, user.id);
  res.json({ email: user.email });
});
adminRouter.post("/logout", (_req, res) => {
  endSession(res);
  res.sendStatus(204);
});
adminRouter.use(authenticate);
adminRouter.get("/me", (_req, res) => {
  res.json(res.locals.admin);
});

type Operations<T> = {
  list: () => Promise<unknown>;
  create: (input: T) => Promise<unknown>;
  update: (id: string, input: T) => Promise<unknown>;
  remove: (id: string) => Promise<unknown>;
};
function register<T>(path: string, schema: z.ZodType<T>, ops: Operations<T>) {
  adminRouter.get(`/${path}`, async (_req, res) => {
    res.json(await ops.list());
  });
  adminRouter.post(`/${path}`, async (req, res) => {
    res.status(201).json(await ops.create(schema.parse(req.body)));
  });
  adminRouter.put(`/${path}/:id`, async (req, res) => {
    res.json(await ops.update(req.params.id, schema.parse(req.body)));
  });
  adminRouter.delete(`/${path}/:id`, async (req, res) => {
    await ops.remove(req.params.id);
    res.sendStatus(204);
  });
}

register("categories", categorySchema, {
  list: async () =>
    db.category.findMany({
      include: { _count: { select: { projects: true } } },
      orderBy: { sortOrder: "asc" },
    }),
  create: async (data) => db.category.create({ data }),
  update: async (id, data) => db.category.update({ where: { id }, data }),
  remove: async (id) => db.category.delete({ where: { id } }),
});
register("projects", projectSchema, {
  list: async () =>
    db.project.findMany({
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    }),
  create: async (data) => db.project.create({ data }),
  update: async (id, data) => db.project.update({ where: { id }, data }),
  remove: async (id) => db.project.delete({ where: { id } }),
});
register("project-images", projectImageSchema, {
  list: async () =>
    db.projectImage.findMany({
      include: { project: { select: { id: true, name: true, slug: true } } },
      orderBy: { sortOrder: "asc" },
    }),
  create: async (data) => db.projectImage.create({ data }),
  update: async (id, data) => db.projectImage.update({ where: { id }, data }),
  remove: async (id) => db.projectImage.delete({ where: { id } }),
});
register("comparisons", comparisonSchema, {
  list: async () => db.beforeAfter.findMany(),
  create: async (data) => db.beforeAfter.create({ data }),
  update: async (id, data) => db.beforeAfter.update({ where: { id }, data }),
  remove: async (id) => db.beforeAfter.delete({ where: { id } }),
});
register("banners", bannerSchema, {
  list: async () => db.banner.findMany({ orderBy: { sortOrder: "asc" } }),
  create: async (data) => db.banner.create({ data }),
  update: async (id, data) => db.banner.update({ where: { id }, data }),
  remove: async (id) => db.banner.delete({ where: { id } }),
});
register("reviews", reviewSchema, {
  list: async () => db.review.findMany({ orderBy: { reviewedAt: "desc" } }),
  create: async (data) => db.review.create({ data }),
  update: async (id, data) => db.review.update({ where: { id }, data }),
  remove: async (id) => db.review.delete({ where: { id } }),
});
register("faqs", faqSchema, {
  list: async () => db.faq.findMany({ orderBy: { sortOrder: "asc" } }),
  create: async (data) => db.faq.create({ data }),
  update: async (id, data) => db.faq.update({ where: { id }, data }),
  remove: async (id) => db.faq.delete({ where: { id } }),
});
register("settings", settingSchema, {
  list: async () => db.setting.findMany(),
  create: async (data) => db.setting.create({ data }),
  update: async (id, data) => db.setting.update({ where: { id }, data }),
  remove: async (id) => db.setting.delete({ where: { id } }),
});
adminRouter.get("/dashboard", async (_req, res) => {
  const [
    designs,
    publishedDesigns,
    featuredDesigns,
    categories,
    publishedCategories,
    newEnquiries,
    contactedEnquiries,
    quotedEnquiries,
    closedEnquiries,
    enquiries,
    reviews,
    publishedReviews,
    comparisons,
    publishedComparisons,
    banners,
    activeBanners,
    faqs,
    publishedFaqs,
    projectImages,
    recentEnquiries,
    recentDesigns,
  ] = await Promise.all([
    db.project.count(),
    db.project.count({ where: { published: true } }),
    db.project.count({ where: { featured: true } }),
    db.category.count(),
    db.category.count({ where: { published: true } }),
    db.enquiry.count({ where: { status: "NEW" } }),
    db.enquiry.count({ where: { status: "CONTACTED" } }),
    db.enquiry.count({ where: { status: "QUOTED" } }),
    db.enquiry.count({ where: { status: "CLOSED" } }),
    db.enquiry.count(),
    db.review.count(),
    db.review.count({ where: { published: true, verified: true } }),
    db.beforeAfter.count(),
    db.beforeAfter.count({ where: { published: true, sameSiteVerified: true } }),
    db.banner.count(),
    db.banner.count({ where: { published: true } }),
    db.faq.count(),
    db.faq.count({ where: { published: true, verified: true } }),
    db.projectImage.count(),
    db.enquiry.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
    db.project.findMany({
      include: {
        category: { select: { name: true, slug: true } },
        _count: { select: { images: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);
  res.json({
    designs,
    categories,
    newEnquiries,
    enquiries,
    publishedDesigns,
    featuredDesigns,
    publishedCategories,
    reviews,
    publishedReviews,
    comparisons,
    publishedComparisons,
    banners,
    activeBanners,
    faqs,
    publishedFaqs,
    projectImages,
    enquiriesByStatus: {
      NEW: newEnquiries,
      CONTACTED: contactedEnquiries,
      QUOTED: quotedEnquiries,
      CLOSED: closedEnquiries,
    },
    recentEnquiries,
    recentDesigns,
  });
});
adminRouter.get("/enquiries", async (_req, res) => {
  res.json(
    await db.enquiry.findMany({ orderBy: { createdAt: "desc" }, take: 250 }),
  );
});
adminRouter.patch("/enquiries/:id", async (req, res) => {
  res.json(
    await db.enquiry.update({
      where: { id: req.params.id },
      data: statusSchema.parse(req.body),
    }),
  );
});
adminRouter.delete("/enquiries/:id", async (req, res) => {
  const existing = await db.enquiry.delete({ where: { id: req.params.id } });
  if (Array.isArray(existing.photos)) {
    const names = existing.photos.filter(
      (item): item is string => typeof item === "string" && uploadName.test(item),
    );
    if (names.length) await removePrivateImages(names);
  }
  res.sendStatus(204);
});
adminRouter.get("/enquiries/:id/photos/:file", async (req, res) => {
  const { id, file } = req.params;
  const enquiry = await db.enquiry.findUnique({
    where: { id },
    select: { photos: true },
  });
  if (
    !uploadName.test(file) ||
    !Array.isArray(enquiry?.photos) ||
    !enquiry.photos.includes(file)
  )
    return res.status(404).json({ error: "Photo not found." });
  return res.sendFile(file, {
    root: privateUploads,
    dotfiles: "deny",
    cacheControl: false,
  });
});
adminRouter.post("/upload", upload.single("file"), async (req, res) => {
  if (!req.file)
    return res.status(400).json({ error: "Choose an image to upload." });
  const file = await saveImage(req.file, publicUploads);
  res.status(201).json({ url: `/uploads/${file}` });
});
adminRouter.post(
  "/upload-video",
  videoUpload.single("file"),
  async (req, res) => {
    if (!req.file)
      return res.status(400).json({ error: "Choose a video to upload." });
    const file = await saveVideo(req.file, publicUploads);
    res.status(201).json({ url: `/uploads/${file}` });
  },
);
