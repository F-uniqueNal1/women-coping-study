import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { scenarioResponseSchema } from "@/lib/validations";
import { getActiveInstrument } from "@/lib/instrument";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = scenarioResponseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "بيانات الاستجابة غير صالحة." },
        { status: 400 }
      );
    }

    const {
      sessionId,
      scenarioId,
      selectedOptionId,
      customAction,
      feelings,
      feelingIntensity,
      customFeeling,
      reactionTimeMs,
      revisionCount,
    } = parsed.data;

    const { scenarios } = await getActiveInstrument();
    const scenario = scenarios.find((s) => s.id === scenarioId);
    if (!scenario) {
      return NextResponse.json({ error: "الموقف غير موجود." }, { status: 404 });
    }

    const validOption =
      selectedOptionId === "OTHER" ||
      scenario.options.some((opt) => opt.id === selectedOptionId);
    if (!validOption) {
      return NextResponse.json({ error: "الخيار المحدد غير صالح." }, { status: 400 });
    }

    const session = await prisma.researchSession.findUnique({
      where: { id: sessionId },
      select: { id: true, status: true },
    });

    if (!session) {
      return NextResponse.json({ error: "الجلسة غير موجودة." }, { status: 404 });
    }

    if (session.status === "COMPLETED") {
      return NextResponse.json(
        { error: "تم إنهاء هذه الجلسة مسبقاً." },
        { status: 409 }
      );
    }

    const saved = await prisma.scenarioResponse.upsert({
      where: {
        sessionId_scenarioId: {
          sessionId,
          scenarioId,
        },
      },
      create: {
        sessionId,
        scenarioId,
        scenarioOrder: scenario.order,
        domain: scenario.domain,
        pressureLevel: scenario.pressureLevel,
        selectedOptionId,
        customAction: customAction || null,
        feelingsJson: JSON.stringify(feelings),
        feelingIntensity,
        customFeeling: customFeeling || null,
        reactionTimeMs,
        revisionCount,
      },
      update: {
        selectedOptionId,
        customAction: customAction || null,
        feelingsJson: JSON.stringify(feelings),
        feelingIntensity,
        customFeeling: customFeeling || null,
        reactionTimeMs,
        revisionCount,
        answeredAt: new Date(),
      },
    });

    return NextResponse.json({ ok: true, id: saved.id }, { status: 201 });
  } catch (error) {
    console.error("Failed to save scenario response:", error);
    return NextResponse.json(
      { error: "تعذّر حفظ الاستجابة." },
      { status: 500 }
    );
  }
}
