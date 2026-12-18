import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { getFullInstrument } from "@/lib/instrument";
import { isOnePerDeviceEnabled } from "@/lib/device-lock";
import {
  createFeelingSchema,
  createScenarioSchema,
  scenarioOptionSchema,
} from "@/lib/validations";
import { DOMAIN_LABELS, PRESSURE_LABELS } from "@/data/scenarios";

export async function GET(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const [instrument, limitOnePerDevice] = await Promise.all([
    getFullInstrument(),
    isOnePerDeviceEnabled(),
  ]);
  return NextResponse.json(
    { ...instrument, limitOnePerDevice },
    {
      headers: { "Cache-Control": "no-store" },
    }
  );
}

export async function POST(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const kind = body?.kind;

    if (kind === "feeling") {
      const parsed = createFeelingSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "بيانات الشعور غير صالحة." },
          { status: 400 }
        );
      }

      const maxOrder = await prisma.feelingTag.aggregate({
        _max: { order: true },
      });
      const code = `custom_f_${crypto.randomBytes(3).toString("hex")}`;
      const created = await prisma.feelingTag.create({
        data: {
          code,
          label: parsed.data.label,
          labelEn: parsed.data.labelEn || parsed.data.label,
          valence: parsed.data.valence,
          order: (maxOrder._max.order ?? 12) + 1,
          active: true,
        },
      });
      return NextResponse.json({ ok: true, feeling: created }, { status: 201 });
    }

    if (kind === "scenario") {
      const parsed = createScenarioSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "بيانات الموقف غير صالحة." },
          { status: 400 }
        );
      }

      const maxOrder = await prisma.instrumentScenario.aggregate({
        _max: { order: true },
      });
      const nextOrder = (maxOrder._max.order ?? 10) + 1;
      const id = `scn_${String(nextOrder).padStart(2, "0")}_${crypto
        .randomBytes(3)
        .toString("hex")}`;

      const created = await prisma.instrumentScenario.create({
        data: {
          id,
          order: nextOrder,
          domain: parsed.data.domain,
          domainLabel: DOMAIN_LABELS[parsed.data.domain],
          pressureLevel: parsed.data.pressureLevel,
          pressureLabel: PRESSURE_LABELS[parsed.data.pressureLevel],
          title: parsed.data.title,
          titleEn: parsed.data.titleEn || parsed.data.title,
          vignette: parsed.data.vignette,
          vignetteMale: parsed.data.vignetteMale || parsed.data.vignette,
          vignetteEn: parsed.data.vignetteEn || parsed.data.vignette,
          optionsJson: JSON.stringify(parsed.data.options),
          active: true,
        },
      });

      return NextResponse.json({ ok: true, scenario: created }, { status: 201 });
    }

    if (kind === "action") {
      const scenarioId = String(body?.scenarioId || "");
      const parsedOpt = scenarioOptionSchema.safeParse(body?.option);
      if (!scenarioId || !parsedOpt.success) {
        return NextResponse.json(
          { error: "بيانات الفعل المقترح غير صالحة." },
          { status: 400 }
        );
      }

      const scenario = await prisma.instrumentScenario.findUnique({
        where: { id: scenarioId },
      });
      if (!scenario) {
        return NextResponse.json({ error: "الموقف غير موجود." }, { status: 404 });
      }

      const existingOptions = JSON.parse(scenario.optionsJson) as Array<{
        id: string;
        text: string;
        textMale?: string;
        textEn?: string;
        weights: Record<string, number>;
      }>;
      const filtered = existingOptions.filter((o) => o.id !== parsedOpt.data.id);
      filtered.push({
        ...parsedOpt.data,
        textMale: parsedOpt.data.textMale || parsedOpt.data.text,
        textEn: parsedOpt.data.textEn || parsedOpt.data.text,
      });

      await prisma.instrumentScenario.update({
        where: { id: scenarioId },
        data: { optionsJson: JSON.stringify(filtered) },
      });

      return NextResponse.json({ ok: true }, { status: 200 });
    }

    return NextResponse.json({ error: "Unknown kind" }, { status: 400 });
  } catch (error) {
    console.error("Failed to update instrument:", error);
    return NextResponse.json(
      { error: "تعذّر تحديث الأداة البحثية." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    if (body?.kind === "toggle_scenario") {
      const id = String(body.id || "");
      const active = Boolean(body.active);
      await prisma.instrumentScenario.update({
        where: { id },
        data: { active },
      });
      return NextResponse.json({ ok: true });
    }

    if (body?.kind === "toggle_feeling") {
      const code = String(body.code || "");
      const active = Boolean(body.active);
      await prisma.feelingTag.update({
        where: { code },
        data: { active },
      });
      return NextResponse.json({ ok: true });
    }

    if (body?.kind === "toggle_device_limit") {
      const limitOnePerDevice = Boolean(body.limitOnePerDevice);
      await prisma.studyConfig.upsert({
        where: { id: "default" },
        create: { id: "default", limitOnePerDevice },
        update: { limitOnePerDevice },
      });
      return NextResponse.json({ ok: true, limitOnePerDevice });
    }

    return NextResponse.json({ error: "Invalid PATCH payload" }, { status: 400 });
  } catch (error) {
    console.error("Failed to toggle instrument item:", error);
    return NextResponse.json({ error: "تعذّر التحديث." }, { status: 500 });
  }
}
