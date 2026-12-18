"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type {
  FeelingItem,
  ParticipantGender,
  ScenarioOption,
  ScenarioVignette,
  StudyLanguage,
} from "@/data/scenarios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, Separator } from "@/components/ui/alert";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";

export interface ScenarioDraft {
  scenarioId: string;
  selectedOptionId: string | null;
  customAction: string;
  feelings: string[];
  feelingIntensity: number;
  customFeeling: string;
  revisionCount: number;
  accumulatedMs: number;
}

interface VignettePlayerProps {
  sessionId: string;
  language: StudyLanguage;
  gender: ParticipantGender;
  scenario: ScenarioVignette;
  feelingsList: FeelingItem[];
  currentIndex: number;
  totalCount: number;
  initialDraft?: ScenarioDraft | null;
  isSubmitting: boolean;
  error: string | null;
  onDraftChange: (draft: ScenarioDraft) => void;
  onSubmitScenario: (payload: {
    scenarioId: string;
    selectedOptionId: string;
    customAction?: string;
    feelings: string[];
    feelingIntensity: number;
    customFeeling?: string;
    reactionTimeMs: number;
    revisionCount: number;
  }) => Promise<void>;
}

const getNowMs = () => performance.now();

const INTENSITY_LABELS: Record<StudyLanguage, Record<number, string>> = {
  ar: {
    1: "خفيف جداً",
    2: "خفيف",
    3: "متوسط",
    4: "مرتفع",
    5: "شديد جداً",
  },
  en: {
    1: "Very mild",
    2: "Mild",
    3: "Moderate",
    4: "Strong",
    5: "Very intense",
  },
};

