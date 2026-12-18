"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Download,
  FileJson,
  FileCode2,
  Lock,
  LogOut,
  RefreshCw,
  Users,
  CheckCircle2,
  Timer,
  GitCompareArrows,
  ArrowRight,
  BarChart3,
  Activity,
  UserCheck,
  Database,
  SlidersHorizontal,
} from "lucide-react";
import { DEMOGRAPHIC_FIELDS } from "@/data/demographics";
import type { FeelingItem, ScenarioVignette } from "@/data/scenarios";
import { InstrumentEditor } from "@/components/admin/InstrumentEditor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  PsychometricRadarChart,
  DualBalanceChart,
  HorizontalMetricChart,
} from "@/components/charts/PsychometricCharts";

const ADMIN_SESSION_KEY = "women_coping_admin_pwd";

interface AdminStatsPayload {
  summary: {
    totalSessions: number;
    completedSessions: number;
    inProgressSessions: number;
    completionRate: number;
    meanReactionTimeMs: number;
    sdReactionTimeMs: number;
    medianReactionTimeMs: number;
    meanRevisionsPerScenario: number;
    meanFeelingIntensity: number;
    conflictRate: number;
    activeScenariosCount: number;
    limitOnePerDevice: boolean;
  };
  constructAverages: {
    problemFocused: number;
    emotionFocused: number;
    resilience: number;
    emotionalRegulation: number;
    analytical: number;
    intuitive: number;
  };
  constructSD: {
    problemFocused: number;
    emotionFocused: number;
    resilience: number;
    emotionalRegulation: number;
    analytical: number;
    intuitive: number;
  };
  genderBreakdown: Array<{
    gender: string;
    label: string;
    labelEn: string;
    count: number;
    meanProblemFocused: number;
    meanEmotionFocused: number;
    meanResilience: number;
    meanRtMs: number;
  }>;
  languageBreakdown: {
    ar: number;
    en: number;
  };
  feelingsBreakdown: Array<{
    code: string;
    label: string;
    valence: string;
    count: number;
  }>;
  scenarioBreakdown: Array<{
    scenarioId: string;
    order: number;
    title: string;
    domain: string;
    domainLabel: string;
    pressureLevel: string;
    pressureLabel: string;
    responseCount: number;
    meanRtMs: number;
    meanRevisions: number;
    meanIntensity: number;
    optionCounts: Record<string, number>;
    customActions: string[];
  }>;
  pressureBreakdown: Array<{
    level: string;
    label: string;
    responseCount: number;
    meanRtMs: number;
    meanRevisions: number;
    conflictRate: number;
  }>;
  domainBreakdown: Array<{
    domain: string;
    label: string;
    responseCount: number;
    meanRtMs: number;
    meanRevisions: number;
  }>;
  demographicsSummary: {
    ageBracket: Record<string, number>;
    maritalStatus: Record<string, number>;
    educationLevel: Record<string, number>;
    employmentStatus: Record<string, number>;
  };
  demographicPsychometrics: Array<{
    key: string;
    label: string;
    groups: Array<{
      value: string;
      label: string;
      count: number;
      meanProblemFocused: number;
      meanResilience: number;
    }>;
  }>;
  recentSessions: Array<{
    id: string;
    anonymousCode: string;
    gender: string;
    language: string;
    status: string;
    consentedAt: string;
    completedAt: string | null;
    answeredCount: number;
    totalScenarios: number;
    meanRtMs: number;
    totalRevisions: number;
    problemFocusedScore: number | null;
    emotionFocusedScore: number | null;
    resilienceScore: number | null;
    emotionalRegulationScore: number | null;
    analyticalScore: number | null;
    intuitiveScore: number | null;
  }>;
}

