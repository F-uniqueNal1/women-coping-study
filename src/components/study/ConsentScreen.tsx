"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldCheck, Clock, Lock, FileText, ArrowLeft, ArrowRight, Users } from "lucide-react";
import type { ParticipantGender, StudyLanguage } from "@/data/scenarios";
import { GENDER_OPTIONS } from "@/data/demographics";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, Separator } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ConsentScreenProps {
  language: StudyLanguage;
  gender: ParticipantGender;
  onSelectGender: (gender: ParticipantGender) => void;
  onConsentAccepted: () => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

const COPY = {
  ar: {
    badge: "نموذج الموافقة المستنيرة للمشاركة في بحث علمي",
    title: "دراسة حول أنماط التفكير وآليات التكيّف النفسي تحت الضغط",
    subtitle:
      "تُجرى هذه الدراسة في إطار البحث الأكاديمي في علم النفس المعرفي والسلوكي، لجمع بيانات ميدانية كمّية حول استراتيجيات التكيّف والمشاعر وتنظيم الانفعالات واتخاذ القرار لدى النساء والرجال في مواجهة المواقف الحياتية الضاغطة.",
    anonTitle: "إخفاء الهوية والسرّية",
    anonDesc:
      "لا يجمع هذا النموذج أي اسم أو بريد إلكتروني أو رقم هاتف. تُخزَّن الاستجابات برمز بحثي عشوائي مستقل عن هويتك.",
    timeTitle: "إجراءات الدراسة والمدة",
    timeDesc:
      "تستغرق المشاركة 6 إلى 10 دقائق، وتشمل قراءة 10 مواقف حياتية وتحديد المشاعر المصاحبة واختيار التصرّف الأقرب للواقع، تليها 4 أسئلة تصنيفية.",
    volTitle: "الطوعية وحق الانسحاب",
    volDesc:
      "المشاركة طوعية بالكامل. يمكنك التوقف عن المتابعة أو الانسحاب في أي مرحلة قبل الإرسال النهائي دون أي أثر.",
    rulesTitle: "ضوابط الاستخدام العلمي للبيانات:",
    rulesBody:
      "لا توجد إجابات صحيحة أو خاطئة، ولا يقدّم هذا الاستبيان أي تشخيص نفسي أو تقييم فردي. تُعالج البيانات إحصائياً بصورة مجمّعة لأغراض البحث العلمي فقط، ويُسمح بمشاركة واحدة لكل هاتف/جهاز.",
    genderLabel: "الفئة المشاركة في الاستبيان (لتخصيص صيغة المواقف والبيانات):",
    consentText:
      "أقرّ بأنني قرأتُ المعلومات البحثية أعلاه وفهمتُ شروط السرية والطوعية وعدم جمع أي بيانات شخصية، وأوافق على المشاركة في هذه الدراسة العلمية.",
    loadingBtn: "جاري فتح الجلسة البحثية...",
    startBtn: "أوافق وأبدأ الاستبيان",
    adminLink: "دخول الباحثة للإدارة والبيانات",
  },
  en: {
    badge: "Informed Consent Form — Academic Research Study",
    title: "Cognitive Patterns, Emotions, and Coping Mechanisms Under Stress",
    subtitle:
      "This academic study in Cognitive and Behavioral Psychology collects empirical data on coping strategies, emotional responses, emotion regulation, and decision-making among women and men facing complex life stressors.",
    anonTitle: "100% Anonymity & Privacy",
    anonDesc:
      "We do not collect names, emails, or phone numbers. Responses are stored under a random anonymous research code.",
    timeTitle: "Procedure & Duration",
    timeDesc:
      "Participation takes 6 to 10 minutes: 10 realistic life scenarios (identifying emotions & behavioral actions), followed by 4 brief demographic items.",
    volTitle: "Voluntary Participation",
    volDesc:
      "Participation is completely voluntary. You may pause or withdraw at any time before final submission without consequence.",
    rulesTitle: "Scientific Data Use & Device Policy:",
    rulesBody:
      "There are no right or wrong answers, and this study provides no clinical diagnosis. All data is analyzed in aggregate for academic research only. Only one response per phone/device is permitted.",
    genderLabel: "Participant Group (adapts scenario context & statistical grouping):",
    consentText:
      "I confirm that I have read the research information above, understand the anonymity and voluntary withdrawal guarantees, and consent to participate in this scientific study.",
    loadingBtn: "Initializing research session...",
    startBtn: "I Agree & Begin Study",
    adminLink: "Researcher Dashboard (/admin)",
  },
} as const;

export function ConsentScreen({
  language,
  gender,
  onSelectGender,
  onConsentAccepted,
  isLoading,
  error,
}: ConsentScreenProps) {
  const [checked, setChecked] = useState(false);
  const t = COPY[language];

  return (
    <Card className="border-stone-300/90 bg-white shadow-xs">
      <CardHeader className="space-y-3 border-b border-stone-200 pb-6">
        <div className="inline-flex w-fit items-center gap-2 rounded-md bg-stone-100 px-3 py-1 text-xs font-medium text-stone-700 border border-stone-200">
          <FileText className="h-3.5 w-3.5 text-teal-800" />
          <span>{t.badge}</span>
        </div>
        <CardTitle className="text-xl sm:text-2xl font-bold leading-snug text-stone-900">
          {t.title}
        </CardTitle>
        <CardDescription className="text-sm sm:text-base leading-relaxed text-stone-600">
          {t.subtitle}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5 pt-6 text-sm text-stone-700 leading-relaxed">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-stone-200 bg-stone-50/70 p-3.5">
            <div className="mb-1.5 flex items-center gap-2 text-stone-900 font-semibold text-xs sm:text-sm">
              <Lock className="h-4 w-4 text-teal-800 shrink-0" />
              <span>{t.anonTitle}</span>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">{t.anonDesc}</p>
          </div>

          <div className="rounded-lg border border-stone-200 bg-stone-50/70 p-3.5">
            <div className="mb-1.5 flex items-center gap-2 text-stone-900 font-semibold text-xs sm:text-sm">
              <Clock className="h-4 w-4 text-teal-800 shrink-0" />
              <span>{t.timeTitle}</span>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">{t.timeDesc}</p>
          </div>

          <div className="rounded-lg border border-stone-200 bg-stone-50/70 p-3.5">
            <div className="mb-1.5 flex items-center gap-2 text-stone-900 font-semibold text-xs sm:text-sm">
              <ShieldCheck className="h-4 w-4 text-teal-800 shrink-0" />
              <span>{t.volTitle}</span>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">{t.volDesc}</p>
          </div>
        </div>

        <Alert className="bg-stone-50 border-stone-200 text-stone-700 space-y-1.5">
          <p className="font-semibold text-stone-900 text-xs sm:text-sm">
            {t.rulesTitle}
          </p>
          <p className="text-xs leading-relaxed">{t.rulesBody}</p>
        </Alert>

        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-stone-800">
            <Users className="h-4 w-4 text-teal-800" />
            <span>{t.genderLabel}</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {GENDER_OPTIONS.map((opt) => {
              const active = gender === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  disabled={isLoading}
                  onClick={() => onSelectGender(opt.value)}
                  className={`rounded-lg border px-4 py-3 text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? "border-teal-700 bg-teal-50/80 text-teal-950 ring-1 ring-teal-700/25"
                      : "border-stone-200 bg-white text-stone-700 hover:border-stone-400"
                  }`}
                >
                  {language === "en" ? opt.labelEn : opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <Separator />

        <label
          htmlFor="consent-checkbox"
          className="flex items-start gap-3 rounded-lg border border-stone-300 bg-white p-4 cursor-pointer transition-colors hover:border-teal-700"
        >
          <Checkbox
            id="consent-checkbox"
            checked={checked}
            onCheckedChange={setChecked}
            disabled={isLoading}
            className="mt-0.5"
          />
          <span className="text-sm leading-relaxed text-stone-800 select-none">
            {t.consentText}
          </span>
        </label>

        {error && <Alert variant="destructive">{error}</Alert>}
      </CardContent>

      <CardFooter className="flex-col gap-3 pt-2 pb-6">
        <Button
          size="lg"
          className="w-full text-sm sm:text-base font-semibold rounded-lg"
          disabled={!checked || isLoading}
          onClick={onConsentAccepted}
        >
          <span>{isLoading ? t.loadingBtn : t.startBtn}</span>
          {language === "ar" ? (
            <ArrowLeft className="h-4 w-4" />
          ) : (
            <ArrowRight className="h-4 w-4" />
          )}
        </Button>
        <div className="text-center">
          <Link
            href="/admin"
            className="text-xs text-stone-400 hover:text-stone-700 transition-colors"
          >
            {t.adminLink}
          </Link>
        </div>
      </CardFooter>
    </Card>
  );
}
