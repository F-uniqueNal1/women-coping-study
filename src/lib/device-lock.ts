import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export const DEVICE_LOCK_COOKIE = "study_device_lock";

function getDeviceSalt(): string {
  return process.env.ADMIN_PASSWORD || "study-device-salt-v1";
}

export function computeDeviceHash(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for") || "";
  const ip =
    forwarded.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local-client";
  const ua = req.headers.get("user-agent") || "unknown-ua";

  // One-way SHA-256 HMAC hash; raw IP and User-Agent are never persisted.
  return crypto
    .createHmac("sha256", getDeviceSalt())
    .update(`${ip}|${ua}`, "utf8")
    .digest("hex");
}

export async function isOnePerDeviceEnabled(): Promise<boolean> {
  const cfg = await prisma.studyConfig.upsert({
    where: { id: "default" },
    create: { id: "default", limitOnePerDevice: true },
    update: {},
  });
  return cfg.limitOnePerDevice;
}

export async function checkDeviceEligibility(req: NextRequest): Promise<{
  allowed: boolean;
  deviceHash: string;
  limitEnabled: boolean;
}> {
  const deviceHash = computeDeviceHash(req);
  const limitEnabled = await isOnePerDeviceEnabled();

  if (!limitEnabled) {
    return { allowed: true, deviceHash, limitEnabled };
  }

  const cookieLock = req.cookies.get(DEVICE_LOCK_COOKIE)?.value;
  if (cookieLock === "1") {
    return { allowed: false, deviceHash, limitEnabled };
  }

  const existingCompleted = await prisma.researchSession.findFirst({
    where: {
      deviceHash,
      status: "COMPLETED",
    },
    select: { id: true },
  });

  if (existingCompleted) {
    return { allowed: false, deviceHash, limitEnabled };
  }

  return { allowed: true, deviceHash, limitEnabled };
}
