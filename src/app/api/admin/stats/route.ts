import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthorized } from "@/lib/admin-auth";
import {
  DOMAIN_LABELS,
  PRESSURE_LABELS,
  type PressureLevel,
  type ScenarioDomain,
} from "@/data/scenarios";
import { DEMOGRAPHIC_FIELDS, GENDER_OPTIONS } from "@/data/demographics";
import { getFullInstrument } from "@/lib/instrument";
import { isOnePerDeviceEnabled } from "@/lib/device-lock";

function avg(nums: number[]): number {
  if (nums.length === 0) return 0;
  return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 100) / 100;
}

function sd(nums: number[]): number {
  if (nums.length <= 1) return 0;
  const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
  const variance = nums.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (nums.length - 1);
  return Math.round(Math.sqrt(variance) * 100) / 100;
}

function median(nums: number[]): number {
  if (nums.length === 0) return 0;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return Math.round((sorted[mid - 1] + sorted[mid]) / 2);
  }
  return sorted[mid];
}

export async function GET(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [sessions, instrument, limitOnePerDevice] = await Promise.all([
    prisma.researchSession.findMany({
      include: {
        responses: {
          orderBy: { scenarioOrder: "asc" },
        },
        demographic: true,
      },
      orderBy: { consentedAt: "desc" },
    }),
    getFullInstrument(),
    isOnePerDeviceEnabled(),
  ]);

  const totalSessions = sessions.length;
  const completed = sessions.filter((s) => s.status === "COMPLETED");
  const completedSessions = completed.length;
  const completionRate =
    totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 1000) / 10 : 0;

  const allResponses = sessions.flatMap((s) => s.responses);
  const allRts = allResponses.map((r) => r.reactionTimeMs);
  const allRevs = allResponses.map((r) => r.revisionCount);
  const allIntensities = allResponses.map((r) => r.feelingIntensity);

  const meanReactionTimeMs = Math.round(avg(allRts));
  const sdReactionTimeMs = Math.round(sd(allRts));
  const medianReactionTimeMs = median(allRts);
  const meanRevisionsPerScenario = avg(allRevs);
  const meanFeelingIntensity = avg(allIntensities);
  const conflictRate =
    allResponses.length > 0
      ? Math.round(
          (allResponses.filter((r) => r.revisionCount > 0).length / allResponses.length) *
            1000
        ) / 10
      : 0;

  const constructAverages = {
    problemFocused: avg(completed.map((s) => s.problemFocusedScore ?? 0)),
    emotionFocused: avg(completed.map((s) => s.emotionFocusedScore ?? 0)),
    resilience: avg(completed.map((s) => s.resilienceScore ?? 0)),
    emotionalRegulation: avg(completed.map((s) => s.emotionalRegulationScore ?? 0)),
    analytical: avg(completed.map((s) => s.analyticalScore ?? 0)),
    intuitive: avg(completed.map((s) => s.intuitiveScore ?? 0)),
  };

  const constructSD = {
    problemFocused: sd(completed.map((s) => s.problemFocusedScore ?? 0)),
    emotionFocused: sd(completed.map((s) => s.emotionFocusedScore ?? 0)),
    resilience: sd(completed.map((s) => s.resilienceScore ?? 0)),
    emotionalRegulation: sd(completed.map((s) => s.emotionalRegulationScore ?? 0)),
    analytical: sd(completed.map((s) => s.analyticalScore ?? 0)),
    intuitive: sd(completed.map((s) => s.intuitiveScore ?? 0)),
  };

  const genderBreakdown = GENDER_OPTIONS.map((g) => {
    const matching = completed.filter((s) => (s.gender || "female") === g.value);
    const matchingRts = matching.flatMap((m) => m.responses.map((r) => r.reactionTimeMs));
    return {
      gender: g.value,
      label: g.label,
      labelEn: g.labelEn,
      count: matching.length,
      meanProblemFocused: avg(matching.map((m) => m.problemFocusedScore ?? 0)),
      meanEmotionFocused: avg(matching.map((m) => m.emotionFocusedScore ?? 0)),
      meanResilience: avg(matching.map((m) => m.resilienceScore ?? 0)),
      meanRtMs: Math.round(avg(matchingRts)),
    };
  });

  const languageBreakdown = {
    ar: sessions.filter((s) => (s.language || "ar") === "ar").length,
    en: sessions.filter((s) => s.language === "en").length,
  };

  const feelingCounts = new Map<string, number>();
  for (const r of allResponses) {
    let parsedFeelings: string[] = [];
    try {
      parsedFeelings = JSON.parse(r.feelingsJson || "[]");
    } catch {
      parsedFeelings = [];
    }
    for (const code of parsedFeelings) {
      feelingCounts.set(code, (feelingCounts.get(code) || 0) + 1);
    }
  }

  const feelingsBreakdown = instrument.feelings.map((f) => ({
    code: f.code,
    label: f.label,
    labelEn: f.labelEn || f.label,
    valence: f.valence,
    count: feelingCounts.get(f.code) || 0,
  }));

  const scenarioBreakdown = instrument.scenarios.map((scn) => {
    const rows = allResponses.filter((r) => r.scenarioId === scn.id);
    const optionCounts: Record<string, number> = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, OTHER: 0 };
    for (const row of rows) {
      optionCounts[row.selectedOptionId] = (optionCounts[row.selectedOptionId] || 0) + 1;
    }
    return {
      scenarioId: scn.id,
      order: scn.order,
      title: scn.title,
      titleEn: scn.titleEn || scn.title,
      domain: scn.domain,
      domainLabel: scn.domainLabel,
      pressureLevel: scn.pressureLevel,
      pressureLabel: scn.pressureLabel,
      responseCount: rows.length,
      meanRtMs: Math.round(avg(rows.map((r) => r.reactionTimeMs))),
      meanRevisions: avg(rows.map((r) => r.revisionCount)),
      meanIntensity: avg(rows.map((r) => r.feelingIntensity)),
      optionCounts,
      customActions: rows
        .filter((r) => r.customAction && r.customAction.trim().length > 0)
        .map((r) => r.customAction as string),
    };
  });

  const pressureLevels: PressureLevel[] = ["moderate", "high", "acute"];
  const pressureBreakdown = pressureLevels.map((lvl) => {
    const rows = allResponses.filter((r) => r.pressureLevel === lvl);
    return {
      level: lvl,
      label: PRESSURE_LABELS[lvl],
      responseCount: rows.length,
      meanRtMs: Math.round(avg(rows.map((r) => r.reactionTimeMs))),
      meanRevisions: avg(rows.map((r) => r.revisionCount)),
      meanIntensity: avg(rows.map((r) => r.feelingIntensity)),
      conflictRate:
        rows.length > 0
          ? Math.round((rows.filter((r) => r.revisionCount > 0).length / rows.length) * 1000) /
            10
          : 0,
    };
  });

  const domains: ScenarioDomain[] = ["workplace", "family", "emotional", "social"];
  const domainBreakdown = domains.map((dom) => {
    const rows = allResponses.filter((r) => r.domain === dom);
    return {
      domain: dom,
      label: DOMAIN_LABELS[dom],
      responseCount: rows.length,
      meanRtMs: Math.round(avg(rows.map((r) => r.reactionTimeMs))),
      meanRevisions: avg(rows.map((r) => r.revisionCount)),
      meanIntensity: avg(rows.map((r) => r.feelingIntensity)),
    };
  });

  const demographicsSummary = {
    ageBracket: {} as Record<string, number>,
    maritalStatus: {} as Record<string, number>,
    educationLevel: {} as Record<string, number>,
    employmentStatus: {} as Record<string, number>,
  };

  for (const s of completed) {
    if (!s.demographic) continue;
    const d = s.demographic;
    demographicsSummary.ageBracket[d.ageBracket] =
      (demographicsSummary.ageBracket[d.ageBracket] || 0) + 1;
    demographicsSummary.maritalStatus[d.maritalStatus] =
      (demographicsSummary.maritalStatus[d.maritalStatus] || 0) + 1;
    demographicsSummary.educationLevel[d.educationLevel] =
      (demographicsSummary.educationLevel[d.educationLevel] || 0) + 1;
    demographicsSummary.employmentStatus[d.employmentStatus] =
      (demographicsSummary.employmentStatus[d.employmentStatus] || 0) + 1;
  }

  const demographicPsychometrics = DEMOGRAPHIC_FIELDS.map((field) => ({
    key: field.key,
    label: field.label,
    labelEn: field.labelEn,
    groups: field.options.map((opt) => {
      const matching = completed.filter(
        (s) => s.demographic && s.demographic[field.key] === opt.value
      );
      return {
        value: opt.value,
        label: opt.label,
        labelEn: opt.labelEn,
        count: matching.length,
        meanProblemFocused: avg(matching.map((m) => m.problemFocusedScore ?? 0)),
        meanResilience: avg(matching.map((m) => m.resilienceScore ?? 0)),
      };
    }),
  }));

  const activeTotalCount = instrument.scenarios.filter((s) => s.active !== false).length;

  const recentSessions = sessions.slice(0, 30).map((s) => {
    const meanRt =
      s.responses.length > 0
        ? Math.round(avg(s.responses.map((r) => r.reactionTimeMs)))
        : 0;
    const totalRev = s.responses.reduce((acc, r) => acc + r.revisionCount, 0);
    return {
      id: s.id,
      anonymousCode: s.anonymousCode,
      gender: s.gender || "female",
      language: s.language || "ar",
      status: s.status,
      consentedAt: s.consentedAt,
      completedAt: s.completedAt,
      answeredCount: s.responses.length,
      totalScenarios: activeTotalCount,
      meanRtMs: meanRt,
      totalRevisions: totalRev,
      problemFocusedScore: s.problemFocusedScore,
      emotionFocusedScore: s.emotionFocusedScore,
      resilienceScore: s.resilienceScore,
      emotionalRegulationScore: s.emotionalRegulationScore,
      analyticalScore: s.analyticalScore,
      intuitiveScore: s.intuitiveScore,
    };
  });

  return NextResponse.json({
    summary: {
      totalSessions,
      completedSessions,
      inProgressSessions: totalSessions - completedSessions,
      completionRate,
      meanReactionTimeMs,
      sdReactionTimeMs,
      medianReactionTimeMs,
      meanRevisionsPerScenario,
      meanFeelingIntensity,
      conflictRate,
      activeScenariosCount: activeTotalCount,
      limitOnePerDevice,
    },
    constructAverages,
    constructSD,
    genderBreakdown,
    languageBreakdown,
    feelingsBreakdown,
    scenarioBreakdown,
    pressureBreakdown,
    domainBreakdown,
    demographicsSummary,
    demographicPsychometrics,
    recentSessions,
  });
}
