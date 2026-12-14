import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "./config.js";
import { db } from "./db.js";

const cookie = "forma_admin";
const sessionTime = 8 * 60 * 60;
const issuer = "forma-interiors-api";
const options = {
  httpOnly: true,
  secure: config.secure,
  sameSite: "lax" as const,
  path: "/admin",
};

export function startSession(res: Response, id: string) {
  const token = jwt.sign({}, config.JWT_SECRET, {
    algorithm: "HS256",
    issuer,
    subject: id,
    expiresIn: sessionTime,
  });
  res.cookie(cookie, token, { ...options, maxAge: sessionTime * 1000 });
}

export function endSession(res: Response) {
  res.clearCookie(cookie, options);
}

export function requireOrigin(req: Request, res: Response, next: NextFunction) {
  if (
    ["GET", "HEAD", "OPTIONS"].includes(req.method) ||
    req.get("origin") === config.WEB_ORIGIN
  )
    return next();
  res.status(403).json({ error: "Request origin is not allowed." });
}

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  let id: string | undefined;
  try {
    const token = req.cookies[cookie];
    if (typeof token === "string") {
      const decoded = jwt.verify(token, config.JWT_SECRET, {
        algorithms: ["HS256"],
        issuer,
      });
      if (typeof decoded !== "string") id = decoded.sub;
    }
  } catch {
    /* Invalid and expired sessions use the login screen. */
  }
  if (!id) return res.status(401).json({ error: "Sign in to continue." });
  const admin = await db.adminUser.findUnique({
    where: { id },
    select: { id: true, email: true },
  });
  if (!admin) return res.status(401).json({ error: "Sign in to continue." });
  res.locals.admin = admin;
  next();
}
