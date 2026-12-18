"use client";

import { useState } from "react";
import { Check, UserCheck } from "lucide-react";
import { DEMOGRAPHIC_FIELDS } from "@/data/demographics";
import type { StudyLanguage } from "@/data/scenarios";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export interface DemographicsPayload {
  ageBracket: string;
  maritalStatus: string;
  educationLevel: string;
  employmentStatus: string;
}

interface DemographicsFormProps {
  language: StudyLanguage;
  isSubmitting: boolean;
  error: string | null;
  onSubmitDemographics: (values: DemographicsPayload) => Promise<void>;
}

export function DemographicsForm({
  language,
  isSubmitting,
  error,
  onSubmitDemographics,
}: DemographicsFormProps) {
  const [values, setValues] = useState<DemographicsPayload>({
    ageBracket: "",
    maritalStatus: "",
    educationLevel: "",
    employmentStatus: "",
  });

  const isEn = language === "en";
  const allCompleted = Object.values(values).every((v) => v.length > 0);

  const handleSelect = (key: keyof DemographicsPayload, optionValue: string) => {
    setValues((prev) => ({ ...prev, [key]: optionValue }));
  };

  return (
    <Card className="border-stone-300/90 bg-white shadow-xs">
      <CardHeader className="space-y-2 border-b border-stone-200 pb-5">
        <div className="inline-flex w-fit items-center gap-2 rounded-md bg-stone-100 px-3 py-1 text-xs font-medium text-stone-700 border border-stone-200">
          <UserCheck className="h-3.5 w-3.5 text-teal-800" />
          <span>
            {isEn
              ? "Final Step — General Demographic Variables"
              : "الخطوة الأخيرة — البيانات التصنيفية العامة"}
          </span>
        </div>
        <CardTitle className="text-xl font-bold text-stone-900">
          {isEn
            ? "General Information for Statistical Analysis"
            : "معلومات عامة لأغراض التحليل الإحصائي"}
        </CardTitle>
        <CardDescription>
          {isEn
            ? "Collected at the end to prevent stereotype threat; stored strictly anonymously."
            : "تُجمع هذه البيانات العامة بعد إتمام المواقف لضمان عدم تأثيرها على استجاباتك، وتبقى مجهولة الهوية تماماً."}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6 pt-6">
        {DEMOGRAPHIC_FIELDS.map((field) => (
          <div key={field.key} className="space-y-2.5">
            <p className="text-sm font-semibold text-stone-800">
              {isEn ? field.labelEn : field.label}
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {field.options.map((opt) => {
                const selected = values[field.key] === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleSelect(field.key, opt.value)}
                    className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 ${
                      isEn ? "text-left" : "text-right"
                    } text-sm transition-colors cursor-pointer ${
                      selected
                        ? "border-teal-700 bg-teal-50/70 font-medium text-teal-950 ring-1 ring-teal-700/20"
                        : "border-stone-200 bg-white text-stone-700 hover:border-stone-400 hover:bg-stone-50"
                    }`}
                  >
                    <span>{isEn ? opt.labelEn : opt.label}</span>
                    {selected && <Check className="h-4 w-4 text-teal-700 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {error && <Alert variant="destructive">{error}</Alert>}
      </CardContent>

      <CardFooter className="pt-2 pb-6">
        <Button
          size="lg"
          className="w-full text-sm sm:text-base font-semibold rounded-lg"
          disabled={!allCompleted || isSubmitting}
          onClick={() => onSubmitDemographics(values)}
        >
          {isSubmitting
            ? isEn
              ? "Submitting responses..."
              : "جاري إرسال المشاركة..."
            : isEn
              ? "Submit & Complete Study"
              : "إرسال وإتمام الدراسة"}
        </Button>
      </CardFooter>
    </Card>
  );
}
