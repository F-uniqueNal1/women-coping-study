import { prisma } from "@/lib/prisma";
import {
  DEFAULT_FEELINGS,
  DOMAIN_LABELS_EN,
  PRESSURE_LABELS_EN,
  SCENARIOS,
  type FeelingItem,
  type PressureLevel,
  type ScenarioDomain,
  type ScenarioOption,
  type ScenarioVignette,
} from "@/data/scenarios";

export async function ensureInstrumentSeeded() {
  const [scnCount, feelingCount] = await Promise.all([
    prisma.instrumentScenario.count(),
    prisma.feelingTag.count(),
  ]);

  if (scnCount === 0) {
    for (const s of SCENARIOS) {
      await prisma.instrumentScenario.upsert({
        where: { id: s.id },
        create: {
          id: s.id,
          order: s.order,
          domain: s.domain,
          domainLabel: s.domainLabel,
          pressureLevel: s.pressureLevel,
          pressureLabel: s.pressureLabel,
          title: s.title,
          titleEn: s.titleEn ?? null,
          vignette: s.vignette,
          vignetteMale: s.vignetteMale ?? null,
          vignetteEn: s.vignetteEn ?? null,
          optionsJson: JSON.stringify(s.options),
          active: true,
        },
        update: {},
      });
    }
  } else {
    // Backfill English & male-adapted Arabic fields on existing seeded scenarios
    for (const s of SCENARIOS) {
      const existing = await prisma.instrumentScenario.findUnique({
        where: { id: s.id },
        select: { id: true, titleEn: true, optionsJson: true },
      });
      if (existing && !existing.titleEn) {
        let currentOpts: ScenarioOption[] = [];
        try {
          currentOpts = JSON.parse(existing.optionsJson) as ScenarioOption[];
        } catch {
          currentOpts = s.options;
        }
        const defaultOptMap = new Map(s.options.map((o) => [o.id, o]));
        const mergedOpts = currentOpts.map((opt) => {
          const def = defaultOptMap.get(opt.id);
          return def
            ? {
                ...opt,
                textMale: opt.textMale || def.textMale,
                textEn: opt.textEn || def.textEn,
              }
            : opt;
        });

        await prisma.instrumentScenario.update({
          where: { id: s.id },
          data: {
            titleEn: s.titleEn ?? null,
            vignetteMale: s.vignetteMale ?? null,
            vignetteEn: s.vignetteEn ?? null,
            optionsJson: JSON.stringify(mergedOpts),
          },
        });
      }
    }
  }

  if (feelingCount === 0) {
    for (const f of DEFAULT_FEELINGS) {
      await prisma.feelingTag.upsert({
        where: { code: f.code },
        create: {
          code: f.code,
          label: f.label,
          labelEn: f.labelEn ?? null,
          valence: f.valence,
          order: f.order,
          active: true,
        },
        update: {},
      });
    }
  } else {
    for (const f of DEFAULT_FEELINGS) {
      await prisma.feelingTag.updateMany({
        where: { code: f.code, labelEn: null },
        data: { labelEn: f.labelEn ?? null },
      });
    }
  }
}

export function mapDbScenario(row: {
  id: string;
  order: number;
  domain: string;
  domainLabel: string;
  pressureLevel: string;
  pressureLabel: string;
  title: string;
  titleEn: string | null;
  vignette: string;
  vignetteMale: string | null;
  vignetteEn: string | null;
  optionsJson: string;
  active: boolean;
}): ScenarioVignette {
  let options: ScenarioOption[] = [];
  try {
    options = JSON.parse(row.optionsJson) as ScenarioOption[];
  } catch {
    options = [];
  }
  const domain = row.domain as ScenarioDomain;
  const pressureLevel = row.pressureLevel as PressureLevel;
  return {
    id: row.id,
    order: row.order,
    domain,
    domainLabel: row.domainLabel,
    domainLabelEn: DOMAIN_LABELS_EN[domain] || row.domain,
    pressureLevel,
    pressureLabel: row.pressureLabel,
    pressureLabelEn: PRESSURE_LABELS_EN[pressureLevel] || row.pressureLevel,
    title: row.title,
    titleEn: row.titleEn || row.title,
    vignette: row.vignette,
    vignetteMale: row.vignetteMale || row.vignette,
    vignetteEn: row.vignetteEn || row.vignette,
    options,
    active: row.active,
  };
}

export async function getActiveInstrument(): Promise<{
  scenarios: ScenarioVignette[];
  feelings: FeelingItem[];
}> {
  await ensureInstrumentSeeded();
  const [scenarioRows, feelingRows] = await Promise.all([
    prisma.instrumentScenario.findMany({
      where: { active: true },
      orderBy: { order: "asc" },
    }),
    prisma.feelingTag.findMany({
      where: { active: true },
      orderBy: { order: "asc" },
    }),
  ]);

  return {
    scenarios: scenarioRows.map(mapDbScenario),
    feelings: feelingRows.map((f) => ({
      code: f.code,
      label: f.label,
      labelEn: f.labelEn || f.label,
      valence: f.valence as FeelingItem["valence"],
      order: f.order,
      active: f.active,
    })),
  };
}

export async function getFullInstrument(): Promise<{
  scenarios: ScenarioVignette[];
  feelings: FeelingItem[];
}> {
  await ensureInstrumentSeeded();
  const [scenarioRows, feelingRows] = await Promise.all([
    prisma.instrumentScenario.findMany({
      orderBy: { order: "asc" },
    }),
    prisma.feelingTag.findMany({
      orderBy: { order: "asc" },
    }),
  ]);

  return {
    scenarios: scenarioRows.map(mapDbScenario),
    feelings: feelingRows.map((f) => ({
      code: f.code,
      label: f.label,
      labelEn: f.labelEn || f.label,
      valence: f.valence as FeelingItem["valence"],
      order: f.order,
      active: f.active,
    })),
  };
}
