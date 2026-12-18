import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { getFullInstrument } from "@/lib/instrument";
import type { ScenarioVignette } from "@/data/scenarios";

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function buildSpssSyntax(dateStamp: string, scenarios: ScenarioVignette[]): string {
  const lines = [
    `* Encoding: UTF-8.`,
    `* SPSS Import & Variable Labeling Script for Cognitive Coping, Feelings & Decision-Making Study (${dateStamp}).`,
    `GET DATA /TYPE=TXT`,
    `  /FILE="coping-study-${dateStamp}.csv"`,
    `  /ENCODING='UTF8'`,
    `  /DELCASE=LINE`,
    `  /DELIMITERS=","`,
    `  /QUALIFIER='"'`,
    `  /ARRANGEMENT=DELIMITED`,
    `  /FIRSTCASE=2`,
    `  /VARIABLES=`,
    `    anonymous_code A24`,
    `    gender A12`,
    `    language A8`,
    `    status A16`,
    `    consented_at A32`,
    `    completed_at A32`,
    `    total_duration_ms F10.0`,
    `    mean_reaction_time_ms F10.0`,
    `    total_revisions F6.0`,
    `    problem_focused_score F6.2`,
    `    emotion_focused_score F6.2`,
    `    resilience_score F6.2`,
    `    emotional_regulation_score F6.2`,
    `    analytical_score F6.2`,
    `    intuitive_score F6.2`,
    `    age_bracket A16`,
    `    marital_status A16`,
    `    education_level A24`,
    `    employment_status A24`,
    ...scenarios.flatMap((scn) => {
      const p = `s${String(scn.order).padStart(2, "0")}`;
      return [
        `    ${p}_option A16`,
        `    ${p}_custom_action A600`,
        `    ${p}_feelings A300`,
        `    ${p}_feeling_intensity F3.0`,
        `    ${p}_custom_feeling A300`,
        `    ${p}_rt_ms F10.0`,
        `    ${p}_revisions F6.0`,
      ];
    }),
    `  .`,
    `CACHE.`,
    `EXECUTE.`,
    ``,
    `VARIABLE LABELS`,
    `  gender "Participant Gender (female / male)"`,
    `  language "Survey Language (ar / en)"`,
    `  problem_focused_score "Problem-Focused Coping (0-100)"`,
    `  emotion_focused_score "Emotion-Focused Coping (0-100)"`,
    `  resilience_score "Psychological Resilience (0-100)"`,
    `  emotional_regulation_score "Emotional Regulation (0-100)"`,
    `  analytical_score "Analytical Decision Style (0-100)"`,
    `  intuitive_score "Intuitive Decision Style (0-100)"`,
    `  mean_reaction_time_ms "Mean Reaction Time Across Vignettes (ms)"`,
    `  total_revisions "Total Answer Revisions Across Vignettes"`,
    ...scenarios.flatMap((scn) => {
      const p = `s${String(scn.order).padStart(2, "0")}`;
      return [
        `  ${p}_rt_ms "Scenario ${scn.order} (${scn.domain} - ${scn.pressureLevel}) Reaction Time (ms)"`,
        `  ${p}_feeling_intensity "Scenario ${scn.order} Emotional Intensity (1-5)"`,
      ];
    }),
    `.`,
    `EXECUTE.`,
  ];
  return lines.join("\r\n");
}

