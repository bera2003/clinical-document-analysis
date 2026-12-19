"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PageLoader from "@/components/PageLoader";

import {
  BarChart3,
  FileText,
  Brain,
  CheckCircle2,
  Activity,
  Sparkles,
  RefreshCw,
  PieChart,
  Layers,
  ArrowUpRight,
  Target,
  TrendingUp,
  AlertCircle,
  Database,
  type LucideIcon,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";

/* ---------- TYPES ---------- */

interface DashboardStats {
  documentsProcessed: number;
  entitiesExtracted: number;
  accuracy: number;
  activeIntegrations?: number;
}

interface Entity {
  text: string;
  label: string;
}

interface EntityDocument {
  document_id: number | string;
  filename: string;
  entities: string | Entity[] | null;
}

type ChartMode = "count" | "percentage";

/* ---------- CHART COLORS ---------- */

const chartColors = [
  "#14b8a6",
  "#3b82f6",
  "#8b5cf6",
  "#f59e0b",
  "#f43f5e",
  "#06b6d4",
  "#22c55e",
  "#6366f1",
  "#f97316",
  "#64748b",
];

const categoryColors: Record<string, string> = {
  PERSON: "#3b82f6",
  DATE: "#8b5cf6",
  MEDICATION: "#14b8a6",
  MEDICATIONS: "#14b8a6",
  PRODUCT: "#06b6d4",
  SYMPTOM: "#f43f5e",
  SYMPTOMS: "#f43f5e",
  CARDINAL: "#f59e0b",
  NUMBER: "#f59e0b",
  DISEASE: "#f97316",
  ORG: "#6366f1",
};

function getColor(label: string, index: number) {
  return (
    categoryColors[label.toUpperCase()] ||
    chartColors[index % chartColors.length]
  );
}

/* ---------- ENTITY PARSER ---------- */

function parseEntities(
  raw: string | Entity[] | null | undefined
): Entity[] {
  if (!raw) return [];

  let parsed: unknown = raw;

  if (typeof raw === "string") {
    try {
      parsed = JSON.parse(raw);
    } catch {
      try {
        parsed = JSON.parse(
          raw.replace(/'/g, '"').replace(/None/g, "null")
        );
      } catch {
        return [];
      }
    }
  }

  if (!Array.isArray(parsed)) return [];

  return parsed.filter(
    (entity): entity is Entity =>
      entity !== null &&
      typeof entity === "object" &&
      typeof entity.text === "string" &&
      typeof entity.label === "string"
  );
}

/* ---------- MAIN COMPONENT ---------- */

export default function AnalyticsPage() {
  const { user, token, loading: authLoading } = useAuth();
  const router = useRouter();

  const [stats, setStats] =
    useState<DashboardStats | null>(null);

  const [documents, setDocuments] =
    useState<EntityDocument[]>([]);

  const [loading, setLoading] = useState(true);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState("");

  const [chartMode, setChartMode] =
    useState<ChartMode>("count");

  const [selectedCategory, setSelectedCategory] =
    useState<string | null>(null);

  const [hoveredCategory, setHoveredCategory] =
    useState<string | null>(null);

  const [lastUpdated, setLastUpdated] =
    useState<Date | null>(null);

  /* ---------- AUTHENTICATION ---------- */

  useEffect(() => {
    if (!authLoading && (!user || !token)) {
      router.push("/login");
    }
  }, [user, token, authLoading, router]);

  /* ---------- EXISTING API ENDPOINTS ---------- */

  const fetchAnalytics = useCallback(async () => {
    if (!user || !token) return;

    setLoading(true);
    setError("");

    try {
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [entitiesResponse, statsResponse] =
        await Promise.allSettled([
          fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/entities`,
            { headers }
          ).then(async (res) => {
            if (!res.ok) {
              throw new Error("Entity request failed");
            }
            return res.json();
          }),

          fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/dashboard/stats`,
            { headers }
          ).then(async (res) => {
            if (!res.ok) {
              throw new Error("Statistics request failed");
            }
            return res.json();
          }),
        ]);

      const errors: string[] = [];

      if (entitiesResponse.status === "fulfilled") {
        const data = entitiesResponse.value;

        if (Array.isArray(data)) {
          setDocuments(data);
        } else if (Array.isArray(data?.entities)) {
          setDocuments(data.entities);
        } else {
          setDocuments([]);
          errors.push("Unexpected entity data received.");
        }
      } else {
        setDocuments([]);
        errors.push("Unable to load entity analytics.");
      }

      if (statsResponse.status === "fulfilled") {
        setStats(statsResponse.value);
      } else {
        setStats(null);
        errors.push("Unable to load dashboard statistics.");
      }

      if (errors.length > 0) {
        setError(errors.join(" "));
      } else {
        setLastUpdated(new Date());
      }

      setSelectedCategory(null);
      setHoveredCategory(null);
    } catch {
      setError("Unable to load analytics. Please try again.");
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  }, [user, token]);

  useEffect(() => {
    if (!authLoading && user && token) {
      fetchAnalytics();
    }
  }, [user, token, authLoading, fetchAnalytics]);

  /* ---------- ANALYTICS CALCULATIONS ---------- */

  const entityCounts = useMemo(() => {
    const counts: Record<string, number> =
      Object.create(null);

    documents.forEach((doc) => {
      const entities = parseEntities(doc.entities);

      entities.forEach((entity) => {
        counts[entity.label] =
          (counts[entity.label] || 0) + 1;
      });
    });

    return Object.entries(counts).sort(
      (a, b) => b[1] - a[1]
    );
  }, [documents]);

  const totalEntities = entityCounts.reduce(
    (total, [, count]) => total + count,
    0
  );

  const totalCategories = entityCounts.length;

  const maxEntityCount = Math.max(
    ...entityCounts.map(([, count]) => count),
    1
  );

  const topCategory = entityCounts[0];

  const averageEntities =
    documents.length > 0
      ? (totalEntities / documents.length).toFixed(1)
      : "—";

  const hasAccuracy =
    typeof stats?.accuracy === "number" &&
    Number.isFinite(stats.accuracy);

  const accuracy = hasAccuracy
    ? Math.min(100, Math.max(0, stats!.accuracy))
    : 0;

  const activeCategory =
    hoveredCategory || selectedCategory;

  const activeCategoryData = entityCounts.find(
    ([label]) => label === activeCategory
  );

  /* ---------- DONUT CHART DATA ---------- */

  const donutSegments = useMemo(() => {
    let offset = 0;

    return entityCounts.map(([label, count], index) => {
      const percentage =
        totalEntities > 0
          ? (count / totalEntities) * 100
          : 0;

      const segment = {
        label,
        count,
        percentage,
        offset,
        color: getColor(label, index),
      };

      offset += percentage;

      return segment;
    });
  }, [entityCounts, totalEntities]);

  const toggleCategory = (label: string) => {
    setSelectedCategory((previous) =>
      previous === label ? null : label
    );
  };

  /* ---------- INITIAL LOADING ANIMATION ---------- */

  if (!authLoading && (!user || !token)) {
    return null;
  }

  if (authLoading || initialLoading) {
    return (
      <PageLoader
        message="Preparing your clinical analytics..."
      />
    );
  }

  const isLoading = loading || authLoading;

  /* ---------- MAIN UI ---------- */

  return (
    <main className="min-h-screen bg-slate-50/80 dark:bg-slate-950 p-4 md:p-8 transition-colors duration-300">
      <div className="max-w-[1600px] mx-auto space-y-7">

        {/* PAGE HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-teal-600 dark:text-teal-400">
              Clinical NLP / Analytics
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Analytics Dashboard
            </h1>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Monitor clinical processing performance and entity insights.
            </p>
          </div>

          <Button
            variant="outline"
            onClick={fetchAnalytics}
            disabled={isLoading || !token}
            className="rounded-xl border-slate-200 dark:border-slate-700"
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${
                isLoading ? "motion-safe:animate-spin" : ""
              }`}
            />

            {isLoading
              ? "Refreshing Analytics..."
              : "Refresh Analytics"}
          </Button>
        </div>

        {/* PREMIUM HERO BANNER */}

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-700 p-7 md:p-10 text-white shadow-lg">

          <div className="absolute -right-16 -top-24 h-80 w-80 rounded-full border border-white/10" />

          <div className="absolute right-16 -bottom-40 h-96 w-96 rounded-full border border-white/10" />

          <div className="absolute right-20 top-10 hidden lg:flex h-36 w-36 items-center justify-center rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md rotate-12">
            <BarChart3 className="h-20 w-20 text-teal-200/60" />
          </div>

          <div className="relative z-10">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-medium">
              <Sparkles className="h-4 w-4 text-teal-300" />
              Clinical Data Intelligence
            </div>

            <h2 className="text-2xl md:text-4xl font-bold tracking-tight">
              Healthcare Analytics & Insights
            </h2>

            <p className="mt-3 max-w-xl text-sm md:text-base leading-relaxed text-teal-100/80">
              Explore clinical document processing, extracted
              information and NLP performance through
              interactive data visualizations.
            </p>

            {lastUpdated && (
              <div className="mt-6 flex items-center gap-2 text-xs text-teal-200">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />

                Last updated:{" "}
                {lastUpdated.toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            )}
          </div>
        </section>

        {/* ERROR MESSAGE */}

        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/50 p-4"
          >
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 shrink-0 text-red-500" />

              <p className="text-sm text-red-700 dark:text-red-300">
                {error}
              </p>
            </div>

            <Button
              size="sm"
              variant="outline"
              onClick={fetchAnalytics}
              disabled={isLoading}
            >
              Try Again
            </Button>
          </div>
        )}

        {/* KPI STATISTICS */}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            title="Documents Processed"
            value={
              isLoading
                ? "—"
                : stats?.documentsProcessed ?? "—"
            }
            description="Clinical documents analyzed"
            icon={FileText}
            color="blue"
          />

          <StatCard
            title="Entities Extracted"
            value={
              isLoading
                ? "—"
                : stats?.entitiesExtracted ?? "—"
            }
            description="Extracted clinical information"
            icon={Brain}
            color="teal"
          />

          <StatCard
            title="Extraction Accuracy"
            value={
              isLoading || !hasAccuracy
                ? "—"
                : `${stats?.accuracy}%`
            }
            description="Reported NLP performance"
            icon={Target}
            color="purple"
          />

          <StatCard
            title="Entity Categories"
            value={isLoading ? "—" : totalCategories}
            description="Identified entity types"
            icon={Layers}
            color="orange"
          />
        </div>

        {/* REFRESH LOADING SKELETON */}

        {isLoading ? (
          <div
            role="status"
            aria-live="polite"
            aria-busy="true"
            className="space-y-5"
          >
            <div className="flex items-center justify-center gap-3 rounded-xl border border-teal-100 dark:border-teal-900 bg-teal-50 dark:bg-teal-950 p-4">
              <RefreshCw className="h-5 w-5 motion-safe:animate-spin text-teal-600 dark:text-teal-400" />

              <p className="text-sm font-medium text-teal-700 dark:text-teal-300">
                Refreshing your clinical analytics...
              </p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
              {[1, 2].map((item) => (
                <div
                  key={item}
                  aria-hidden="true"
                  className="motion-safe:animate-pulse rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
                >
                  <div className="h-5 w-48 rounded bg-slate-200 dark:bg-slate-800" />

                  <div className="mt-8 mx-auto h-48 w-48 rounded-full border-[30px] border-slate-100 dark:border-slate-800" />

                  <div className="mt-8 space-y-4">
                    {[1, 2, 3].map((bar) => (
                      <div
                        key={bar}
                        className="h-3 rounded-full bg-slate-100 dark:bg-slate-800"
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* MAIN CHARTS */}

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

              {/* DONUT CHART */}

              <Card className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <CardHeader>
                  <SectionHeading
                    icon={PieChart}
                    title="Entity Distribution"
                    description="Proportion of extracted entity categories"
                  />
                </CardHeader>

                <CardContent>
                  {totalEntities === 0 ? (
                    <EmptyChart />
                  ) : (
                    <div className="space-y-7">

                      {/* DONUT */}

                      <div className="relative mx-auto w-full max-w-[260px] aspect-square">
                        <svg
                          viewBox="0 0 120 120"
                          className="h-full w-full -rotate-90"
                          role="img"
                          aria-label="Entity category distribution"
                        >
                          <circle
                            cx="60"
                            cy="60"
                            r="45"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="14"
                            className="text-slate-100 dark:text-slate-800"
                          />

                          {donutSegments.map((segment) => (
                            <circle
                              key={segment.label}
                              cx="60"
                              cy="60"
                              r="45"
                              fill="none"
                              stroke={segment.color}
                              strokeWidth={
                                activeCategory === segment.label
                                  ? 18
                                  : 14
                              }
                              pathLength="100"
                              strokeDasharray={`${segment.percentage} ${
                                100 - segment.percentage
                              }`}
                              strokeDashoffset={-segment.offset}
                              opacity={
                                activeCategory &&
                                activeCategory !== segment.label
                                  ? 0.25
                                  : 1
                              }
                              onMouseEnter={() =>
                                setHoveredCategory(segment.label)
                              }
                              onMouseLeave={() =>
                                setHoveredCategory(null)
                              }
                              onClick={() =>
                                toggleCategory(segment.label)
                              }
                              className="cursor-pointer transition-all duration-300"
                            >
                              <title>
                                {segment.label}: {segment.count} entities
                              </title>
                            </circle>
                          ))}
                        </svg>

                        {/* DONUT CENTER */}

                        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                          <p className="max-w-[120px] truncate text-xs text-slate-500 dark:text-slate-400">
                            {activeCategoryData
                              ? activeCategoryData[0]
                              : "Total Entities"}
                          </p>

                          <p className="mt-1 text-4xl font-bold text-slate-900 dark:text-white">
                            {activeCategoryData
                              ? activeCategoryData[1]
                              : totalEntities}
                          </p>

                          <p className="mt-1 text-xs font-medium text-teal-600 dark:text-teal-400">
                            {activeCategoryData
                              ? `${(
                                  (activeCategoryData[1] /
                                    totalEntities) *
                                  100
                                ).toFixed(1)}% of total`
                              : `${totalCategories} categories`}
                          </p>
                        </div>
                      </div>

                      {/* INTERACTIVE LEGEND */}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {donutSegments.map((segment) => (
                          <button
                            key={segment.label}
                            type="button"
                            aria-pressed={
                              selectedCategory === segment.label
                            }
                            onClick={() =>
                              toggleCategory(segment.label)
                            }
                            onMouseEnter={() =>
                              setHoveredCategory(segment.label)
                            }
                            onMouseLeave={() =>
                              setHoveredCategory(null)
                            }
                            className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-3 text-left transition-all ${
                              selectedCategory === segment.label
                                ? "border-teal-500 bg-teal-50 dark:bg-teal-950"
                                : "border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <span
                                className="h-3 w-3 shrink-0 rounded-full"
                                style={{
                                  backgroundColor: segment.color,
                                }}
                              />

                              <span className="truncate text-xs font-medium text-slate-700 dark:text-slate-300">
                                {segment.label}
                              </span>
                            </div>

                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                              {segment.percentage.toFixed(1)}%
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* INTERACTIVE BAR CHART */}

              <Card className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <SectionHeading
                      icon={BarChart3}
                      title="Entity Breakdown"
                      description="Compare extracted entity categories"
                    />

                    <div className="flex gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
                      {(["count", "percentage"] as ChartMode[]).map(
                        (mode) => (
                          <button
                            key={mode}
                            type="button"
                            aria-pressed={chartMode === mode}
                            onClick={() => setChartMode(mode)}
                            className={`rounded-md px-3 py-2 text-xs font-medium transition-all ${
                              chartMode === mode
                                ? "bg-white dark:bg-slate-700 text-teal-600 dark:text-teal-400 shadow-sm"
                                : "text-slate-500 dark:text-slate-400"
                            }`}
                          >
                            {mode === "count" ? "Count" : "Percent"}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-6">
                  {totalEntities === 0 ? (
                    <EmptyChart />
                  ) : (
                    <>
                      {entityCounts.map(([label, count], index) => {
                        const percentage =
                          (count / totalEntities) * 100;

                        const width =
                          chartMode === "count"
                            ? (count / maxEntityCount) * 100
                            : percentage;

                        return (
                          <button
                            key={label}
                            type="button"
                            aria-pressed={selectedCategory === label}
                            onClick={() => toggleCategory(label)}
                            onMouseEnter={() =>
                              setHoveredCategory(label)
                            }
                            onMouseLeave={() =>
                              setHoveredCategory(null)
                            }
                            className="group block w-full rounded-lg text-left"
                          >
                            <div className="mb-2 flex items-center justify-between gap-3">
                              <div className="flex items-center gap-2">
                                <span
                                  className="h-2.5 w-2.5 rounded-full"
                                  style={{
                                    backgroundColor: getColor(
                                      label,
                                      index
                                    ),
                                  }}
                                />

                                <span className="text-sm font-medium text-slate-700 dark:text-slate-300 group-hover:text-teal-600 dark:group-hover:text-teal-400">
                                  {label}
                                </span>
                              </div>

                              <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                                {chartMode === "count"
                                  ? count
                                  : `${percentage.toFixed(1)}%`}
                              </span>
                            </div>

                            <div className="h-3.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                              <div
                                className="h-full rounded-full transition-all duration-700"
                                style={{
                                  width: `${width}%`,
                                  backgroundColor: getColor(
                                    label,
                                    index
                                  ),
                                  opacity:
                                    activeCategory &&
                                    activeCategory !== label
                                      ? 0.25
                                      : 1,
                                }}
                              />
                            </div>
                          </button>
                        );
                      })}

                      {selectedCategory && (
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-teal-50 dark:bg-teal-950 p-4">
                          <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
                            Selected: {selectedCategory}
                          </p>

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCategory(null);
                              setHoveredCategory(null);
                            }}
                            className="text-xs font-medium text-teal-600 dark:text-teal-400 hover:underline"
                          >
                            Clear Selection
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* PERFORMANCE AND INSIGHTS */}

            <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">

              {/* ACCURACY GAUGE */}

              <Card className="xl:col-span-2 rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <CardHeader>
                  <SectionHeading
                    icon={Target}
                    title="Extraction Performance"
                    description="Reported NLP accuracy"
                  />
                </CardHeader>

                <CardContent>
                  <div className="relative mx-auto max-w-[220px] aspect-square">
                    <svg
                      viewBox="0 0 120 120"
                      className="h-full w-full -rotate-90"
                      role="img"
                      aria-label={
                        hasAccuracy
                          ? `Reported accuracy ${stats?.accuracy}%`
                          : "Accuracy not available"
                      }
                    >
                      <circle
                        cx="60"
                        cy="60"
                        r="48"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="10"
                        className="text-slate-100 dark:text-slate-800"
                      />

                      <circle
                        cx="60"
                        cy="60"
                        r="48"
                        fill="none"
                        stroke="#14b8a6"
                        strokeWidth="10"
                        strokeLinecap="round"
                        pathLength="100"
                        strokeDasharray={`${accuracy} 100`}
                        className="transition-all duration-1000"
                      />
                    </svg>

                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <CheckCircle2 className="mb-2 h-7 w-7 text-teal-500" />

                      <p className="text-4xl font-bold text-slate-900 dark:text-white">
                        {hasAccuracy
                          ? `${stats?.accuracy}%`
                          : "—"}
                      </p>

                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Extraction Accuracy
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 rounded-xl bg-slate-50 dark:bg-slate-950 p-4 text-center">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      NLP Performance Metric
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      Accuracy reported by the existing
                      dashboard statistics API.
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* CLINICAL INSIGHTS */}

              <Card className="xl:col-span-3 rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <CardHeader>
                  <SectionHeading
                    icon={Sparkles}
                    title="Clinical Data Insights"
                    description="Summary of your extracted entity data"
                  />
                </CardHeader>

                <CardContent className="space-y-4">
                  <InsightRow
                    icon={TrendingUp}
                    title="Most Frequent Category"
                    value={topCategory?.[0] ?? "—"}
                    description={
                      topCategory
                        ? `${topCategory[1]} extracted entities`
                        : "No entity data available"
                    }
                    color="teal"
                  />

                  <InsightRow
                    icon={Database}
                    title="Source Documents"
                    value={String(documents.length)}
                    description="Documents returned by the entities API"
                    color="blue"
                  />

                  <InsightRow
                    icon={Activity}
                    title="Average Entities per Document"
                    value={averageEntities}
                    description="Average extracted entities across source documents"
                    color="purple"
                  />

                  <InsightRow
                    icon={Layers}
                    title="Entity Diversity"
                    value={String(totalCategories)}
                    description="Distinct entity categories identified"
                    color="orange"
                  />

                  <Link
                    href="/dashboard/entities"
                    className="flex items-center justify-between gap-3 rounded-xl bg-teal-50 dark:bg-teal-950 px-5 py-4 text-sm font-medium text-teal-700 dark:text-teal-400 transition-all hover:bg-teal-100 dark:hover:bg-teal-900"
                  >
                    Explore Extracted Entities

                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </CardContent>
              </Card>
            </div>

            {/* CATEGORY ANALYTICS TABLE */}

            <Card className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
              <CardHeader>
                <SectionHeading
                  icon={Layers}
                  title="Detailed Category Analytics"
                  description="Category-wise entity counts and proportions"
                />
              </CardHeader>

              <CardContent>
                {entityCounts.length === 0 ? (
                  <EmptyChart />
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                    <table className="w-full min-w-[540px] text-sm">
                      <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400">
                        <tr>
                          <th className="px-5 py-4 text-left font-medium">
                            Rank
                          </th>

                          <th className="px-5 py-4 text-left font-medium">
                            Entity Category
                          </th>

                          <th className="px-5 py-4 text-left font-medium">
                            Count
                          </th>

                          <th className="px-5 py-4 text-left font-medium">
                            Distribution
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {entityCounts.map(([label, count], index) => {
                          const percentage =
                            (count / totalEntities) * 100;

                          return (
                            <tr
                              key={label}
                              className={`transition-colors ${
                                selectedCategory === label
                                  ? "bg-teal-50 dark:bg-teal-950/50"
                                  : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                              }`}
                            >
                              <td className="px-5 py-4 text-slate-500 dark:text-slate-400">
                                #{index + 1}
                              </td>

                              <td className="px-5 py-4">
                                <button
                                  type="button"
                                  onClick={() =>
                                    toggleCategory(label)
                                  }
                                  aria-pressed={
                                    selectedCategory === label
                                  }
                                  className="flex items-center gap-3 font-medium text-slate-800 dark:text-slate-200 hover:text-teal-600"
                                >
                                  <span
                                    className="h-3 w-3 rounded-full"
                                    style={{
                                      backgroundColor: getColor(
                                        label,
                                        index
                                      ),
                                    }}
                                  />

                                  {label}
                                </button>
                              </td>

                              <td className="px-5 py-4 font-semibold text-slate-800 dark:text-slate-200">
                                {count}
                              </td>

                              <td className="px-5 py-4">
                                <div className="flex items-center gap-3">
                                  <div className="h-2 w-24 sm:w-32 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                                    <div
                                      className="h-full rounded-full transition-all duration-700"
                                      style={{
                                        width: `${percentage}%`,
                                        backgroundColor: getColor(
                                          label,
                                          index
                                        ),
                                      }}
                                    />
                                  </div>

                                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                    {percentage.toFixed(1)}%
                                  </span>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}

        {/* FOOTER */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 pt-5 text-xs text-slate-500 dark:text-slate-400">
          <p>Clinical NLP — Healthcare Intelligence Platform</p>
          <p>Clinical Analytics Workspace</p>
        </div>
      </div>
    </main>
  );
}

/* ---------- COLOR STYLES ---------- */

const colors: Record<string, string> = {
  blue:
    "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400",

  teal:
    "bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400",

  purple:
    "bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400",

  orange:
    "bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400",
};

/* ---------- STATISTICS CARD ---------- */

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  color: string;
}) {
  return (
    <Card className="group rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <CardContent>
        <div className="flex items-center justify-between">
          <div className={`rounded-xl p-3 ${colors[color]}`}>
            <Icon className="h-6 w-6" />
          </div>

          <Activity className="h-5 w-5 text-slate-300 dark:text-slate-600 transition-colors group-hover:text-teal-500" />
        </div>

        <p className="mt-5 text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
          {value}
        </p>

        <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
          {title}
        </p>

        <p className="mt-1 text-xs text-slate-400">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}

/* ---------- SECTION HEADING ---------- */

function SectionHeading({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="shrink-0 rounded-xl bg-teal-50 dark:bg-teal-950 p-3">
        <Icon className="h-5 w-5 text-teal-600 dark:text-teal-400" />
      </div>

      <div>
        <CardTitle className="text-lg">
          {title}
        </CardTitle>

        <CardDescription className="mt-1">
          {description}
        </CardDescription>
      </div>
    </div>
  );
}

/* ---------- INSIGHT ROW ---------- */

function InsightRow({
  icon: Icon,
  title,
  value,
  description,
  color,
}: {
  icon: LucideIcon;
  title: string;
  value: string;
  description: string;
  color: string;
}) {
  return (
    <div className="group flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-4 transition-all duration-300 hover:border-teal-200 dark:hover:border-teal-800">
      <div className="flex flex-1 items-center gap-3">
        <div className={`shrink-0 rounded-xl p-3 ${colors[color]}`}>
          <Icon className="h-5 w-5" />
        </div>

        <div>
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
            {title}
          </p>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {description}
          </p>
        </div>
      </div>

      <p className="break-all text-lg font-bold text-slate-900 dark:text-white">
        {value}
      </p>
    </div>
  );
}

/* ---------- EMPTY CHART ---------- */

function EmptyChart() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 px-5 py-14 text-center">
      <div className="mb-4 rounded-2xl bg-teal-50 dark:bg-teal-950 p-5">
        <BarChart3 className="h-10 w-10 text-teal-500" />
      </div>

      <h3 className="font-semibold text-slate-900 dark:text-white">
        No analytics data available
      </h3>

      <p className="mt-2 max-w-xs text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        Analytics will appear when clinical entities
        are available from your processed documents.
      </p>
    </div>
  );
}