export function AdminDashboard() {
  const [password, setPassword] = useState("");
  const [authPassword, setAuthPassword] = useState<string | null>(null);
  const [stats, setStats] = useState<AdminStatsPayload | null>(null);
  const [instrument, setInstrument] = useState<{
    scenarios: ScenarioVignette[];
    feelings: FeelingItem[];
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async (pwd: string, silent = false) => {
    setLoading(true);
    if (!silent) setError(null);
    try {
      const [res, instRes] = await Promise.all([
        fetch("/api/admin/stats", { headers: { "x-admin-password": pwd } }),
        fetch("/api/admin/instrument", { headers: { "x-admin-password": pwd } }),
      ]);
      if (res.status === 401) {
        sessionStorage.removeItem(ADMIN_SESSION_KEY);
        throw new Error("كلمة المرور غير صحيحة.");
      }
      if (!res.ok) {
        throw new Error("تعذّر تحميل إحصائيات الدراسة.");
      }
      const data = (await res.json()) as AdminStatsPayload;
      if (instRes.ok) {
        const instData = await instRes.json();
        setInstrument(instData);
      }
      sessionStorage.setItem(ADMIN_SESSION_KEY, pwd);
      setAuthPassword(pwd);
      setStats(data);
    } catch (err) {
      if (!silent) {
        setError(err instanceof Error ? err.message : "خطأ غير متوقع.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const saved = sessionStorage.getItem(ADMIN_SESSION_KEY);
    if (!saved) return;

    let cancelled = false;
    Promise.all([
      fetch("/api/admin/stats", { headers: { "x-admin-password": saved } }),
      fetch("/api/admin/instrument", { headers: { "x-admin-password": saved } }),
    ])
      .then(async ([res, instRes]) => {
        if (!res.ok) {
          sessionStorage.removeItem(ADMIN_SESSION_KEY);
          return;
        }
        const data = (await res.json()) as AdminStatsPayload;
        const instData = instRes.ok ? await instRes.json() : null;
        if (!cancelled) {
          setAuthPassword(saved);
          setStats(data);
          if (instData) setInstrument(instData);
        }
      })
      .catch(() => {
        // Ignore silent session restore failure
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetchStats(password);
  };

  const handleLogout = () => {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    setAuthPassword(null);
    setStats(null);
    setPassword("");
  };

  const handleExport = async (format: "csv" | "json" | "spss") => {
    if (!authPassword) return;
    const res = await fetch(`/api/admin/export?format=${format}`, {
      headers: { "x-admin-password": authPassword },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const ext = format === "spss" ? "sps" : format;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `coping-study-export.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  if (!authPassword || !stats) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md shadow-md">
          <CardHeader className="space-y-2 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-teal-700 border border-teal-200">
              <Lock className="h-5 w-5" />
            </div>
            <CardTitle>لوحة تحكم الباحثة</CardTitle>
            <CardDescription>
              أدخلي كلمة مرور الإدارة للوصول إلى الرسوم البيانية، التليمتري السلوكي،
              وتصدير بيانات SPSS / Pandas.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="admin-password">كلمة المرور</Label>
                <Input
                  id="admin-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
              {error && <Alert variant="destructive">{error}</Alert>}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "جاري التحقق..." : "تسجيل الدخول"}
              </Button>
              <div className="text-center pt-1">
                <Link href="/" className="text-xs text-stone-500 hover:text-teal-800">
                  العودة إلى صفحة الدراسة
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  const radarDimensions = [
    { key: "problemFocused", label: "حل المشكلة", value: stats.constructAverages.problemFocused },
    { key: "resilience", label: "المرونة النفسية", value: stats.constructAverages.resilience },
    {
      key: "emotionalRegulation",
      label: "تنظيم الانفعال",
      value: stats.constructAverages.emotionalRegulation,
    },
    { key: "analytical", label: "القرار التحليلي", value: stats.constructAverages.analytical },
    { key: "emotionFocused", label: "التكيّف الوجداني", value: stats.constructAverages.emotionFocused },
    { key: "intuitive", label: "القرار الحدسي", value: stats.constructAverages.intuitive },
  ];

  return (
    <div className="min-h-screen bg-[#f7f6f2] pb-16">
      <header className="border-b border-stone-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div>
            <h1 className="text-xl font-bold text-stone-900">
              لوحة التحليلات القياسية والتليمتري السلوكي
            </h1>
            <p className="text-xs text-stone-500 mt-0.5">
              مؤشرات التكيّف النفسي، زمن الاستجابة، والصراع المعرفي — جاهزة لـ Python Pandas وSPSS
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowRight className="h-4 w-4" />
                <span>واجهة الدراسة</span>
              </Button>
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchStats(authPassword)}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              <span>تحديث</span>
            </Button>
            <Button size="sm" onClick={() => handleExport("csv")}>
              <Download className="h-4 w-4" />
              <span>CSV (Pandas/SPSS)</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={() => handleExport("json")}>
              <FileJson className="h-4 w-4" />
              <span>JSON</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleExport("spss")}>
              <FileCode2 className="h-4 w-4" />
              <span>SPSS (.sps)</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              <span>خروج</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 pt-6">
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between text-stone-500 text-xs font-medium">
                <span>إجمالي المشاركات</span>
                <Users className="h-4 w-4 text-teal-700" />
              </div>
              <p className="mt-2 text-2xl font-bold text-stone-900">
                {stats.summary.totalSessions}
              </p>
              <p className="mt-1 text-xs text-stone-500">
                جلسات قيد التقدّم: {stats.summary.inProgressSessions}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between text-stone-500 text-xs font-medium">
                <span>معدل الإتمام</span>
                <CheckCircle2 className="h-4 w-4 text-teal-700" />
              </div>
              <p className="mt-2 text-2xl font-bold text-stone-900">
                {stats.summary.completionRate}%
              </p>
              <p className="mt-1 text-xs text-stone-500">
                جلسات مكتملة: {stats.summary.completedSessions}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between text-stone-500 text-xs font-medium">
                <span>متوسط زمن الاستجابة (RT)</span>
                <Timer className="h-4 w-4 text-teal-700" />
              </div>
              <p className="mt-2 text-2xl font-bold text-stone-900">
                {(stats.summary.meanReactionTimeMs / 1000).toFixed(2)} ث
              </p>
              <p className="mt-1 text-xs text-stone-500">
                SD: {(stats.summary.sdReactionTimeMs / 1000).toFixed(2)} ث | الوسيط:{" "}
                {(stats.summary.medianReactionTimeMs / 1000).toFixed(2)} ث
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between text-stone-500 text-xs font-medium">
                <span>متوسط تعديلات الخيار</span>
                <GitCompareArrows className="h-4 w-4 text-teal-700" />
              </div>
              <p className="mt-2 text-2xl font-bold text-stone-900">
                {stats.summary.meanRevisionsPerScenario}
              </p>
              <p className="mt-1 text-xs text-stone-500">
                معدل الصراع المعرفي: {stats.summary.conflictRate}%
              </p>
            </CardContent>
          </Card>
        </section>

        <Tabs defaultValue="overview">
          <TabsList className="w-full sm:w-auto">
            <TabsTrigger value="overview">
              <BarChart3 className="h-4 w-4" />
              <span>الأبعاد النفسية والرسوم</span>
            </TabsTrigger>
            <TabsTrigger value="telemetry">
              <Activity className="h-4 w-4" />
              <span>التليمتري والمواقف</span>
            </TabsTrigger>
            <TabsTrigger value="demographics">
              <UserCheck className="h-4 w-4" />
              <span>الديموغرافيا والمجموعات</span>
            </TabsTrigger>
            <TabsTrigger value="sessions">
              <Database className="h-4 w-4" />
              <span>الجلسات والتصدير</span>
            </TabsTrigger>
            <TabsTrigger value="instrument">
              <SlidersHorizontal className="h-4 w-4" />
              <span>إدارة الأداة (المواقف والأفعال والمشاعر)</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    مخطط الرادار للأبعاد النفسية الستة (متوسط العينة)
                  </CardTitle>
                  <CardDescription>
                    توزيع الدرجات المعيارية (0–100) عبر الجلسات المكتملة
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <PsychometricRadarChart dimensions={radarDimensions} size={310} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    توازن استراتيجيات التكيّف وأنماط اتخاذ القرار
                  </CardTitle>
                  <CardDescription>
                    مقارنة ثنائية بين التكيّف الموجّه لحل المشكلة والوجداني، والقرار التحليلي مقابل الحدسي
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <DualBalanceChart
                    leftLabel="التكيّف المرتكز على حل المشكلة"
                    leftValue={stats.constructAverages.problemFocused}
                    rightLabel="التكيّف المرتكز على الانفعال"
                    rightValue={stats.constructAverages.emotionFocused}
                  />
                  <DualBalanceChart
                    leftLabel="اتخاذ القرار التحليلي"
                    leftValue={stats.constructAverages.analytical}
                    rightLabel="اتخاذ القرار الحدسي"
                    rightValue={stats.constructAverages.intuitive}
                    leftColor="bg-emerald-600"
                    rightColor="bg-indigo-500"
                  />
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 text-center">
                      <p className="text-xs text-stone-500">المرونة النفسية (M ± SD)</p>
                      <p className="mt-1 text-lg font-bold text-teal-800 font-mono">
                        {stats.constructAverages.resilience.toFixed(1)} ± {stats.constructSD.resilience.toFixed(1)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 text-center">
                      <p className="text-xs text-stone-500">تنظيم الانفعالات (M ± SD)</p>
                      <p className="mt-1 text-lg font-bold text-teal-800 font-mono">
                        {stats.constructAverages.emotionalRegulation.toFixed(1)} ± {stats.constructSD.emotionalRegulation.toFixed(1)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    توزيع المشاعر المصاحبة للمواقف
                  </CardTitle>
                  <CardDescription>
                    متوسط شدة الشعور (1–5): {stats.summary.meanFeelingIntensity} | تكرار المشاعر المسجّلة في العينة
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <HorizontalMetricChart
                    barColor="bg-rose-600"
                    items={stats.feelingsBreakdown.map((f) => ({
                      key: f.code,
                      label: f.label,
                      value: f.count,
                    }))}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    أثر مستوى الضغط النفسي على زمن الاستجابة (RT)
                  </CardTitle>
                  <CardDescription>
                    مقارنة متوسط زمن التريّث وتعديل الإجابة حسب شدة الضغط في الموقف
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <HorizontalMetricChart
                    unit=" ms"
                    barColor="bg-amber-600"
                    items={stats.pressureBreakdown.map((p) => ({
                      key: p.level,
                      label: p.label,
                      sublabel: `(${p.responseCount} استجابة)`,
                      value: p.meanRtMs,
                      secondaryText: `تعديل: ${p.meanRevisions} | صراع: ${p.conflictRate}%`,
                    }))}
                  />
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  زمن الاستجابة حسب المجال الحياتي للموقف
                </CardTitle>
                <CardDescription>
                  مقارنة المجال المهني والأسري والعاطفي والاجتماعي
                </CardDescription>
              </CardHeader>
              <CardContent>
                <HorizontalMetricChart
                  unit=" ms"
                  barColor="bg-teal-600"
                  items={stats.domainBreakdown.map((d) => ({
                    key: d.domain,
                    label: d.label,
                    sublabel: `(${d.responseCount} استجابة)`,
                    value: d.meanRtMs,
                    secondaryText: `متوسط التعديلات: ${d.meanRevisions}`,
                  }))}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="telemetry" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  مخطط زمن الاستجابة عبر المواقف الثمانية
                </CardTitle>
                <CardDescription>
                  تتبّع التردد المعرفي وزمن القراءة والاختيار لكل سيناريو
                </CardDescription>
              </CardHeader>
              <CardContent>
                <HorizontalMetricChart
                  unit=" ms"
                  barColor="bg-teal-700"
                  items={stats.scenarioBreakdown.map((s) => ({
                    key: s.scenarioId,
                    label: `${s.order}. ${s.title}`,
                    sublabel: `${s.domainLabel} • ${s.pressureLabel}`,
                    value: s.meanRtMs,
                    secondaryText: `تعديلات: ${s.meanRevisions}`,
                  }))}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">جدول التليمتري التفصيلي للمواقف</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>#</TableHead>
                      <TableHead>الموقف</TableHead>
                      <TableHead>المجال</TableHead>
                      <TableHead>الضغط</TableHead>
                      <TableHead>العدد</TableHead>
                      <TableHead>متوسط RT</TableHead>
                      <TableHead>التعديلات</TableHead>
                      <TableHead>شدة الشعور</TableHead>
                      <TableHead>توزيع الأفعال (A..F / أخرى)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stats.scenarioBreakdown.map((scn) => (
                      <TableRow key={scn.scenarioId}>
                        <TableCell className="font-semibold">{scn.order}</TableCell>
                        <TableCell className="font-medium text-stone-900">{scn.title}</TableCell>
                        <TableCell>
                          <Badge variant="default">{scn.domainLabel}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{scn.pressureLabel}</Badge>
                        </TableCell>
                        <TableCell>{scn.responseCount}</TableCell>
                        <TableCell className="font-mono">{scn.meanRtMs} ms</TableCell>
                        <TableCell className="font-mono">{scn.meanRevisions}</TableCell>
                        <TableCell className="font-mono">{scn.meanIntensity}/5</TableCell>
                        <TableCell className="font-mono text-xs">
                          {scn.optionCounts.A || 0}/{scn.optionCounts.B || 0}/{scn.optionCounts.C || 0}/
                          {scn.optionCounts.D || 0}/{scn.optionCounts.E || 0}/{scn.optionCounts.F || 0} (أخرى:{" "}
                          {scn.optionCounts.OTHER || 0})
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="demographics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">مقارنة النساء والرجال واللغة المستخدمة</CardTitle>
                <CardDescription>
                  العربية: {stats.languageBreakdown.ar} جلسة | الإنجليزية: {stats.languageBreakdown.en} جلسة
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>الفئة</TableHead>
                      <TableHead>المكتملة</TableHead>
                      <TableHead>حل المشكلة</TableHead>
                      <TableHead>التكيّف الوجداني</TableHead>
                      <TableHead>المرونة</TableHead>
                      <TableHead>متوسط RT</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stats.genderBreakdown.map((g) => (
                      <TableRow key={g.gender}>
                        <TableCell className="font-medium">{g.label}</TableCell>
                        <TableCell className="font-mono">{g.count}</TableCell>
                        <TableCell className="font-mono">
                          {g.count > 0 ? `${g.meanProblemFocused.toFixed(1)}%` : "—"}
                        </TableCell>
                        <TableCell className="font-mono">
                          {g.count > 0 ? `${g.meanEmotionFocused.toFixed(1)}%` : "—"}
                        </TableCell>
                        <TableCell className="font-mono">
                          {g.count > 0 ? `${g.meanResilience.toFixed(1)}%` : "—"}
                        </TableCell>
                        <TableCell className="font-mono">
                          {g.count > 0 ? `${g.meanRtMs} ms` : "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <div className="grid gap-6 md:grid-cols-2">
              {stats.demographicPsychometrics.map((field) => (
                <Card key={field.key}>
                  <CardHeader>
                    <CardTitle className="text-base">{field.label}</CardTitle>
                    <CardDescription>
                      التكرار ومتوسط حل المشكلة والمرونة النفسية لكل فئة
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>الفئة</TableHead>
                          <TableHead>العدد</TableHead>
                          <TableHead>حل المشكلة</TableHead>
                          <TableHead>المرونة</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {field.groups.map((g) => (
                          <TableRow key={g.value}>
                            <TableCell className="font-medium">{g.label}</TableCell>
                            <TableCell className="font-mono">{g.count}</TableCell>
                            <TableCell className="font-mono">
                              {g.count > 0 ? `${g.meanProblemFocused.toFixed(1)}%` : "—"}
                            </TableCell>
                            <TableCell className="font-mono">
                              {g.count > 0 ? `${g.meanResilience.toFixed(1)}%` : "—"}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">ملخص التوزيع الديموغرافي</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {DEMOGRAPHIC_FIELDS.map((field) => {
                  const counts = stats.demographicsSummary[field.key] || {};
                  return (
                    <div
                      key={field.key}
                      className="rounded-xl border border-stone-200/80 bg-stone-50/70 p-3.5 space-y-2"
                    >
                      <p className="text-xs font-semibold text-stone-800">{field.label}</p>
                      <div className="space-y-1">
                        {field.options.map((opt) => (
                          <div
                            key={opt.value}
                            className="flex items-center justify-between text-xs text-stone-600"
                          >
                            <span>{opt.label}</span>
                            <span className="font-semibold text-stone-900">
                              {counts[opt.value] || 0}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sessions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">تصدير البيانات للتحليل الإحصائي</CardTitle>
                <CardDescription>
                  ملف CSV بتنسيق العرض العريض (Wide Format) جاهز لـ Python Pandas وSPSS مع ملف أوامر .sps
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => handleExport("csv")}>
                    <Download className="h-4 w-4" />
                    <span>تنزيل CSV (UTF-8 BOM)</span>
                  </Button>
                  <Button variant="secondary" onClick={() => handleExport("json")}>
                    <FileJson className="h-4 w-4" />
                    <span>تنزيل JSON</span>
                  </Button>
                  <Button variant="outline" onClick={() => handleExport("spss")}>
                    <FileCode2 className="h-4 w-4" />
                    <span>تنزيل كود SPSS (.sps)</span>
                  </Button>
                </div>
                <pre
                  dir="ltr"
                  className="overflow-x-auto rounded-xl bg-stone-900 p-4 text-xs text-stone-100 leading-relaxed"
                >
{`import pandas as pd
df = pd.read_csv("coping-study-export.csv")
print(df[["problem_focused_score", "emotion_focused_score", "resilience_score", "mean_reaction_time_ms"]].describe())`}
                </pre>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">أحدث الجلسات البحثية (مجهولة الهوية)</CardTitle>
              </CardHeader>
              <CardContent>
                {stats.recentSessions.length === 0 ? (
                  <p className="py-6 text-center text-sm text-stone-500">
                    لا توجد جلسات مسجّلة حتى الآن.
                  </p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>الرمز</TableHead>
                        <TableHead>الفئة</TableHead>
                        <TableHead>اللغة</TableHead>
                        <TableHead>الحالة</TableHead>
                        <TableHead>المواقف</TableHead>
                        <TableHead>متوسط RT</TableHead>
                        <TableHead>التعديلات</TableHead>
                        <TableHead>حل المشكلة</TableHead>
                        <TableHead>المرونة</TableHead>
                        <TableHead>تنظيم الانفعال</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {stats.recentSessions.map((s) => (
                        <TableRow key={s.id}>
                          <TableCell className="font-mono text-stone-800">
                            {s.anonymousCode}
                          </TableCell>
                          <TableCell>{s.gender === "male" ? "رجل" : "امرأة"}</TableCell>
                          <TableCell className="font-mono uppercase">{s.language}</TableCell>
                          <TableCell>
                            <Badge variant={s.status === "COMPLETED" ? "default" : "secondary"}>
                              {s.status === "COMPLETED" ? "مكتملة" : "جارية"}
                            </Badge>
                          </TableCell>
                          <TableCell>{s.answeredCount}/{s.totalScenarios}</TableCell>
                          <TableCell className="font-mono">{s.meanRtMs} ms</TableCell>
                          <TableCell className="font-mono">{s.totalRevisions}</TableCell>
                          <TableCell>
                            {s.problemFocusedScore !== null ? `${s.problemFocusedScore}%` : "—"}
                          </TableCell>
                          <TableCell>
                            {s.resilienceScore !== null ? `${s.resilienceScore}%` : "—"}
                          </TableCell>
                          <TableCell>
                            {s.emotionalRegulationScore !== null
                              ? `${s.emotionalRegulationScore}%`
                              : "—"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="instrument" className="space-y-6">
            {instrument && (
              <InstrumentEditor
                authPassword={authPassword}
                scenarios={instrument.scenarios}
                feelings={instrument.feelings}
                limitOnePerDevice={stats.summary.limitOnePerDevice}
                onRefresh={() => fetchStats(authPassword)}
              />
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
