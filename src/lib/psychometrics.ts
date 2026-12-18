import {
  SCENARIO_MAP,
  type PsychometricWeights,
  type ScenarioVignette,
} from "@/data/scenarios";

export interface RawResponseInput {
  scenarioId: string;
  selectedOptionId: string;
  reactionTimeMs: number;
  revisionCount: number;
}

export interface PsychometricProfileScores {
  problemFocusedScore: number;
  emotionFocusedScore: number;
  resilienceScore: number;
  emotionalRegulationScore: number;
  analyticalScore: number;
  intuitiveScore: number;
  totalDurationMs: number;
  meanReactionTimeMs: number;
  totalRevisions: number;
  meanRevisions: number;
  cognitiveConflictRate: number;
}

const MAX_WEIGHT_PER_SCENARIO = 3;

function toPercentage(sum: number, count: number): number {
  if (count <= 0) return 0;
  const maxPossible = count * MAX_WEIGHT_PER_SCENARIO;
  return Math.round((sum / maxPossible) * 10000) / 100;
}

export function computePsychometricScores(
  responses: RawResponseInput[],
  scenariosSource?: ScenarioVignette[]
): PsychometricProfileScores {
  const scenarioLookup = scenariosSource
    ? new Map(scenariosSource.map((s) => [s.id, s]))
    : SCENARIO_MAP;

  const totals: PsychometricWeights = {
    problemFocused: 0,
    emotionFocused: 0,
    resilience: 0,
    emotionalRegulation: 0,
    analytical: 0,
    intuitive: 0,
  };

  let scoredCount = 0;
  let telemetryCount = 0;
  let totalDurationMs = 0;
  let totalRevisions = 0;
  let conflictedCount = 0;

  for (const r of responses) {
    const rt = Math.max(0, Math.round(r.reactionTimeMs || 0));
    const rev = Math.max(0, Math.round(r.revisionCount || 0));
    totalDurationMs += rt;
    totalRevisions += rev;
    telemetryCount += 1;
    if (rev > 0) conflictedCount += 1;

    const scenario = scenarioLookup.get(r.scenarioId) ?? SCENARIO_MAP.get(r.scenarioId);
    if (!scenario) continue;
    const option = scenario.options.find((o) => o.id === r.selectedOptionId);
    if (!option) continue;

    scoredCount += 1;
    totals.problemFocused += option.weights.problemFocused;
    totals.emotionFocused += option.weights.emotionFocused;
    totals.resilience += option.weights.resilience;
    totals.emotionalRegulation += option.weights.emotionalRegulation;
    totals.analytical += option.weights.analytical;
    totals.intuitive += option.weights.intuitive;
  }

  return {
    problemFocusedScore: toPercentage(totals.problemFocused, scoredCount),
    emotionFocusedScore: toPercentage(totals.emotionFocused, scoredCount),
    resilienceScore: toPercentage(totals.resilience, scoredCount),
    emotionalRegulationScore: toPercentage(totals.emotionalRegulation, scoredCount),
    analyticalScore: toPercentage(totals.analytical, scoredCount),
    intuitiveScore: toPercentage(totals.intuitive, scoredCount),
    totalDurationMs,
    meanReactionTimeMs:
      telemetryCount > 0 ? Math.round(totalDurationMs / telemetryCount) : 0,
    totalRevisions,
    meanRevisions:
      telemetryCount > 0 ? Math.round((totalRevisions / telemetryCount) * 100) / 100 : 0,
    cognitiveConflictRate:
      telemetryCount > 0
        ? Math.round((conflictedCount / telemetryCount) * 10000) / 100
        : 0,
  };
}
