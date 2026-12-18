"use client";

import { CheckCircle2, FileCheck2 } from "lucide-react";
import type { StudyLanguage } from "@/data/scenarios";
import { Alert, Separator } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface CompletionScreenProps {
  language: StudyLanguage;
  anonymousCode: string;
}

export function CompletionScreen({ language, anonymousCode }: CompletionScreenProps) {
  const isEn = language === "en";

  return (
    <Card className="border-stone-300/90 bg-white shadow-xs">
      <CardHeader className="text-center space-y-3 border-b border-stone-200 pb-6">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-teal-800 border border-teal-200">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <CardTitle className="text-xl sm:text-2xl font-bold text-stone-900">
          {isEn
            ? "Your Participation Has Been Recorded"
            : "تم استلام مشاركتك بنجاح"}
        </CardTitle>
        <p className="text-sm text-stone-600 leading-relaxed max-w-lg mx-auto">
          {isEn
            ? "Thank you for your time and contribution to this scientific study. All responses have been saved anonymously under the reference code below:"
            : "شكراً لوقتك ومساهمتك في هذا البحث العلمي. تم حفظ جميع الاستجابات بشكل مجهول الهوية وتحت رمز التوثيق البحثي التالي:"}
        </p>
        {anonymousCode && (
          <div className="pt-1">
            <span className="inline-flex items-center gap-2 rounded-md border border-stone-200 bg-stone-50 px-3 py-1.5 font-mono text-xs text-stone-800">
              <FileCheck2 className="h-3.5 w-3.5 text-teal-800" />
              {anonymousCode}
            </span>
          </div>
        )}
      </CardHeader>

      <CardContent className="space-y-4 pt-6 text-sm text-stone-700 leading-relaxed">
        <Alert className="bg-stone-50 border-stone-200 space-y-2">
          <p className="font-semibold text-stone-900">
            {isEn ? "Scientific Debriefing:" : "بيان الإيضاح العلمي (Debriefing):"}
          </p>
          <p className="text-xs sm:text-sm leading-relaxed text-stone-700">
            {isEn
              ? "This study examines cognitive and emotional coping strategies, affective responses, emotion regulation, and decision-making across stressful life domains. Data is analyzed strictly in aggregate without any personal identifiers, and one submission per device is enforced."
              : "تستهدف هذه الدراسة قياس استراتيجيات التكيّف المعرفي والوجداني، والمشاعر المصاحبة، وتنظيم الانفعالات، وأنماط اتخاذ القرار في مواقف حياتية متباينة الضغط. جميع البيانات تُعالج إحصائياً بشكل مجمّع دون أي بيانات شخصية، ولا يمكن تكرار المشاركة من نفس الهاتف."}
          </p>
        </Alert>

        <Separator />

        <p className="text-xs text-stone-500 text-center">
          {isEn
            ? "Study procedures are complete. You may close this page."
            : "انتهت إجراءات الدراسة. يمكنك إغلاق هذه الصفحة الآن."}
        </p>
      </CardContent>
    </Card>
  );
}
