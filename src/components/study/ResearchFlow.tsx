"use client";

import { useCallback, useEffect, useState } from "react";
import { ShieldAlert, Globe } from "lucide-react";
import {
  DEFAULT_FEELINGS,
  SCENARIOS,
  type FeelingItem,
  type ParticipantGender,
  type ScenarioVignette,
  type StudyLanguage,
} from "@/data/scenarios";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConsentScreen } from "./ConsentScreen";
import { VignettePlayer, type ScenarioDraft } from "./VignettePlayer";
import { DemographicsForm, type DemographicsPayload } from "./DemographicsForm";
import { CompletionScreen } from "./CompletionScreen";

const STORAGE_KEY = "women_coping_study_v2";
const DEVICE_LOCK_KEY = "women_coping_study_device_completed";
const LANG_STORAGE_KEY = "women_coping_study_lang";

type StudyStage = "consent" | "scenarios" | "demographics" | "completed" | "locked";

interface PersistedState {
  sessionId: string;
  anonymousCode: string;
  gender: ParticipantGender;
  language: StudyLanguage;
  stage: StudyStage;
  scenarioIndex: number;
  activeDraft?: ScenarioDraft | null;
}

export function ResearchFlow() {
  const [hydrated, setHydrated] = useState(false);
  const [language, setLanguage] = useState<StudyLanguage>("ar");
  const [gender, setGender] = useState<ParticipantGender>("female");
  const [scenarios, setScenarios] = useState<ScenarioVignette[]>(SCENARIOS);
  const [feelingsList, setFeelingsList] = useState<FeelingItem[]>(DEFAULT_FEELINGS);
  const [stage, setStage] = useState<StudyStage>("consent");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [anonymousCode, setAnonymousCode] = useState<string>("");
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [activeDraft, setActiveDraft] = useState<ScenarioDraft | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dir = language === "en" ? "ltr" : "rtl";
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
    localStorage.setItem(LANG_STORAGE_KEY, language);
  }, [language]);

  useEffect(() => {
    async function restoreSession() {
      try {
        const savedLang = localStorage.getItem(LANG_STORAGE_KEY);
        if (savedLang === "ar" || savedLang === "en") {
          setLanguage(savedLang);
        }

        let activeScenarios = SCENARIOS;
        let deviceAllowed = true;
        let limitEnabled = true;

        const instRes = await fetch("/api/instrument");
        if (instRes.ok) {
          const instData = await instRes.json();
          if (Array.isArray(instData.scenarios) && instData.scenarios.length > 0) {
            activeScenarios = instData.scenarios;
            setScenarios(instData.scenarios);
          }
          if (Array.isArray(instData.feelings) && instData.feelings.length > 0) {
            setFeelingsList(instData.feelings);
          }
          deviceAllowed = instData.deviceAllowed !== false;
          limitEnabled = instData.limitOnePerDevice !== false;
        }

        const localLocked = localStorage.getItem(DEVICE_LOCK_KEY) === "1";

        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as PersistedState;
          if (saved?.sessionId) {
            const res = await fetch(
              `/api/sessions?sessionId=${encodeURIComponent(saved.sessionId)}`
            );
            if (res.ok) {
              const remote = await res.json();
              setSessionId(saved.sessionId);
              setAnonymousCode(remote.anonymousCode || saved.anonymousCode);
              if (remote.gender === "male" || remote.gender === "female") {
                setGender(remote.gender);
              }
              if (remote.language === "ar" || remote.language === "en") {
                setLanguage(remote.language);
              }
              setActiveDraft(saved.activeDraft || null);

              if (remote.status === "COMPLETED") {
                setStage("completed");
                setHydrated(true);
                return;
              }

              if (!deviceAllowed && limitEnabled) {
                setStage("locked");
                setHydrated(true);
                return;
              }

              const answeredIds = new Set(
                Array.isArray(remote.responses)
                  ? remote.responses.map((r: { scenarioId: string }) => r.scenarioId)
                  : []
              );
              const nextIdx = activeScenarios.findIndex((s) => !answeredIds.has(s.id));
              if (nextIdx === -1) {
                setStage("demographics");
              } else {
                setStage("scenarios");
                setScenarioIndex(nextIdx);
              }
              setHydrated(true);
              return;
            }
          }
          localStorage.removeItem(STORAGE_KEY);
        }

        if (limitEnabled && (!deviceAllowed || localLocked)) {
          setStage("locked");
        }
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      } finally {
        setHydrated(true);
      }
    }

    restoreSession();
  }, []);

  useEffect(() => {
    if (!hydrated || !sessionId) return;
    const payload: PersistedState = {
      sessionId,
      anonymousCode,
      gender,
      language,
      stage,
      scenarioIndex,
      activeDraft,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [hydrated, sessionId, anonymousCode, gender, language, stage, scenarioIndex, activeDraft]);

  const handleDraftChange = useCallback((draft: ScenarioDraft) => {
    setActiveDraft(draft);
  }, []);

  const handleConsentAccepted = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          consented: true,
          gender,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.alreadyParticipated) {
          localStorage.setItem(DEVICE_LOCK_KEY, "1");
          setStage("locked");
          return;
        }
        throw new Error(
          language === "en" && data.errorEn ? data.errorEn : data.error || "Failed to start."
        );
      }
      setSessionId(data.sessionId);
      setAnonymousCode(data.anonymousCode);
      setScenarioIndex(0);
      setActiveDraft(null);
      setStage("scenarios");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitScenario = async (payload: {
    scenarioId: string;
    selectedOptionId: string;
    customAction?: string;
    feelings: string[];
    feelingIntensity: number;
    customFeeling?: string;
    reactionTimeMs: number;
    revisionCount: number;
  }) => {
    if (!sessionId) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          ...payload,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save response.");
      }

      setActiveDraft(null);

      if (scenarioIndex + 1 < scenarios.length) {
        setScenarioIndex((prev) => prev + 1);
      } else {
        setStage("demographics");
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save response.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitDemographics = async (demographics: DemographicsPayload) => {
    if (!sessionId) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/sessions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          gender,
          language,
          demographics,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.alreadyParticipated) {
          localStorage.setItem(DEVICE_LOCK_KEY, "1");
          setStage("locked");
          return;
        }
        throw new Error(data.error || "Failed to submit.");
      }
      localStorage.setItem(DEVICE_LOCK_KEY, "1");
      setStage("completed");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error submitting.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetStudy = () => {
    localStorage.removeItem(STORAGE_KEY);
    setSessionId(null);
    setAnonymousCode("");
    setScenarioIndex(0);
    setActiveDraft(null);
    setError(null);
    setStage("consent");
  };

  const totalSteps = scenarios.length + 1;
  const completedSteps =
    stage === "consent" || stage === "locked"
      ? 0
      : stage === "scenarios"
        ? scenarioIndex
        : stage === "demographics"
          ? scenarios.length
          : totalSteps;
  const progressPct = Math.round((completedSteps / totalSteps) * 100);
  const isEn = language === "en";

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center text-sm text-stone-500">
        {isEn ? "Loading study..." : "جاري تحميل استمارة الدراسة..."}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#f7f6f2]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-teal-700 shrink-0" />
            <span className="text-xs sm:text-sm font-semibold text-stone-800">
              {isEn
                ? "Academic Research — Coping & Decision-Making"
                : "استمارة البحث العلمي — التكيّف النفسي واتخاذ القرار"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div
              className="inline-flex items-center rounded-lg border border-stone-200 bg-white p-0.5 text-xs"
              role="group"
              aria-label="Language toggle"
            >
              <Globe className="mx-1.5 h-3.5 w-3.5 text-stone-400" />
              <button
                type="button"
                onClick={() => setLanguage("ar")}
                className={`rounded-md px-2 py-1 font-medium transition-colors cursor-pointer ${
                  language === "ar"
                    ? "bg-teal-700 text-white"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                العربية
              </button>
              <button
                type="button"
                onClick={() => setLanguage("en")}
                className={`rounded-md px-2 py-1 font-medium transition-colors cursor-pointer ${
                  language === "en"
                    ? "bg-teal-700 text-white"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                English
              </button>
            </div>

            {(stage === "scenarios" || stage === "demographics") && (
              <button
                type="button"
                onClick={handleResetStudy}
                className="text-xs text-stone-400 hover:text-rose-700 transition-colors cursor-pointer"
              >
                {isEn ? "Withdraw" : "انسحاب"}
              </button>
            )}
          </div>
        </div>
        {stage !== "consent" && stage !== "locked" && (
          <div className="mx-auto max-w-3xl px-4 pb-2.5">
            <Progress value={progressPct} />
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:py-12">
        {stage === "locked" && (
          <Card className="border-stone-300/90 bg-white shadow-xs">
            <CardHeader className="text-center space-y-3 border-b border-stone-200 pb-6">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <CardTitle className="text-xl font-bold text-stone-900">
                {isEn
                  ? "One Response Per Phone / Device"
                  : "تم تسجيل مشاركة مسبقة من هذا الهاتف"}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 text-center space-y-3 text-sm text-stone-600 leading-relaxed">
              <p>
                {isEn
                  ? "To preserve scientific validity and prevent duplicate entries, this study permits only one completed submission per phone or device."
                  : "حفاظاً على نزاهة البيانات البحثية ومنع التكرار، يسمح هذا الاستبيان بمشاركة واحدة فقط من كل هاتف أو جهاز."}
              </p>
              <p className="text-xs text-stone-500">
                {isEn
                  ? "Thank you for your understanding and contribution."
                  : "شكراً لتفهمكم ومساهمتكم في دعم البحث العلمي."}
              </p>
            </CardContent>
          </Card>
        )}

        {stage === "consent" && (
          <ConsentScreen
            language={language}
            gender={gender}
            onSelectGender={setGender}
            onConsentAccepted={handleConsentAccepted}
            isLoading={isLoading}
            error={error}
          />
        )}

        {stage === "scenarios" && sessionId && scenarios[scenarioIndex] && (
          <VignettePlayer
            key={scenarios[scenarioIndex].id}
            sessionId={sessionId}
            language={language}
            gender={gender}
            scenario={scenarios[scenarioIndex]}
            feelingsList={feelingsList}
            currentIndex={scenarioIndex}
            totalCount={scenarios.length}
            initialDraft={activeDraft}
            isSubmitting={isLoading}
            error={error}
            onDraftChange={handleDraftChange}
            onSubmitScenario={handleSubmitScenario}
          />
        )}

        {stage === "demographics" && (
          <DemographicsForm
            language={language}
            isSubmitting={isLoading}
            error={error}
            onSubmitDemographics={handleSubmitDemographics}
          />
        )}

        {stage === "completed" && (
          <CompletionScreen language={language} anonymousCode={anonymousCode} />
        )}
      </main>
    </div>
  );
}
