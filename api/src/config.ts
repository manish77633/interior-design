import "dotenv/config";
import { resolve } from "node:path";
import { z } from "zod";

const env = z
  .object({
    DATABASE_URL: z.string().startsWith("mysql://"),
    WEB_ORIGIN: z.url().transform((value) => new URL(value).origin),
    JWT_SECRET: z.string().min(32),
    UPLOAD_DIR: z.string().min(1).default("./uploads"),
    PORT: z.coerce.number().int().positive().default(4401),
    HOST: z.string().default("0.0.0.0"),
    TRUST_PROXY: z.coerce.number().int().min(0).max(3).default(0),
    NODE_ENV: z.string().optional(),
  })
  .parse(process.env);

export const config = {
  ...env,
  UPLOAD_DIR: resolve(env.UPLOAD_DIR),
  secure: env.WEB_ORIGIN.startsWith("https:"),
};
