import { browserApi, mediaUrl } from "@/lib/api";

export type AdminSection =
  | "dashboard"
  | "enquiries"
  | "projects"
  | "categories"
  | "project-images"
  | "comparisons"
  | "banners"
  | "reviews"
  | "faqs"
  | "settings";

export type EnquiryStatus = "NEW" | "CONTACTED" | "QUOTED" | "CLOSED";

export type AdminCategory = {
  id: string;
  slug: string;
  name: string;
  description: string;
  imageUrl: string | null;
  sortOrder: number;
  published: boolean;
  _count?: { projects: number };
};

export type AdminProjectImage = {
  id: string;
  projectId: string;
  imageUrl: string;
  alt: string;
  sortOrder: number;
  project?: { id: string; name: string; slug: string };
};

export type AdminProject = {
  id: string;
  slug: string;
  name: string;
  description: string;
  categoryId: string;
  coverUrl: string;
  coverAlt: string;
  videoUrl: string | null;
  specifications: Record<string, string> | null;
  startingPrice: number | null;
  featured: boolean;
  published: boolean;
  sample: boolean;
  createdAt: string;
  category?: { id: string; name: string; slug: string };
  images?: AdminProjectImage[];
  _count?: { images: number };
};

export type AdminComparison = {
  id: string;
  category: string;
  title: string;
  beforeUrl: string;
  afterUrl: string;
  sameSiteVerified: boolean;
  published: boolean;
};

export type AdminBanner = {
  id: string;
  slot: "hero" | "offer";
  title: string;
  subtitle: string | null;
  imageUrl: string;
  link: string | null;
  endsAt: string | null;
  sortOrder: number;
  published: boolean;
};

export type AdminReview = {
  id: string;
  name: string;
  city: string;
  rating: number;
  text: string;
  imageUrl: string | null;
  reviewedAt: string;
  verified: boolean;
  published: boolean;
};

export type AdminFaq = {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
  verified: boolean;
  published: boolean;
};

export type AdminEnquiry = {
  id: string;
  requestId: string;
  name: string;
  phone: string;
  city: string;
  workType: string;
  area: string | null;
  project: string | null;
  message: string | null;
  photos: string[];
  status: EnquiryStatus;
  createdAt: string;
};

export type AdminSetting = {
  id: string;
  key: "materialLogos" | "videoUrl" | string;
  value: unknown;
};

export type DashboardData = {
  designs: number;
  categories: number;
  newEnquiries: number;
  enquiries: number;
  publishedDesigns?: number;
  featuredDesigns?: number;
  publishedCategories?: number;
  reviews?: number;
  publishedReviews?: number;
  comparisons?: number;
  publishedComparisons?: number;
  banners?: number;
  activeBanners?: number;
  faqs?: number;
  publishedFaqs?: number;
  projectImages?: number;
  enquiriesByStatus?: Record<EnquiryStatus, number>;
  recentEnquiries?: AdminEnquiry[];
  recentDesigns?: AdminProject[];
};

export type ToastItem = {
  id: string;
  type: "success" | "error" | "info";
  message: string;
};

export const STATUS_OPTIONS: EnquiryStatus[] = [
  "NEW",
  "CONTACTED",
  "QUOTED",
  "CLOSED",
];

export const ENQUIRY_STATUS_META: Record<
  EnquiryStatus,
  {
    label: string;
    bg: string;
    text: string;
    border: string;
    dot: string;
    bar: string;
  }
> = {
  NEW: {
    label: "New Lead",
    bg: "bg-[#fff4ec]",
    text: "text-[#a63f07]",
    border: "border-[#f3cdb2]",
    dot: "bg-[#e8691e]",
    bar: "bg-[#e8691e]",
  },
  CONTACTED: {
    label: "Contacted",
    bg: "bg-[#eef5ff]",
    text: "text-[#1d4ed8]",
    border: "border-[#c7ddfe]",
    dot: "bg-[#2563eb]",
    bar: "bg-[#2563eb]",
  },
  QUOTED: {
    label: "Quoted",
    bg: "bg-[#f5f1ff]",
    text: "text-[#6d28d9]",
    border: "border-[#dcd0fe]",
    dot: "bg-[#7c3aed]",
    bar: "bg-[#7c3aed]",
  },
  CLOSED: {
    label: "Closed",
    bg: "bg-[#edf9f1]",
    text: "text-[#1e7a41]",
    border: "border-[#bce8cb]",
    dot: "bg-[#3ba55d]",
    bar: "bg-[#3ba55d]",
  },
};

export class RequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export async function adminRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${browserApi}/admin/${path}`, {
    credentials: "include",
    ...options,
  });
  if (response.status === 204) return undefined as T;
  let result: { error?: string } & Record<string, unknown> = {};
  try {
    result = (await response.json()) as { error?: string } & Record<
      string,
      unknown
    >;
  } catch {
    if (!response.ok) {
      throw new RequestError("Request failed.", response.status);
    }
  }
  if (!response.ok) {
    throw new RequestError(
      typeof result.error === "string" ? result.error : "Request failed.",
      response.status,
    );
  }
  return result as unknown as T;
}

export function jsonBody(method: string, body: unknown): RequestInit {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

export async function uploadAdminImage(file: File): Promise<string> {
  const data = new FormData();
  data.append("file", file);
  const res = await adminRequest<{ url: string }>("upload", {
    method: "POST",
    body: data,
  });
  return res.url;
}

export async function uploadAdminVideo(file: File): Promise<string> {
  const data = new FormData();
  data.append("file", file);
  const res = await adminRequest<{ url: string }>("upload-video", {
    method: "POST",
    body: data,
  });
  return res.url;
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "The request failed.";
}

export function resolveAdminMedia(url: string | null | undefined): string {
  if (!url) return "";
  return mediaUrl(url);
}

export function enquiryPhotoUrl(enquiryId: string, filename: string): string {
  return `${browserApi}/admin/enquiries/${enquiryId}/photos/${encodeURIComponent(filename)}`;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100);
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(d);
}

export function formatRelativeTime(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return formatDate(iso);
}

export function formatINR(amount: number | null | undefined): string {
  if (amount == null) return "Quote on request";
  return `₹${new Intl.NumberFormat("en-IN").format(amount)} / sq ft`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
