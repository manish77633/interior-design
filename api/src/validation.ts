import { z } from "zod";

const name = z.string().trim().min(1).max(190);
const long = z.string().trim().min(1).max(4000);
const slug = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const id = z.string().min(1).max(64);
const url = z
  .string()
  .max(2048)
  .refine((value) => {
    if (
      value.startsWith("/") &&
      !value.startsWith("//") &&
      !value.includes("\\")
    )
      return true;
    try {
      return ["https:", "http:"].includes(new URL(value).protocol);
    } catch {
      return false;
    }
  }, "Use an http(s) URL or a local path.");
const order = z.number().int().min(0).max(9999).default(0);
const published = z.boolean().default(false);
const date = z.iso
  .datetime({ offset: true })
  .transform((value) => new Date(value));

export const categorySchema = z.object({
  slug,
  name,
  description: long,
  imageUrl: url.nullable().default(null),
  sortOrder: order,
  published,
});
export const projectSchema = z.object({
  slug,
  name,
  description: long,
  categoryId: id,
  coverUrl: url,
  coverAlt: name,
  videoUrl: url.nullable().optional().default(null),
  specifications: z.record(z.string().max(80), z.string().max(300)).optional(),
  startingPrice: z
    .number()
    .int()
    .positive()
    .max(10_000_000)
    .nullable()
    .default(null),
  featured: z.boolean().default(false),
  published,
  sample: z.boolean().default(false),
});
export const projectImageSchema = z.object({
  projectId: id,
  imageUrl: url,
  alt: name,
  sortOrder: order,
});
export const comparisonSchema = z.object({
  title: name,
  category: slug,
  beforeUrl: url,
  afterUrl: url,
  published,
  sameSiteVerified: z.boolean().default(false),
});
export const bannerSchema = z
  .object({
    title: name,
    subtitle: long.nullable().default(null),
    slot: z.enum(["hero", "offer"]),
    imageUrl: url,
    link: url.nullable().default(null),
    endsAt: date.nullable().default(null),
    sortOrder: order,
    published,
  })
  .refine(
    (banner) =>
      banner.slot !== "offer" || !banner.published || banner.endsAt !== null,
    { path: ["endsAt"], message: "A published offer needs an expiry time." },
  );
export const reviewSchema = z.object({
  name,
  city: name,
  rating: z.number().int().min(1).max(5),
  text: long,
  imageUrl: url.nullable().default(null),
  reviewedAt: date,
  verified: z.boolean().default(false),
  published,
});
export const faqSchema = z.object({
  question: name,
  answer: long,
  sortOrder: order,
  verified: z.boolean().default(false),
  published,
});
export const settingSchema = z
  .object({
    key: z.enum(["materialLogos", "videoUrl"]),
    value: z.union([z.array(z.object({ name, url })).max(24), url]),
  })
  .refine((value) =>
    value.key === "materialLogos"
      ? Array.isArray(value.value)
      : typeof value.value === "string",
  );
export const statusSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "QUOTED", "CLOSED"]),
});
export const loginSchema = z.object({
  email: z
    .email()
    .max(190)
    .transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(72),
});
export const listingSchema = z.object({
  category: slug.optional(),
  q: z.string().trim().max(80).optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(60).default(12),
});
export const enquirySchema = z.object({
  requestId: z.uuid(),
  name: z.string().trim().min(2).max(90),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d ()-]{7,20}$/)
    .refine((value) => /\d{7,15}$/.test(value.replace(/\D/g, ""))),
  city: z.string().trim().min(2).max(90),
  workType: name,
  area: z
    .string()
    .trim()
    .max(80)
    .transform((value) => value || undefined)
    .optional(),
  project: z
    .string()
    .trim()
    .max(100)
    .transform((value) => value || undefined)
    .optional(),
  message: z
    .string()
    .trim()
    .max(2000)
    .transform((value) => value || undefined)
    .optional(),
  website: z.string().max(256).optional(),
});
