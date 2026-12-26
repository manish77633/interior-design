import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { Prisma, type Project } from "./generated/client.js";
import { db } from "./db.js";
import { requireOrigin } from "./security.js";
import { enquirySchema, listingSchema } from "./validation.js";
import {
  privateUploads,
  removePrivateImages,
  saveImage,
  upload,
} from "./uploads.js";

export const publicRouter = Router();
const published = { published: true } as const;
const projectScope = { ...published, category: published } as const;
const projectInclude = {
  category: { select: { slug: true } },
  images: { orderBy: { sortOrder: "asc" as const } },
};
type IncludedProject = Project & {
  category: { slug: string };
  images: { imageUrl: string; alt: string }[];
};

function mapProject(project: IncludedProject) {
  return {
    slug: project.slug,
    name: project.name,
    description: project.description,
    categorySlug: project.category.slug,
    image: { src: project.coverUrl, alt: project.coverAlt },
    gallery: project.images.map(({ imageUrl, alt }) => ({
      src: imageUrl,
      alt,
    })),
    video: project.videoUrl ?? undefined,
    specifications: project.specifications,
    startingPrice: project.startingPrice,
    featured: project.featured,
    sample: project.sample,
  };
}

publicRouter.get("/categories", async (_req, res) => {
  res.json(
    await db.category.findMany({
      where: published,
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
  );
});
publicRouter.get("/projects", async (req, res) => {
  const query = listingSchema.parse(req.query);
  const where: Prisma.ProjectWhereInput = {
    ...projectScope,
    category: { ...published, slug: query.category },
    ...(query.q
      ? {
          OR: [
            { name: { contains: query.q } },
            { description: { contains: query.q } },
          ],
        }
      : {}),
  };
  const [items, total] = await db.$transaction([
    db.project.findMany({
      where,
      include: projectInclude,
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }, { slug: "asc" }],
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
    db.project.count({ where }),
  ]);
  res.json({
    items: items.map(mapProject),
    total,
    page: query.page,
    limit: query.limit,
  });
});
publicRouter.get("/projects/:slug", async (req, res) => {
  const project = await db.project.findFirst({
    where: { ...projectScope, slug: req.params.slug },
    include: projectInclude,
  });
  if (!project) return res.status(404).json({ error: "Design not found." });
  res.json(mapProject(project));
});
publicRouter.get("/home", async (_req, res) => {
  const [categories, projects, comparisons, banners, reviews, faqs, settings] =
    await Promise.all([
      db.category.findMany({ where: published, orderBy: { sortOrder: "asc" } }),
      db.project.findMany({
        where: projectScope,
        include: projectInclude,
        take: 48,
        orderBy: [{ featured: "desc" }, { createdAt: "desc" }, { slug: "asc" }],
      }),
      db.beforeAfter.findMany({
        where: { ...published, sameSiteVerified: true },
      }),
      db.banner.findMany({
        where: {
          ...published,
          OR: [{ slot: "hero", endsAt: null }, { endsAt: { gt: new Date() } }],
        },
        orderBy: { sortOrder: "asc" },
      }),
      db.review.findMany({
        where: { ...published, verified: true },
        orderBy: { reviewedAt: "desc" },
        take: 24,
      }),
      db.faq.findMany({
        where: { ...published, verified: true },
        orderBy: { sortOrder: "asc" },
      }),
      db.setting.findMany({
        where: { key: { in: ["materialLogos", "videoUrl"] } },
      }),
    ]);
  res.json({
    categories,
    projects: projects.map(mapProject),
    comparisons,
    banners,
    reviews,
    faqs,
    settings: Object.fromEntries(
      settings.map(({ key, value }) => [key, value]),
    ),
  });
});

const enquiryLimit = rateLimit({
  windowMs: 15 * 60_000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many enquiries. Please try again later." },
});
publicRouter.post(
  "/enquiries",
  requireOrigin,
  enquiryLimit,
  upload.array("photos", 3),
  async (req, res) => {
    const { website, ...fields } = enquirySchema.parse(req.body);
    if (website) return res.status(202).json({ received: true });
    const prior = await db.enquiry.findUnique({
      where: { requestId: fields.requestId },
      select: { id: true },
    });
    if (prior) return res.status(200).json({ received: true });
    const photos: string[] = [];
    try {
      for (const file of (req.files as Express.Multer.File[] | undefined) ?? [])
        photos.push(await saveImage(file, privateUploads));
      await db.enquiry.create({ data: { ...fields, photos } });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        await removePrivateImages(photos);
        return res.status(200).json({ received: true });
      }
      // A database connection can fail after commit. Check the idempotency key before removing files.
      let committed: { photos: Prisma.JsonValue } | null;
      try {
        committed = await db.enquiry.findUnique({
          where: { requestId: fields.requestId },
          select: { photos: true },
        });
      } catch {
        throw error;
      }
      const used = Array.isArray(committed?.photos) ? committed.photos : [];
      await removePrivateImages(
        photos.filter((photo) => !used.includes(photo)),
      );
      if (committed) return res.status(200).json({ received: true });
      throw error;
    }
    res.status(201).json({ received: true });
  },
);
