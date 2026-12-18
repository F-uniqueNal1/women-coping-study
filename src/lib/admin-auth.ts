import crypto from "node:crypto";
import { NextRequest } from "next/server";

function sha256(value: string) {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

export function getExpectedAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "research-admin-change-me";
}

export function verifyAdminPassword(candidate: string): boolean {
  const expected = getExpectedAdminPassword();
  if (!expected || !candidate) return false;
  return crypto.timingSafeEqual(sha256(candidate), sha256(expected));
}

export function isAdminAuthorized(req: NextRequest): boolean {
  const headerPassword = req.headers.get("x-admin-password");
  if (headerPassword && verifyAdminPassword(headerPassword)) {
    return true;
  }

  const authHeader = req.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (verifyAdminPassword(token)) return true;
  }

  const queryPassword = req.nextUrl.searchParams.get("password");
  if (queryPassword && verifyAdminPassword(queryPassword)) {
    return true;
  }

  return false;
}