export async function GET(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const format = (req.nextUrl.searchParams.get("format") || "csv").toLowerCase();
  const dateStamp = new Date().toISOString().slice(0, 10);
  const { scenarios } = await getFullInstrument();

  if (format === "spss") {
    return new NextResponse(buildSpssSyntax(dateStamp, scenarios), {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Content-Disposition": `attachment; filename="coping-study-${dateStamp}.sps"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const sessions = await prisma.researchSession.findMany({
    include: {
      responses: { orderBy: { scenarioOrder: "asc" } },
      demographic: true,
    },
    orderBy: { consentedAt: "asc" },
  });

  const wideRows = sessions.map((s) => {
    const respMap = new Map(s.responses.map((r) => [r.scenarioId, r]));
    const meanRtMs =
      s.responses.length > 0
        ? Math.round(
            s.responses.reduce((acc, r) => acc + r.reactionTimeMs, 0) / s.responses.length
          )
        : null;
    const totalRevisions = s.responses.reduce((acc, r) => acc + r.revisionCount, 0);

    const record: Record<string, string | number | null> = {
      anonymous_code: s.anonymousCode,
      gender: s.gender || "female",
      language: s.language || "ar",
      status: s.status,
      consented_at: s.consentedAt.toISOString(),
      completed_at: s.completedAt ? s.completedAt.toISOString() : null,
      total_duration_ms: s.totalDurationMs ?? null,
      mean_reaction_time_ms: meanRtMs,
      total_revisions: totalRevisions,
      problem_focused_score: s.problemFocusedScore ?? null,
      emotion_focused_score: s.emotionFocusedScore ?? null,
      resilience_score: s.resilienceScore ?? null,
      emotional_regulation_score: s.emotionalRegulationScore ?? null,
      analytical_score: s.analyticalScore ?? null,
      intuitive_score: s.intuitiveScore ?? null,
      age_bracket: s.demographic?.ageBracket ?? null,
      marital_status: s.demographic?.maritalStatus ?? null,
      education_level: s.demographic?.educationLevel ?? null,
      employment_status: s.demographic?.employmentStatus ?? null,
    };

    for (const scn of scenarios) {
      const prefix = `s${String(scn.order).padStart(2, "0")}`;
      const resp = respMap.get(scn.id);
      let feelingsList = "";
      if (resp?.feelingsJson) {
        try {
          feelingsList = (JSON.parse(resp.feelingsJson) as string[]).join(" | ");
        } catch {
          feelingsList = resp.feelingsJson;
        }
      }
      record[`${prefix}_option`] = resp?.selectedOptionId ?? null;
      record[`${prefix}_custom_action`] = resp?.customAction ?? null;
      record[`${prefix}_feelings`] = resp ? feelingsList : null;
      record[`${prefix}_feeling_intensity`] = resp?.feelingIntensity ?? null;
      record[`${prefix}_custom_feeling`] = resp?.customFeeling ?? null;
      record[`${prefix}_rt_ms`] = resp?.reactionTimeMs ?? null;
      record[`${prefix}_revisions`] = resp?.revisionCount ?? null;
    }

    return record;
  });

  if (format === "json") {
    return new NextResponse(JSON.stringify(wideRows, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="coping-study-${dateStamp}.json"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const headers: string[] = [
    "anonymous_code",
    "gender",
    "language",
    "status",
    "consented_at",
    "completed_at",
    "total_duration_ms",
    "mean_reaction_time_ms",
    "total_revisions",
    "problem_focused_score",
    "emotion_focused_score",
    "resilience_score",
    "emotional_regulation_score",
    "analytical_score",
    "intuitive_score",
    "age_bracket",
    "marital_status",
    "education_level",
    "employment_status",
    ...scenarios.flatMap((scn) => {
      const prefix = `s${String(scn.order).padStart(2, "0")}`;
      return [
        `${prefix}_option`,
        `${prefix}_custom_action`,
        `${prefix}_feelings`,
        `${prefix}_feeling_intensity`,
        `${prefix}_custom_feeling`,
        `${prefix}_rt_ms`,
        `${prefix}_revisions`,
      ];
    }),
  ];

  const csvLines = [
    headers.map(escapeCsvCell).join(","),
    ...wideRows.map((row) => headers.map((h) => escapeCsvCell(row[h])).join(",")),
  ];

  const csvContent = "\uFEFF" + csvLines.join("\r\n");

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="coping-study-${dateStamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
