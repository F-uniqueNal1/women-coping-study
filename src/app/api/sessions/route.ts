import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSessionSchema, completeSessionSchema } from "@/lib/validations";
import { computePsychometricScores } from "@/lib/psychometrics";
import { getActiveInstrument, getFullInstrument } from "@/lib/instrument";
import { checkDeviceEligibility, DEVICE_LOCK_COOKIE } from "@/lib/device-lock";

export async function POST(req: NextRequest) {
  try {
    const eligibility = await checkDeviceEligibility(req);
    if (!eligibility.allowed) {
      return NextResponse.json(
        {
          error:
            "تم تسجيل مشاركة مسبقة من هذا الهاتف/الجهاز. يُسمح باستجابة واحدة فقط لكل جهاز.",
          errorEn:
            "A response has already been recorded from this phone/device. Only one submission per device is allowed.",
          alreadyParticipated: true,
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = createSessionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "يجب تأكيد الموافقة المستنيرة للمتابعة." },
        { status: 400 }
      );
    }

    const anonymousCode = `PSY-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    const session = await prisma.researchSession.create({
      data: {
        anonymousCode,
        gender: parsed.data.gender,
        language: parsed.data.language,
        deviceHash: eligibility.deviceHash,
        status: "IN_PROGRESS",
      },
    });

    return NextResponse.json(
      {
        sessionId: session.id,
        anonymousCode: session.anonymousCode,
        gender: session.gender,
        language: session.language,
        consentedAt: session.consentedAt,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create session:", error);
    return NextResponse.json(
      { error: "تعذّر إنشاء جلسة الدراسة." },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("sessionId");
  if (!sessionId) {
    return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });
  }

  const session = await prisma.researchSession.findUnique({
    where: { id: sessionId },
    include: {
      responses: {
        orderBy: { scenarioOrder: "asc" },
        select: {
          scenarioId: true,
          selectedOptionId: true,
          customAction: true,
          feelingsJson: true,
          feelingIntensity: true,
          customFeeling: true,
          reactionTimeMs: true,
          revisionCount: true,
        },
      },
    },
  });

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  return NextResponse.json({
    sessionId: session.id,
    anonymousCode: session.anonymousCode,
    gender: session.gender,
    language: session.language,
    status: session.status,
    responses: session.responses,
  });
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = completeSessionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "يرجى إكمال كافة البيانات الديموغرافية المطلوبة." },
        { status: 400 }
      );
    }

    const eligibility = await checkDeviceEligibility(req);
    if (!eligibility.allowed) {
      return NextResponse.json(
        {
          error:
            "تم تسجيل مشاركة مسبقة من هذا الهاتف/الجهاز. يُسمح باستجابة واحدة فقط لكل جهاز.",
          errorEn:
            "A response has already been recorded from this phone/device. Only one submission per device is allowed.",
          alreadyParticipated: true,
        },
        { status: 403 }
      );
    }

    const { sessionId, demographics, gender, language } = parsed.data;
    const [session, activeInstrument, fullInstrument] = await Promise.all([
      prisma.researchSession.findUnique({
        where: { id: sessionId },
        include: { responses: true },
      }),
      getActiveInstrument(),
      getFullInstrument(),
    ]);

    if (!session) {
      return NextResponse.json({ error: "الجلسة غير موجودة." }, { status: 404 });
    }

    if (session.status === "COMPLETED") {
      return NextResponse.json(
        { error: "تم إنهاء هذه الجلسة مسبقاً.", alreadyParticipated: true },
        { status: 409 }
      );
    }

    const answeredSet = new Set(session.responses.map((r) => r.scenarioId));
    const missingRequired = activeInstrument.scenarios.some((s) => !answeredSet.has(s.id));
    if (missingRequired) {
      return NextResponse.json(
        { error: "يرجى الإجابة على جميع المواقف قبل إنهاء الدراسة." },
        { status: 400 }
      );
    }

    const scores = computePsychometricScores(
      session.responses.map((r) => ({
        scenarioId: r.scenarioId,
        selectedOptionId: r.selectedOptionId,
        reactionTimeMs: r.reactionTimeMs,
        revisionCount: r.revisionCount,
      })),
      fullInstrument.scenarios
    );

    const finalGender = gender || session.gender || "female";
    const finalLanguage = language || session.language || "ar";
    const completedAt = new Date();

    await prisma.$transaction([
      prisma.demographicProfile.upsert({
        where: { sessionId },
        create: {
          sessionId,
          gender: finalGender,
          ageBracket: demographics.ageBracket,
          maritalStatus: demographics.maritalStatus,
          educationLevel: demographics.educationLevel,
          employmentStatus: demographics.employmentStatus,
        },
        update: {
          gender: finalGender,
          ageBracket: demographics.ageBracket,
          maritalStatus: demographics.maritalStatus,
          educationLevel: demographics.educationLevel,
          employmentStatus: demographics.employmentStatus,
        },
      }),
      prisma.researchSession.update({
        where: { id: sessionId },
        data: {
          gender: finalGender,
          language: finalLanguage,
          deviceHash: eligibility.deviceHash,
          status: "COMPLETED",
          completedAt,
          totalDurationMs: scores.totalDurationMs,
          problemFocusedScore: scores.problemFocusedScore,
          emotionFocusedScore: scores.emotionFocusedScore,
          resilienceScore: scores.resilienceScore,
          emotionalRegulationScore: scores.emotionalRegulationScore,
          analyticalScore: scores.analyticalScore,
          intuitiveScore: scores.intuitiveScore,
        },
      }),
    ]);

    const response = NextResponse.json({
      ok: true,
      anonymousCode: session.anonymousCode,
    });

    response.cookies.set(DEVICE_LOCK_COOKIE, "1", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });

    return response;
  } catch (error) {
    console.error("Failed to complete session:", error);
    return NextResponse.json(
      { error: "حدث خطأ أثناء حفظ البيانات النهائية." },
      { status: 500 }
    );
  }
}
