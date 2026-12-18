"use client";

import { useState } from "react";
import { Plus, Power } from "lucide-react";
import type { FeelingItem, ScenarioVignette } from "@/data/scenarios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";

interface InstrumentEditorProps {
  authPassword: string;
  scenarios: ScenarioVignette[];
  feelings: FeelingItem[];
  limitOnePerDevice: boolean;
  onRefresh: () => Promise<void>;
}

export function InstrumentEditor({
  authPassword,
  scenarios,
  feelings,
  limitOnePerDevice,
  onRefresh,
}: InstrumentEditorProps) {
  const [newFeelingLabel, setNewFeelingLabel] = useState("");
  const [newFeelingValence, setNewFeelingValence] = useState<"negative" | "neutral" | "positive">(
    "negative"
  );

  const [targetScenarioId, setTargetScenarioId] = useState(scenarios[0]?.id || "");
  const [newActionText, setNewActionText] = useState("");
  const [actionProfile, setActionProfile] = useState<
    "problem_analytical" | "assertive_boundary" | "spiritual_reappraisal" | "social_counsel" | "suppression" | "avoidance_intuitive"
  >("problem_analytical");

  const [newScnTitle, setNewScnTitle] = useState("");
  const [newScnVignette, setNewScnVignette] = useState("");
  const [newScnDomain, setNewScnDomain] = useState<"workplace" | "family" | "emotional" | "social">(
    "social"
  );
  const [newScnPressure, setNewScnPressure] = useState<"moderate" | "high" | "acute">("high");
  const [optAText, setOptAText] = useState("");
  const [optBText, setOptBText] = useState("");
  const [optCText, setOptCText] = useState("");

  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const WEIGHT_PRESETS = {
    problem_analytical: { problemFocused: 3, emotionFocused: 0, resilience: 3, emotionalRegulation: 3, analytical: 3, intuitive: 0 },
    assertive_boundary: { problemFocused: 3, emotionFocused: 1, resilience: 3, emotionalRegulation: 3, analytical: 2, intuitive: 1 },
    spiritual_reappraisal: { problemFocused: 2, emotionFocused: 2, resilience: 3, emotionalRegulation: 3, analytical: 2, intuitive: 1 },
    social_counsel: { problemFocused: 2, emotionFocused: 2, resilience: 2, emotionalRegulation: 2, analytical: 2, intuitive: 1 },
    suppression: { problemFocused: 0, emotionFocused: 3, resilience: 1, emotionalRegulation: 2, analytical: 1, intuitive: 1 },
    avoidance_intuitive: { problemFocused: 0, emotionFocused: 3, resilience: 0, emotionalRegulation: 0, analytical: 0, intuitive: 3 },
  };

  const handleAddFeeling = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFeelingLabel.trim()) return;
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/instrument", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": authPassword,
        },
        body: JSON.stringify({
          kind: "feeling",
          label: newFeelingLabel.trim(),
          valence: newFeelingValence,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذرت إضافة الشعور.");
      setNewFeelingLabel("");
      setFeedback("تمت إضافة الشعور بنجاح إلى قائمة الاستبيان.");
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطأ غير متوقع.");
    } finally {
      setBusy(false);
    }
  };

  const handleAddActionToScenario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetScenarioId || !newActionText.trim()) return;
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const scn = scenarios.find((s) => s.id === targetScenarioId);
      const nextCode = String.fromCharCode(65 + (scn?.options.length || 6));
      const res = await fetch("/api/admin/instrument", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": authPassword,
        },
        body: JSON.stringify({
          kind: "action",
          scenarioId: targetScenarioId,
          option: {
            id: nextCode,
            text: newActionText.trim(),
            weights: WEIGHT_PRESETS[actionProfile],
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذرت إضافة الفعل.");
      setNewActionText("");
      setFeedback("تمت إضافة الفعل الجديد إلى الموقف المحدد.");
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطأ غير متوقع.");
    } finally {
      setBusy(false);
    }
  };

  const handleAddScenario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newScnTitle.trim() || !newScnVignette.trim()) return;
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/instrument", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": authPassword,
        },
        body: JSON.stringify({
          kind: "scenario",
          title: newScnTitle.trim(),
          vignette: newScnVignette.trim(),
          domain: newScnDomain,
          pressureLevel: newScnPressure,
          options: [
            { id: "A", text: optAText.trim(), weights: WEIGHT_PRESETS.problem_analytical },
            { id: "B", text: optBText.trim(), weights: WEIGHT_PRESETS.spiritual_reappraisal },
            { id: "C", text: optCText.trim(), weights: WEIGHT_PRESETS.suppression },
          ],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذرت إضافة الموقف.");
      setNewScnTitle("");
      setNewScnVignette("");
      setOptAText("");
      setOptBText("");
      setOptCText("");
      setFeedback("تمت إضافة الموقف الجديد بنجاح إلى الأداة البحثية.");
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطأ غير متوقع.");
    } finally {
      setBusy(false);
    }
  };

  const handleToggle = async (kind: "toggle_scenario" | "toggle_feeling", key: string, active: boolean) => {
    setBusy(true);
    try {
      await fetch("/api/admin/instrument", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": authPassword,
        },
        body: JSON.stringify(
          kind === "toggle_scenario" ? { kind, id: key, active } : { kind, code: key, active }
        ),
      });
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {feedback && <Alert variant="info">{feedback}</Alert>}
      {error && <Alert variant="destructive">{error}</Alert>}

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base">تقييد الاستجابة لكل هاتف / جهاز</CardTitle>
            <CardDescription>
              منع تكرار المشاركة أكثر من مرة من نفس الهاتف أو المتصفح لضمان نزاهة العينة
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={limitOnePerDevice ? "default" : "secondary"}>
              {limitOnePerDevice ? "مفعّل (رد واحد لكل هاتف)" : "معطّل (يسمح بالتكرار)"}
            </Badge>
            <Button
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await fetch("/api/admin/instrument", {
                    method: "PATCH",
                    headers: {
                      "Content-Type": "application/json",
                      "x-admin-password": authPassword,
                    },
                    body: JSON.stringify({
                      kind: "toggle_device_limit",
                      limitOnePerDevice: !limitOnePerDevice,
                    }),
                  });
                  await onRefresh();
                } finally {
                  setBusy(false);
                }
              }}
            >
              {limitOnePerDevice ? "تعطيل التقييد" : "تفعيل التقييد"}
            </Button>
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">إدارة المشاعر المصاحبة للمواقف</CardTitle>
            <CardDescription>
              أضيفي مشاعر جديدة مستمدة من مجتمعنا أو فعّلي/عطّلي المشاعر القائمة
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleAddFeeling} className="space-y-3">
              <div className="grid gap-2 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <Label htmlFor="new-feeling-label" className="text-xs">
                    تسمية الشعور بالعربية
                  </Label>
                  <Input
                    id="new-feeling-label"
                    value={newFeelingLabel}
                    onChange={(e) => setNewFeelingLabel(e.target.value)}
                    placeholder="مثال: خوف من نظرة المحيط"
                    className="mt-1 h-9 text-xs"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="new-feeling-valence" className="text-xs">
                    التصنيف الوجداني
                  </Label>
                  <select
                    id="new-feeling-valence"
                    value={newFeelingValence}
                    onChange={(e) =>
                      setNewFeelingValence(e.target.value as "negative" | "neutral" | "positive")
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-stone-300 bg-white px-2.5 text-xs"
                  >
                    <option value="negative">ضاغط / سلبي</option>
                    <option value="neutral">محايد / حيرة</option>
                    <option value="positive">تكيّفي / إيجابي</option>
                  </select>
                </div>
              </div>
              <Button type="submit" size="sm" disabled={busy}>
                <Plus className="h-4 w-4" />
                <span>إضافة شعور جديد</span>
              </Button>
            </form>

            <div className="flex flex-wrap gap-2 pt-2">
              {feelings.map((f) => (
                <button
                  key={f.code}
                  type="button"
                  disabled={busy}
                  onClick={() => handleToggle("toggle_feeling", f.code, f.active === false)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs cursor-pointer ${
                    f.active !== false
                      ? "border-teal-200 bg-teal-50/70 text-teal-900"
                      : "border-stone-200 bg-stone-100 text-stone-400 line-through"
                  }`}
                >
                  <Power className="h-3 w-3" />
                  <span>{f.label}</span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">إضافة فعل / استجابة جديدة إلى موقف قائم</CardTitle>
            <CardDescription>
              توسيع قائمة الأفعال الميدانية لأي موقف مع تحديد تصنيفها السيكومتري
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddActionToScenario} className="space-y-3">
              <div>
                <Label htmlFor="target-scenario" className="text-xs">
                  الموقف المستهدف
                </Label>
                <select
                  id="target-scenario"
                  value={targetScenarioId}
                  onChange={(e) => setTargetScenarioId(e.target.value)}
                  className="mt-1 h-9 w-full rounded-xl border border-stone-300 bg-white px-2.5 text-xs"
                >
                  {scenarios.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.order}. {s.title} ({s.options.length} أفعال)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="action-profile" className="text-xs">
                  البُعد النفسي المرجعي للفعل
                </Label>
                <select
                  id="action-profile"
                  value={actionProfile}
                  onChange={(e) => setActionProfile(e.target.value as typeof actionProfile)}
                  className="mt-1 h-9 w-full rounded-xl border border-stone-300 bg-white px-2.5 text-xs"
                >
                  <option value="problem_analytical">حل مشكلة مباشر وتحليلي</option>
                  <option value="assertive_boundary">حوار حازم ووضع حدود</option>
                  <option value="spiritual_reappraisal">إعادة تقييم وصبر واحتساب</option>
                  <option value="social_counsel">استشارة عائلية / مساندة موثوقة</option>
                  <option value="suppression">كتم الانفعال ومجاملة اجتماعية</option>
                  <option value="avoidance_intuitive">تجنّب / انفعال حدسي سريع</option>
                </select>
              </div>

              <div>
                <Label htmlFor="new-action-text" className="text-xs">
                  نص الفعل السلوكي
                </Label>
                <Input
                  id="new-action-text"
                  value={newActionText}
                  onChange={(e) => setNewActionText(e.target.value)}
                  placeholder="اكتبي التصرّف الواقعي في مجتمعنا..."
                  className="mt-1 h-9 text-xs"
                  required
                />
              </div>

              <Button type="submit" size="sm" disabled={busy}>
                <Plus className="h-4 w-4" />
                <span>إضافة الفعل للموقف</span>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">إضافة موقف حياتي جديد من واقع مجتمعنا</CardTitle>
          <CardDescription>
            يُضاف الموقف مباشرة إلى الاستبيان النشط مع خياراته السلوكية
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddScenario} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <Label htmlFor="scn-title" className="text-xs">عنوان الموقف</Label>
                <Input
                  id="scn-title"
                  value={newScnTitle}
                  onChange={(e) => setNewScnTitle(e.target.value)}
                  placeholder="مثال: ضغوط مالية مشتركة في الأسرة"
                  className="mt-1 h-9 text-xs"
                  required
                />
              </div>
              <div>
                <Label htmlFor="scn-domain" className="text-xs">المجال</Label>
                <select
                  id="scn-domain"
                  value={newScnDomain}
                  onChange={(e) => setNewScnDomain(e.target.value as typeof newScnDomain)}
                  className="mt-1 h-9 w-full rounded-xl border border-stone-300 bg-white px-2.5 text-xs"
                >
                  <option value="family">المجال الأسري</option>
                  <option value="workplace">المجال المهني</option>
                  <option value="emotional">المجال العاطفي</option>
                  <option value="social">المجال الاجتماعي</option>
                </select>
              </div>
              <div>
                <Label htmlFor="scn-pressure" className="text-xs">مستوى الضغط (للباحثة فقط)</Label>
                <select
                  id="scn-pressure"
                  value={newScnPressure}
                  onChange={(e) => setNewScnPressure(e.target.value as typeof newScnPressure)}
                  className="mt-1 h-9 w-full rounded-xl border border-stone-300 bg-white px-2.5 text-xs"
                >
                  <option value="moderate">ضغط معتدل</option>
                  <option value="high">ضغط مرتفع</option>
                  <option value="acute">ضغط حاد ومفاجئ</option>
                </select>
              </div>
            </div>

            <div>
              <Label htmlFor="scn-vignette" className="text-xs">نص السيناريو</Label>
              <textarea
                id="scn-vignette"
                value={newScnVignette}
                onChange={(e) => setNewScnVignette(e.target.value)}
                rows={3}
                placeholder="اكتبي وصف الموقف الواقعي..."
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white p-3 text-xs leading-relaxed"
                required
              />
            </div>

            <div className="grid gap-2 sm:grid-cols-3">
              <Input
                value={optAText}
                onChange={(e) => setOptAText(e.target.value)}
                placeholder="فعل (1): حل عملي تحليلي..."
                className="h-9 text-xs"
                required
              />
              <Input
                value={optBText}
                onChange={(e) => setOptBText(e.target.value)}
                placeholder="فعل (2): صبر وتنظيم انفعالي..."
                className="h-9 text-xs"
                required
              />
              <Input
                value={optCText}
                onChange={(e) => setOptCText(e.target.value)}
                placeholder="فعل (3): كتم أو تجنّب..."
                className="h-9 text-xs"
                required
              />
            </div>

            <Button type="submit" size="sm" disabled={busy}>
              <Plus className="h-4 w-4" />
              <span>حفظ الموقف الجديد</span>
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">المواقف المسجّلة في الأداة ({scenarios.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {scenarios.map((s) => (
            <div
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-stone-200 p-3 text-xs"
            >
              <div className="space-y-0.5">
                <p className="font-semibold text-stone-900">
                  {s.order}. {s.title}
                </p>
                <p className="text-stone-500">
                  {s.domainLabel} • {s.pressureLabel} • {s.options.length} أفعال سلوكية
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={s.active !== false ? "default" : "secondary"}>
                  {s.active !== false ? "نشط" : "معطّل"}
                </Badge>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  onClick={() => handleToggle("toggle_scenario", s.id, s.active === false)}
                >
                  {s.active !== false ? "تعطيل" : "تفعيل"}
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
