import express, { type ErrorRequestHandler } from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import multer from "multer";
import { z } from "zod";
import { Prisma } from "./generated/client.js";
import { config } from "./config.js";
import { db } from "./db.js";
import { publicRouter } from "./public.js";
import { adminRouter } from "./admin.js";
import { InvalidImage, InvalidVideo, publicUploads } from "./uploads.js";

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", config.TRUST_PROXY);
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: config.WEB_ORIGIN, credentials: true }));
app.use(express.json({ limit: "48kb" }));
app.use(cookieParser());
app.use(
  "/uploads",
  express.static(publicUploads, {
    immutable: true,
    maxAge: "365d",
    index: false,
    redirect: false,
    dotfiles: "deny",
  }),
);
app.get("/health", async (_req, res) => {
  await db.$queryRaw`SELECT 1`;
  res.json({ status: "ok" });
});
app.use("/admin", adminRouter);
app.use("/", publicRouter);
app.use((_req, res) => {
  res.status(404).json({ error: "Not found." });
});

const handleError: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof z.ZodError) {
    const issue = error.issues[0];
    return res
      .status(400)
      .json({
        error: `${issue.path.join(".") || "Request"}: ${issue.message}`,
      });
  }
  if (
    error instanceof InvalidImage ||
    error instanceof InvalidVideo ||
    error instanceof multer.MulterError
  )
    return res.status(400).json({ error: error.message });
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025")
      return res.status(404).json({ error: "Record not found." });
    if (error.code === "P2002" || error.code === "P2003")
      return res
        .status(409)
        .json({
          error:
            "The record conflicts with existing content or is still in use.",
        });
  }
  if (error instanceof SyntaxError && "status" in error && error.status === 400)
    return res.status(400).json({ error: "Invalid JSON." });
  if (error?.status === 404)
    return res.status(404).json({ error: "File not found." });
  if (error?.status === 413)
    return res.status(413).json({ error: "Request is too large." });
  console.error(error instanceof Error ? error.name : "Unknown error");
  res
    .status(500)
    .json({
      error: "The service could not complete the request. Please try again.",
    });
};
app.use(handleError);

const server = app.listen(config.PORT, config.HOST, () =>
  console.log(`Forma API listening on port ${config.PORT}`),
);
for (const signal of ["SIGTERM", "SIGINT"] as const)
  process.once(signal, () => {
    server.close(() => {
      void db.$disconnect().finally(() => process.exit(0));
    });
  });
