import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import multer from "multer";
import sharp from "sharp";
import { config } from "./config.js";

export const publicUploads = join(config.UPLOAD_DIR, "public");
export const privateUploads = join(config.UPLOAD_DIR, "private");
export const uploadName = /^[a-f0-9-]{36}\.webp$/;
const allowed = new Set(["jpeg", "png", "webp"]);
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: 3,
    fileSize: 5 * 1024 * 1024,
    fields: 12,
    fieldSize: 4096,
    parts: 16,
  },
  fileFilter: (_req, file, callback) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype))
      return callback(new InvalidImage());
    callback(null, true);
  },
});

export class InvalidImage extends Error {
  constructor() {
    super("Use JPEG, PNG or WebP images, up to 5 MB each.");
  }
}

export class InvalidVideo extends Error {
  constructor() {
    super("Use MP4, WebM or MOV videos, up to 40 MB.");
  }
}

const allowedVideoMimes = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

export const videoUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: 1,
    fileSize: 40 * 1024 * 1024,
    fields: 4,
    fieldSize: 4096,
    parts: 6,
  },
  fileFilter: (_req, file, callback) => {
    if (!allowedVideoMimes.has(file.mimetype))
      return callback(new InvalidVideo());
    callback(null, true);
  },
});

function detectVideoExtension(buffer: Buffer): "mp4" | "webm" | null {
  if (buffer.length < 12) return null;
  // WebM / Matroska EBML header: 1A 45 DF A3
  if (
    buffer[0] === 0x1a &&
    buffer[1] === 0x45 &&
    buffer[2] === 0xdf &&
    buffer[3] === 0xa3
  ) {
    return "webm";
  }
  // ISO BMFF (MP4 / QuickTime MOV): "ftyp" at offset 4
  if (buffer.subarray(4, 8).toString("ascii") === "ftyp") {
    return "mp4";
  }
  return null;
}

export async function saveVideo(file: Express.Multer.File, directory: string) {
  const ext = detectVideoExtension(file.buffer);
  if (!ext) throw new InvalidVideo();
  const name = `${randomUUID()}.${ext}`;
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, name), file.buffer, { flag: "wx" });
  return name;
}

export async function saveImage(file: Express.Multer.File, directory: string) {
  const name = `${randomUUID()}.webp`;
  const photo = sharp(file.buffer, { limitInputPixels: 24_000_000 });
  let buffer: Buffer;
  try {
    const meta = await photo.metadata();
    if (!meta.format || !allowed.has(meta.format)) throw new InvalidImage();
    buffer = await photo
      .rotate()
      .resize({
        width: 1920,
        height: 1920,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    throw new InvalidImage();
  }
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, name), buffer, { flag: "wx" });
  return name;
}

export async function removePrivateImages(names: string[]) {
  await Promise.allSettled(
    names.map((name) => unlink(join(privateUploads, name))),
  );
}
