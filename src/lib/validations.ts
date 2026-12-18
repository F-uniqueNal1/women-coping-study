import { z } from "zod";

export const createSessionSchema = z.object({
  consented: z.literal(true),
  gender: z.enum(["female", "male"]).default("female"),
  language: z.enum(["ar", "en"]).default("ar"),
});

export const scenarioResponseSchema = z
  .object({
    sessionId: z.string().min(1),
    scenarioId: z.string().min(1),
    selectedOptionId: z.string().min(1).max(16),
    customAction: z.string().trim().max(600).optional().default(""),
    feelings: z.array(z.string().min(1)).max(15).default([]),
    feelingIntensity: z.number().int().min(1).max(5).default(3),
    customFeeling: z.string().trim().max(300).optional().default(""),
    reactionTimeMs: z.number().int().min(0).max(3_600_000),
    revisionCount: z.number().int().min(0).max(500),
  })
  .refine(
    (val) => val.selectedOptionId !== "OTHER" || val.customAction.trim().length > 0,
    {
      message: "يرجى كتابة التصرّف المقترح عند اختيار تصرّف آخر.",
      path: ["customAction"],
    }
  )
  .refine(
    (val) => val.feelings.length > 0 || val.customFeeling.trim().length > 0,
    {
      message: "يرجى اختيار شعور واحد على الأقل أو كتابة الشعور المصاحب للموقف.",
      path: ["feelings"],
    }
  );

export const completeSessionSchema = z.object({
  sessionId: z.string().min(1),
  gender: z.enum(["female", "male"]).optional(),
  language: z.enum(["ar", "en"]).optional(),
  demographics: z.object({
    ageBracket: z.enum(["18_24", "25_34", "35_44", "45_54", "55_plus"]),
    maritalStatus: z.enum(["single", "engaged", "married", "divorced", "widowed"]),
    educationLevel: z.enum(["high_school_or_less", "diploma", "bachelor", "master_phd"]),
    employmentStatus: z.enum([
      "student",
      "employed_full",
      "employed_part",
      "self_employed",
      "homemaker",
      "seeking_work",
    ]),
  }),
});

export const weightsSchema = z.object({
  problemFocused: z.number().int().min(0).max(3),
  emotionFocused: z.number().int().min(0).max(3),
  resilience: z.number().int().min(0).max(3),
  emotionalRegulation: z.number().int().min(0).max(3),
  analytical: z.number().int().min(0).max(3),
  intuitive: z.number().int().min(0).max(3),
});

export const scenarioOptionSchema = z.object({
  id: z.string().min(1).max(8),
  text: z.string().trim().min(3).max(600),
  textMale: z.string().trim().max(600).optional(),
  textEn: z.string().trim().max(600).optional(),
  weights: weightsSchema,
});

export const createScenarioSchema = z.object({
  title: z.string().trim().min(3).max(160),
  titleEn: z.string().trim().max(160).optional(),
  vignette: z.string().trim().min(10).max(2000),
  vignetteMale: z.string().trim().max(2000).optional(),
  vignetteEn: z.string().trim().max(2000).optional(),
  domain: z.enum(["workplace", "family", "emotional", "social"]),
  pressureLevel: z.enum(["moderate", "high", "acute"]),
  options: z.array(scenarioOptionSchema).min(2).max(8),
});

export const createFeelingSchema = z.object({
  label: z.string().trim().min(2).max(120),
  labelEn: z.string().trim().max(120).optional(),
  valence: z.enum(["negative", "neutral", "positive"]).default("negative"),
});