function counterbalanceOptions(
  options: ScenarioOption[],
  sessionId: string,
  scenarioId: string
): ScenarioOption[] {
  const arr = [...options];
  let seed = 2166136261;
  const key = `${sessionId}:${scenarioId}`;
  for (let i = 0; i < key.length; i++) {
    seed ^= key.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }

  for (let i = arr.length - 1; i > 0; i--) {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    const j = Math.abs(seed) % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function VignettePlayer({
  sessionId,
  language,
  gender,
  scenario,
  feelingsList,
  currentIndex,
  totalCount,
  initialDraft,
  isSubmitting,
  error,
  onDraftChange,
  onSubmitScenario,
}: VignettePlayerProps) {
  const validDraft =
    initialDraft && initialDraft.scenarioId === scenario.id ? initialDraft : null;

  const [selected, setSelected] = useState<string | null>(
    validDraft?.selectedOptionId ?? null
  );
  const [customAction, setCustomAction] = useState<string>(
    validDraft?.customAction ?? ""
  );
  const [selectedFeelings, setSelectedFeelings] = useState<string[]>(
    validDraft?.feelings ?? []
  );
  const [feelingIntensity, setFeelingIntensity] = useState<number>(
    validDraft?.feelingIntensity ?? 3
  );
  const [customFeeling, setCustomFeeling] = useState<string>(
    validDraft?.customFeeling ?? ""
  );
  const [revisionCount, setRevisionCount] = useState<number>(
    validDraft?.revisionCount ?? 0
  );

  const priorElapsedRef = useRef<number>(validDraft?.accumulatedMs ?? 0);
  const mountPerfRef = useRef<number>(0);
  const latestDraftRef = useRef({
    selectedOptionId: validDraft?.selectedOptionId ?? null,
    customAction: validDraft?.customAction ?? "",
    feelings: validDraft?.feelings ?? [],
    feelingIntensity: validDraft?.feelingIntensity ?? 3,
    customFeeling: validDraft?.customFeeling ?? "",
    revisionCount: validDraft?.revisionCount ?? 0,
  });

  const orderedOptions = useMemo(
    () => counterbalanceOptions(scenario.options, sessionId, scenario.id),
    [scenario.options, sessionId, scenario.id]
  );

  useEffect(() => {
    mountPerfRef.current = getNowMs();

    const saveSnapshot = () => {
      const currentElapsed =
        priorElapsedRef.current + Math.max(0, Math.round(getNowMs() - mountPerfRef.current));
      onDraftChange({
        scenarioId: scenario.id,
        ...latestDraftRef.current,
        accumulatedMs: currentElapsed,
      });
    };

    window.addEventListener("beforeunload", saveSnapshot);
    return () => {
      window.removeEventListener("beforeunload", saveSnapshot);
    };
  }, [scenario.id, onDraftChange]);

  const syncDraft = (patch: Partial<typeof latestDraftRef.current>) => {
    latestDraftRef.current = { ...latestDraftRef.current, ...patch };
    const currentElapsed =
      priorElapsedRef.current + Math.max(0, Math.round(getNowMs() - mountPerfRef.current));
    onDraftChange({
      scenarioId: scenario.id,
      ...latestDraftRef.current,
      accumulatedMs: currentElapsed,
    });
  };

  const handleToggleFeeling = (code: string) => {
    if (isSubmitting) return;
    const exists = selectedFeelings.includes(code);
    const next = exists
      ? selectedFeelings.filter((f) => f !== code)
      : [...selectedFeelings, code];
    setSelectedFeelings(next);
    syncDraft({ feelings: next });
  };

  const handleSelectOption = (optionId: string) => {
    if (isSubmitting) return;
    let nextRevisions = revisionCount;
    if (selected !== null && selected !== optionId) {
      nextRevisions = revisionCount + 1;
      setRevisionCount(nextRevisions);
    }
    setSelected(optionId);
    syncDraft({ selectedOptionId: optionId, revisionCount: nextRevisions });
  };

  const hasFeelings = selectedFeelings.length > 0 || customFeeling.trim().length > 0;
  const hasAction =
    selected !== null && (selected !== "OTHER" || customAction.trim().length > 0);
  const canProceed = hasFeelings && hasAction && !isSubmitting;

  const handleNext = async () => {
    if (!canProceed || !selected) return;
    const elapsed =
      priorElapsedRef.current +
      Math.max(100, Math.round(getNowMs() - mountPerfRef.current));
    await onSubmitScenario({
      scenarioId: scenario.id,
      selectedOptionId: selected,
      customAction: selected === "OTHER" ? customAction.trim() : "",
      feelings: selectedFeelings,
      feelingIntensity,
      customFeeling: customFeeling.trim(),
      reactionTimeMs: elapsed,
      revisionCount,
    });
  };

  const isEn = language === "en";
  const vignetteText = isEn
    ? scenario.vignetteEn || scenario.vignette
    : gender === "male"
      ? scenario.vignetteMale || scenario.vignette
      : scenario.vignette;

  const domainText = isEn
    ? scenario.domainLabelEn || scenario.domain
    : scenario.domainLabel;

  const getOptionText = (opt: ScenarioOption) => {
    if (isEn) return opt.textEn || opt.text;
    if (gender === "male") return opt.textMale || opt.text;
    return opt.text;
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`${scenario.id}-${language}-${gender}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <Card className="border-stone-300/90 bg-white shadow-xs">
          <CardHeader className="space-y-4 border-b border-stone-200 pb-5">
            <div className="flex items-center justify-between text-xs font-medium text-stone-500">
              <span>
                {isEn
                  ? `Scenario ${currentIndex + 1} of ${totalCount}`
                  : `الموقف رقم ${currentIndex + 1} من ${totalCount}`}
              </span>
              <span>{domainText}</span>
            </div>

            <p className="text-base leading-loose text-stone-800 bg-stone-50 rounded-lg p-4 border border-stone-200">
              {vignetteText}
            </p>
          </CardHeader>

          <CardContent className="space-y-6 pt-5">
            <div className="space-y-3">
              <div>
                <p className="text-sm font-semibold text-stone-800">
                  {isEn
                    ? "1. Which feelings arise for you in this situation?"
                    : gender === "male"
                      ? "أولاً: ما المشاعر التي تنتابكَ في هذا الموقف؟"
                      : "أولاً: ما المشاعر التي تنتابكِ في هذا الموقف؟"}
                </p>
                <p className="text-xs text-stone-500 mt-0.5">
                  {isEn
                    ? "Select one or more emotions that apply in your real experience."
                    : "يمكن اختيار شعور واحد أو أكثر مما ينطبق في واقع مجتمعنا."}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {feelingsList.map((f) => {
                  const active = selectedFeelings.includes(f.code);
                  return (
                    <button
                      key={f.code}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => handleToggleFeeling(f.code)}
                      className={`rounded-lg border px-3 py-1.5 text-xs sm:text-sm transition-colors cursor-pointer ${
                        active
                          ? "border-teal-700 bg-teal-700 text-white font-medium"
                          : "border-stone-200 bg-stone-50/70 text-stone-700 hover:border-stone-400"
                      }`}
                    >
                      {isEn ? f.labelEn || f.label : f.label}
                    </button>
                  );
                })}
              </div>

              <div className="grid gap-3 sm:grid-cols-2 pt-1">
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-stone-700">
                    {isEn ? "Emotional intensity (1–5):" : "شدة هذا الشعور:"}
                  </p>
                  <div className="grid grid-cols-5 gap-1.5">
                    {[1, 2, 3, 4, 5].map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => {
                          setFeelingIntensity(lvl);
                          syncDraft({ feelingIntensity: lvl });
                        }}
                        title={INTENSITY_LABELS[language][lvl]}
                        className={`rounded-md border py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          feelingIntensity === lvl
                            ? "border-teal-700 bg-teal-50 text-teal-900 font-bold ring-1 ring-teal-700/20"
                            : "border-stone-200 bg-white text-stone-600 hover:border-stone-400"
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-stone-500">
                    {isEn ? "Selected rating:" : "التقدير المختار:"} {feelingIntensity} (
                    {INTENSITY_LABELS[language][feelingIntensity]})
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-stone-700">
                    {isEn
                      ? "Other feeling not listed (optional):"
                      : "شعور آخر لم يُذكر (اختياري):"}
                  </p>
                  <Input
                    value={customFeeling}
                    onChange={(e) => {
                      setCustomFeeling(e.target.value);
                      syncDraft({ customFeeling: e.target.value });
                    }}
                    placeholder={
                      isEn ? "Write another feeling if any..." : "اكتب/ي شعوراً آخر إن وجد..."
                    }
                    maxLength={250}
                    className="h-9 text-xs"
                  />
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <p className="text-sm font-semibold text-stone-800">
                {isEn
                  ? "2. What action is closest to what you would actually do?"
                  : gender === "male"
                    ? "ثانياً: ما الفعل أو التصرّف الأقرب لما تفعله فعلاً في مجتمعنا؟"
                    : "ثانياً: ما الفعل أو التصرّف الأقرب لما تفعلينه فعلاً في مجتمعنا؟"}
              </p>

              <div className="space-y-2" role="radiogroup" aria-label={`Scenario ${currentIndex + 1}`}>
                {orderedOptions.map((opt) => {
                  const isSelected = selected === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      disabled={isSubmitting}
                      onClick={() => handleSelectOption(opt.id)}
                      className={`w-full ${
                        isEn ? "text-left" : "text-right"
                      } rounded-lg border p-3.5 transition-colors flex items-start gap-3 cursor-pointer ${
                        isSelected
                          ? "border-teal-700 bg-teal-50/60 ring-1 ring-teal-700/20"
                          : "border-stone-200 bg-white hover:border-stone-400 hover:bg-stone-50/70"
                      }`}
                    >
                      <span
                        className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          isSelected
                            ? "border-teal-700 bg-teal-700"
                            : "border-stone-400 bg-white"
                        }`}
                      >
                        {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                      </span>
                      <span className="text-sm leading-relaxed text-stone-800">
                        {getOptionText(opt)}
                      </span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  role="radio"
                  aria-checked={selected === "OTHER"}
                  disabled={isSubmitting}
                  onClick={() => handleSelectOption("OTHER")}
                  className={`w-full ${
                    isEn ? "text-left" : "text-right"
                  } rounded-lg border p-3.5 transition-colors flex items-start gap-3 cursor-pointer ${
                    selected === "OTHER"
                      ? "border-teal-700 bg-teal-50/60 ring-1 ring-teal-700/20"
                      : "border-dashed border-stone-300 bg-stone-50/40 hover:border-stone-400"
                  }`}
                >
                  <span
                    className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      selected === "OTHER"
                        ? "border-teal-700 bg-teal-700"
                        : "border-stone-400 bg-white"
                    }`}
                  >
                    {selected === "OTHER" && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                  </span>
                  <span className="text-sm leading-relaxed text-stone-800">
                    {isEn
                      ? "Another action in our context (describe your own response)"
                      : "تصرّف آخر مختلف في واقعنا (صِفه بنفسك)"}
                  </span>
                </button>

                {selected === "OTHER" && (
                  <div className="pt-1">
                    <Input
                      value={customAction}
                      onChange={(e) => {
                        setCustomAction(e.target.value);
                        syncDraft({ customAction: e.target.value });
                      }}
                      placeholder={
                        isEn
                          ? "Briefly describe what you would do in this situation..."
                          : "صِف بإيجاز ما قد تفعله في هذا الموقف..."
                      }
                      maxLength={500}
                      className="text-sm"
                    />
                  </div>
                )}
              </div>
            </div>

            {error && <Alert variant="destructive">{error}</Alert>}
          </CardContent>

          <CardFooter className="pt-2 pb-6">
            <Button
              size="lg"
              className="w-full text-sm sm:text-base font-semibold rounded-lg"
              disabled={!canProceed}
              onClick={handleNext}
            >
              <span>
                {isSubmitting
                  ? isEn
                    ? "Saving response..."
                    : "جاري تسجيل الاستجابة..."
                  : currentIndex + 1 === totalCount
                    ? isEn
                      ? "Continue to Final Step"
                      : "الانتقال إلى البيانات التصنيفية"
                    : isEn
                      ? "Next Scenario"
                      : "التالي"}
              </span>
              {isEn ? (
                <ArrowRight className="h-4 w-4" />
              ) : (
                <ArrowLeft className="h-4 w-4" />
              )}
            </Button>
          </CardFooter>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}
