
"use client";

import {
  useEffect,
  useState,
  useMemo,
  useCallback,
} from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  BarChart3,
  FileText,
  Brain,
  Activity,
  Sparkles,
  RefreshCw,
  PieChart,
  Layers,
  ArrowUpRight,
  TrendingUp,
  AlertCircle,
  Database,
  HeartPulse,
  Pill,
  Stethoscope,
  FlaskConical,
  UploadCloud,
  Loader2,
  ShieldCheck,
  Target,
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

/* ---------- CONFIGURATION ---------- */

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://clinical-document-analysis.onrender.com"
).replace(/\/+$/, "");

const CARD_STYLE =
  "rounded-2xl border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900";

/* ---------- TYPES ---------- */

interface Entity {
  text: string;
  label: string;
}

interface EntityDocument {
  document_id: number | string;
  filename: string;
  entities: string | Entity[] | null;
}

type SourceFilter = "all" | "ehr" | "upload";
type ChartMode = "count" | "percentage";

/* ---------- CATEGORY COLORS ---------- */

const categoryColors: Record<string, string> = {
  PATIENT_NAME: "#3b82f6",
  PERSON: "#3b82f6",
  DATE: "#d97706",
  DIAGNOSIS: "#f97316",
  DISEASE: "#f97316",
  MEDICATION: "#14b8a6",
  MEDICATIONS: "#14b8a6",
  DOSAGE: "#8b5cf6",
  SYMPTOM: "#f43f5e",
  SYMPTOMS: "#f43f5e",
  LAB_TEST: "#6366f1",
  MEASUREMENT: "#0891b2",
  OBSERVATION: "#10b981",
  OBSERVATION_RESULT: "#a855f7",
  ENCOUNTER: "#64748b",
  SPECIMEN: "#84cc16",
  PROCEDURE: "#ec4899",
  MEDICAL_DEVICE: "#0ea5e9",
  PRODUCT: "#06b6d4",
  NUMBER: "#eab308",
  CARDINAL: "#eab308",
  ORG: "#475569",
};

function getColor(label: string) {
  return categoryColors[label.toUpperCase()] || "#94a3b8";
}

function formatLabel(label: string) {
  return label
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

/* ---------- SOURCE IDENTIFICATION ---------- */

function isEHR(filename: string) {
  return filename.startsWith("EHR_Patient_");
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
      // Compatibility with older Python-style stored entities.
      try {
        parsed = JSON.parse(
          raw.replace(/'/g, '"').replace(/\bNone\b/g, "null")
        );
      } catch {
        throw new Error("Some stored entities could not be parsed.");
      }
    }
  }

  if (!Array.isArray(parsed)) {
    throw new Error("Invalid stored entity format.");
  }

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

  const [documents, setDocuments] = useState<EntityDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [source, setSource] = useState<SourceFilter>("all");
  const [chartMode, setChartMode] = useState<ChartMode>("count");

  const [selectedCategory, setSelectedCategory] =
    useState<string | null>(null);

  const [hoveredCategory, setHoveredCategory] =
    useState<string | null>(null);

  const [lastUpdated, setLastUpdated] =
    useState<Date | null>(null);

  const isLoading = loading || authLoading;

  /* ---------- AUTHENTICATION ---------- */

  useEffect(() => {
    if (!authLoading && (!user || !token)) {
      router.push("/login");
    }
  }, [user, token, authLoading, router]);

  /* ---------- FETCH ANALYTICS ---------- */

  const fetchAnalytics = useCallback(
    async (signal?: AbortSignal) => {
      if (!user || !token) return;

      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${API_URL}/api/entities`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal,
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error(
            response.status === 401
              ? "Your session has expired. Please sign in again."
              : "Unable to load clinical analytics."
          );
        }

        const data = await response.json();

        if (signal?.aborted) return;

        const records = Array.isArray(data)
          ? data
          : data?.entities;

        if (!Array.isArray(records)) {
          throw new Error("Unexpected analytics response.");
        }

        setDocuments(records);
        setLastUpdated(new Date());
        setSelectedCategory(null);
        setHoveredCategory(null);
      } catch (err) {
        if (signal?.aborted) return;

        setDocuments([]);
        setLastUpdated(null);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load analytics."
        );
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [user, token]
  );

  useEffect(() => {
    if (authLoading || !user || !token) return;

    const controller = new AbortController();

    fetchAnalytics(controller.signal);

    return () => controller.abort();
  }, [authLoading, user, token, fetchAnalytics]);

  /* ---------- PARSED DOCUMENTS ---------- */

  const parsedDocuments = useMemo(() => {
    return documents.map((doc) => {
      try {
        return {
          ...doc,
          source: isEHR(doc.filename)
            ? ("ehr" as const)
            : ("upload" as const),
          parsedEntities: parseEntities(doc.entities),
          parseFailed: false,
        };
      } catch {
        return {
          ...doc,
          source: isEHR(doc.filename)
            ? ("ehr" as const)
            : ("upload" as const),
          parsedEntities: [] as Entity[],
          parseFailed: true,
        };
      }
    });
  }, [documents]);

  const parseFailures = parsedDocuments.filter(
    (doc) => doc.parseFailed
  ).length;

  /* ---------- SOURCE ANALYTICS ---------- */

  const sourceStats = useMemo(() => {
    const ehrDocs = parsedDocuments.filter(
      (doc) => doc.source === "ehr"
    );

    const uploadedDocs = parsedDocuments.filter(
      (doc) => doc.source === "upload"
    );

    const ehrEntities = ehrDocs.reduce(
      (sum, doc) => sum + doc.parsedEntities.length,
      0
    );

    const uploadedEntities = uploadedDocs.reduce(
      (sum, doc) => sum + doc.parsedEntities.length,
      0
    );

    return {
      ehrDocuments: ehrDocs.length,
      uploadedDocuments: uploadedDocs.length,
      ehrEntities,
      uploadedEntities,
      total: ehrEntities + uploadedEntities,
    };
  }, [parsedDocuments]);

  /* ---------- FILTERED ANALYTICS ---------- */

  const filteredDocuments = useMemo(() => {
    return parsedDocuments.filter(
      (doc) => source === "all" || doc.source === source
    );
  }, [parsedDocuments, source]);

  const allEntities = useMemo(() => {
    return filteredDocuments.flatMap(
      (doc) => doc.parsedEntities
    );
  }, [filteredDocuments]);

  const entityCounts = useMemo(() => {
    const counts: Record<string, number> =
      Object.create(null);

    allEntities.forEach((entity) => {
      const label = entity.label.toUpperCase();
      counts[label] = (counts[label] || 0) + 1;
    });

    return Object.entries(counts).sort(
      (a, b) => b[1] - a[1]
    );
  }, [allEntities]);

  const totalEntities = allEntities.length;
  const totalCategories = entityCounts.length;

  const documentsWithEntities = filteredDocuments.filter(
    (doc) => doc.parsedEntities.length > 0
  ).length;

  const averageEntities = filteredDocuments.length
    ? (totalEntities / filteredDocuments.length).toFixed(1)
    : "0.0";

  const coverage = filteredDocuments.length
    ? (documentsWithEntities / filteredDocuments.length) * 100
    : 0;

  const maxEntityCount = Math.max(
    ...entityCounts.map(([, count]) => count),
    1
  );

  const topCategory = entityCounts[0];

  const clinicalCounts = useMemo(() => {
    const count = (...labels: string[]) =>
      allEntities.filter((entity) =>
        labels.includes(entity.label.toUpperCase())
      ).length;

    return {
      diagnoses: count("DIAGNOSIS", "DISEASE"),
      medications: count("MEDICATION", "MEDICATIONS"),
      symptoms: count("SYMPTOM", "SYMPTOMS"),
      laboratory: count("LAB_TEST"),
      measurements: count("MEASUREMENT"),
      encounters: count("ENCOUNTER"),
    };
  }, [allEntities]);

  /* ---------- DONUT CHART ---------- */

  const donutSegments = useMemo(() => {
    let offset = 0;

    return entityCounts.map(([label, count]) => {
      const percentage = totalEntities
        ? (count / totalEntities) * 100
        : 0;

      const segment = {
        label,
        count,
        percentage,
        offset,
        color: getColor(label),
      };

      offset += percentage;

      return segment;
    });
  }, [entityCounts, totalEntities]);

  const activeCategory =
    hoveredCategory || selectedCategory;

  const activeCategoryData = entityCounts.find(
    ([label]) => label === activeCategory
  );

  const toggleCategory = (label: string) => {
    setSelectedCategory((previous) =>
      previous === label ? null : label
    );
  };

  const changeSource = (value: SourceFilter) => {
    setSource(value);
    setSelectedCategory(null);
    setHoveredCategory(null);
  };

  /* ---------- DOCUMENT RANKING ---------- */

  const rankedDocuments = useMemo(() => {
    return [...filteredDocuments].sort(
      (a, b) =>
        b.parsedEntities.length -
        a.parsedEntities.length
    );
  }, [filteredDocuments]);

  if (!authLoading && (!user || !token)) {
    return null;
  }

  /* ---------- MAIN UI ---------- */

  return (
    <main className="min-h-screen bg-slate-50/80 p-4 transition-colors duration-300 dark:bg-slate-950 md:p-8">
      <div className="mx-auto max-w-[1600px] space-y-7">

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
              Explore clinical intelligence across documents and EHR records.
            </p>
          </div>

          <Button
            variant="outline"
            onClick={() => fetchAnalytics()}
            disabled={isLoading || !token}
            className="rounded-xl"
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${
                isLoading ? "motion-safe:animate-spin" : ""
              }`}
            />

            {isLoading
              ? "Loading Analytics..."
              : "Refresh Analytics"}
          </Button>
        </div>

        {/* HERO BANNER */}

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-700 p-7 text-white shadow-lg md:p-10">

          <div className="absolute -right-16 -top-24 h-80 w-80 rounded-full border border-white/10" />

          <div className="absolute -bottom-40 right-16 h-96 w-96 rounded-full border border-white/10" />

          <div className="absolute right-20 top-10 hidden h-36 w-36 rotate-12 items-center justify-center rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md lg:flex">
            <BarChart3 className="h-20 w-20 text-teal-200/60" />
          </div>

          <div className="relative z-10">

            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-medium">
              <Sparkles className="h-4 w-4 text-teal-300" />
              Clinical Data Intelligence
            </div>

            <h2 className="text-2xl font-bold tracking-tight md:text-4xl">
              Healthcare Analytics & Insights
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-teal-100/80 md:text-base">
              Transform extracted clinical information into
              meaningful insights through interactive analytics,
              structured FHIR data and document intelligence.
            </p>

            {lastUpdated && (
              <div className="mt-6 flex items-center gap-2 text-xs text-teal-200">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />

                Last refreshed:{" "}
                {lastUpdated.toLocaleString("en-IN")}
              </div>
            )}
          </div>
        </section>

        {/* ERROR STATE */}

        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/40"
          >
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 shrink-0 text-red-500" />

              <p className="text-sm text-red-700 dark:text-red-300">
                {error}
              </p>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchAnalytics()}
              disabled={isLoading}
            >
              Try Again
            </Button>
          </div>
        )}

        {/* PARSING WARNING */}

        {!isLoading && !error && parseFailures > 0 && (
          <div role="alert" className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-400">
            <AlertCircle className="h-5 w-5 shrink-0" />

            {parseFailures} document(s) contain unreadable stored
            entities. Entity statistics may be incomplete.
          </div>
        )}

        {/* SOURCE FILTERS */}

        <section className="space-y-4">

          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Analytics Overview
            </h2>

            {isLoading && (
              <div role="status" className="flex items-center gap-2 rounded-full bg-teal-50 px-3 py-2 text-xs font-medium text-teal-600 dark:bg-teal-950 dark:text-teal-400">
                <Loader2 className="h-4 w-4 motion-safe:animate-spin" />
                Loading clinical statistics...
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">

            <SourceButton
              icon={Layers}
              label="All Sources"
              count={parsedDocuments.length}
              active={source === "all"}
              loading={isLoading}
              disabled={!!error}
              onClick={() => changeSource("all")}
            />

            <SourceButton
              icon={Database}
              label="EHR Records"
              count={sourceStats.ehrDocuments}
              active={source === "ehr"}
              loading={isLoading}
              disabled={!!error}
              onClick={() => changeSource("ehr")}
            />

            <SourceButton
              icon={UploadCloud}
              label="Uploaded Reports"
              count={sourceStats.uploadedDocuments}
              active={source === "upload"}
              loading={isLoading}
              disabled={!!error}
              onClick={() => changeSource("upload")}
            />

          </div>

          {/* KPI CARDS */}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="Source Documents"
              value={error ? "—" : filteredDocuments.length}
              description="Documents in selected source"
              icon={FileText}
              color="blue"
              loading={isLoading}
            />

            <StatCard
              title="Extracted Entities"
              value={error ? "—" : totalEntities}
              description="Stored clinical entities"
              icon={Brain}
              color="teal"
              loading={isLoading}
            />

            <StatCard
              title="Entity Categories"
              value={error ? "—" : totalCategories}
              description="Distinct clinical entity types"
              icon={Layers}
              color="purple"
              loading={isLoading}
            />

            <StatCard
              title="Average Entities"
              value={error ? "—" : averageEntities}
              description="Average entities per document"
              icon={TrendingUp}
              color="orange"
              loading={isLoading}
            />

          </div>
        </section>

        {isLoading ? (
          <AnalyticsSkeleton />
        ) : error ? null : (
          <>

            {/* CLINICAL HIGHLIGHTS */}

            <section className="space-y-4">

              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Clinical Highlights
                </h2>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Entity counts from the selected data source
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">

                <ClinicalCard
                  icon={Stethoscope}
                  label="Diagnoses"
                  count={clinicalCounts.diagnoses}
                  color="orange"
                />

                <ClinicalCard
                  icon={Pill}
                  label="Medications"
                  count={clinicalCounts.medications}
                  color="teal"
                />

                <ClinicalCard
                  icon={HeartPulse}
                  label="Symptoms"
                  count={clinicalCounts.symptoms}
                  color="rose"
                />

                <ClinicalCard
                  icon={FlaskConical}
                  label="Lab Tests"
                  count={clinicalCounts.laboratory}
                  color="purple"
                />

                <ClinicalCard
                  icon={Activity}
                  label="Measurements"
                  count={clinicalCounts.measurements}
                  color="blue"
                />

                <ClinicalCard
                  icon={FileText}
                  label="Encounters"
                  count={clinicalCounts.encounters}
                  color="slate"
                />

              </div>
            </section>

            {/* SOURCE COMPARISON */}

            <Card className={CARD_STYLE}>
              <CardHeader>
                <SectionHeading
                  icon={Database}
                  title="Data Source Analytics"
                  description="Comparison across all EHR records and uploaded reports"
                />
              </CardHeader>

              <CardContent className="space-y-6">

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                  <SourceSummary
                    icon={Database}
                    title="EHR Records"
                    documents={sourceStats.ehrDocuments}
                    entities={sourceStats.ehrEntities}
                    total={sourceStats.total}
                    color="teal"
                  />

                  <SourceSummary
                    icon={UploadCloud}
                    title="Uploaded Reports"
                    documents={sourceStats.uploadedDocuments}
                    entities={sourceStats.uploadedEntities}
                    total={sourceStats.total}
                    color="blue"
                  />

                </div>

                {sourceStats.total > 0 && (
                  <div className="space-y-3">

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">

                      <span>
                        EHR:{" "}
                        {(
                          sourceStats.ehrEntities /
                          sourceStats.total *
                          100
                        ).toFixed(1)}%
                      </span>

                      <span>
                        Reports:{" "}
                        {(
                          sourceStats.uploadedEntities /
                          sourceStats.total *
                          100
                        ).toFixed(1)}%
                      </span>

                    </div>

                    <div className="flex h-4 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">

                      <div
                        className="bg-teal-500 transition-all duration-700"
                        style={{
                          width: `${
                            sourceStats.ehrEntities /
                            sourceStats.total *
                            100
                          }%`,
                        }}
                      />

                      <div
                        className="bg-blue-500 transition-all duration-700"
                        style={{
                          width: `${
                            sourceStats.uploadedEntities /
                            sourceStats.total *
                            100
                          }%`,
                        }}
                      />

                    </div>
                  </div>
                )}

                <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  EHR entities are extracted from structured FHIR
                  records. Uploaded reports contain entities
                  generated by clinical text processing.
                </p>

              </CardContent>
            </Card>

            {/* MAIN CHARTS */}

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

              {/* DONUT CHART */}

              <Card className={CARD_STYLE}>
                <CardHeader>
                  <SectionHeading
                    icon={PieChart}
                    title="Entity Distribution"
                    description="Clinical category proportions"
                  />
                </CardHeader>

                <CardContent>

                  {totalEntities === 0 ? (
                    <EmptyChart />
                  ) : (
                    <div className="space-y-6">

                      <div className="relative mx-auto aspect-square w-full max-w-[280px]">

                        <svg
                          viewBox="0 0 120 120"
                          className="h-full w-full -rotate-90"
                          role="img"
                          aria-label="Clinical entity distribution"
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
                                  ? 0.2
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
                                {formatLabel(segment.label)}:{" "}
                                {segment.count} entities
                              </title>
                            </circle>
                          ))}

                        </svg>

                        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">

                          <p className="max-w-[140px] text-center text-xs text-slate-500 dark:text-slate-400">
                            {activeCategoryData
                              ? formatLabel(activeCategoryData[0])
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
                                  activeCategoryData[1] /
                                  totalEntities *
                                  100
                                ).toFixed(1)}% of total`
                              : `${totalCategories} categories`}
                          </p>

                        </div>
                      </div>

                      {/* LEGEND */}

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">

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
                            className={`flex items-center justify-between gap-3 rounded-xl border p-3 text-left transition-all ${
                              selectedCategory === segment.label
                                ? "border-teal-500 bg-teal-50 dark:bg-teal-950"
                                : "border-slate-100 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
                            }`}
                          >

                            <div className="flex min-w-0 items-center gap-2">

                              <span
                                className="h-3 w-3 shrink-0 rounded-full"
                                style={{
                                  backgroundColor: segment.color,
                                }}
                              />

                              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                {formatLabel(segment.label)}
                              </span>

                            </div>

                            <span className="shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400">
                              {segment.percentage.toFixed(1)}%
                            </span>

                          </button>
                        ))}

                      </div>
                    </div>
                  )}

                </CardContent>
              </Card>

              {/* BAR CHART */}

              <Card className={CARD_STYLE}>
                <CardHeader>

                  <div className="flex flex-wrap items-center justify-between gap-4">

                    <SectionHeading
                      icon={BarChart3}
                      title="Category Breakdown"
                      description="Compare clinical entity counts"
                    />

                    <div className="flex gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">

                      {(["count", "percentage"] as ChartMode[]).map(
                        (mode) => (
                          <button
                            key={mode}
                            type="button"
                            aria-pressed={chartMode === mode}
                            onClick={() => setChartMode(mode)}
                            className={`rounded-md px-3 py-2 text-xs font-medium transition-all ${
                              chartMode === mode
                                ? "bg-white text-teal-600 shadow-sm dark:bg-slate-700 dark:text-teal-400"
                                : "text-slate-500 dark:text-slate-400"
                            }`}
                          >
                            {mode === "count"
                              ? "Count"
                              : "Percent"}
                          </button>
                        )
                      )}

                    </div>
                  </div>

                </CardHeader>

                <CardContent className="space-y-5">

                  {totalEntities === 0 ? (
                    <EmptyChart />
                  ) : (
                    <>
                      {entityCounts.map(([label, count]) => {
                        const percentage =
                          count / totalEntities * 100;

                        const width =
                          chartMode === "count"
                            ? count / maxEntityCount * 100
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
                            className="group block w-full text-left"
                          >

                            <div className="mb-2 flex items-center justify-between gap-3">

                              <span className="text-sm font-medium text-slate-700 group-hover:text-teal-600 dark:text-slate-300">
                                {formatLabel(label)}
                              </span>

                              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                                {chartMode === "count"
                                  ? count
                                  : `${percentage.toFixed(1)}%`}
                              </span>

                            </div>

                            <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">

                              <div
                                className="h-full rounded-full transition-all duration-700"
                                style={{
                                  width: `${width}%`,
                                  backgroundColor: getColor(label),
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
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-teal-50 p-4 dark:bg-teal-950">

                          <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
                            Selected: {formatLabel(selectedCategory)}
                          </p>

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCategory(null);
                              setHoveredCategory(null);
                            }}
                            className="text-xs font-medium text-teal-600 hover:underline dark:text-teal-400"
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

            {/* COVERAGE AND INSIGHTS */}

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">

              {/* DOCUMENT COVERAGE */}

              <Card className={`${CARD_STYLE} xl:col-span-2`}>

                <CardHeader>
                  <SectionHeading
                    icon={Target}
                    title="Entity Coverage"
                    description="Documents containing extracted entities"
                  />
                </CardHeader>

                <CardContent>

                  <div className="relative mx-auto aspect-square max-w-[220px]">

                    <svg
                      viewBox="0 0 120 120"
                      className="h-full w-full -rotate-90"
                      role="img"
                      aria-label={`Document entity coverage ${coverage.toFixed(1)} percent`}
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
                        strokeDasharray={`${coverage} 100`}
                        opacity={coverage > 0 ? 1 : 0}
                        className="transition-all duration-1000"
                      />

                    </svg>

                    <div className="absolute inset-0 flex flex-col items-center justify-center">

                      <ShieldCheck className="mb-2 h-7 w-7 text-teal-500" />

                      <p className="text-4xl font-bold text-slate-900 dark:text-white">
                        {filteredDocuments.length
                          ? `${coverage.toFixed(1)}%`
                          : "—"}
                      </p>

                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Document Coverage
                      </p>

                    </div>
                  </div>

                  <div className="mt-5 rounded-xl bg-slate-50 p-4 text-center dark:bg-slate-950">

                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {documentsWithEntities} of{" "}
                      {filteredDocuments.length} documents
                    </p>

                    <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      Contain at least one readable extracted entity.
                      This measures document coverage, not NLP accuracy.
                    </p>

                  </div>

                </CardContent>
              </Card>

              {/* DATA INSIGHTS */}

              <Card className={`${CARD_STYLE} xl:col-span-3`}>

                <CardHeader>
                  <SectionHeading
                    icon={Sparkles}
                    title="Clinical Data Insights"
                    description="Dynamic insights from the selected source"
                  />
                </CardHeader>

                <CardContent className="space-y-4">

                  <InsightRow
                    icon={TrendingUp}
                    title="Most Frequent Category"
                    value={
                      topCategory
                        ? formatLabel(topCategory[0])
                        : "—"
                    }
                    description={
                      topCategory
                        ? `${topCategory[1]} extracted entities`
                        : "No entities available"
                    }
                    color="teal"
                  />

                  <InsightRow
                    icon={FileText}
                    title="Documents With Entities"
                    value={String(documentsWithEntities)}
                    description="Documents containing readable entities"
                    color="blue"
                  />

                  <InsightRow
                    icon={Activity}
                    title="Average Entities per Document"
                    value={averageEntities}
                    description="Based on the selected data source"
                    color="purple"
                  />

                  <InsightRow
                    icon={Layers}
                    title="Entity Diversity"
                    value={String(totalCategories)}
                    description="Distinct entity categories"
                    color="orange"
                  />

                  <Link
                    href="/dashboard/entities"
                    className="flex items-center justify-between gap-3 rounded-xl bg-teal-50 px-5 py-4 text-sm font-medium text-teal-700 transition-all hover:bg-teal-100 dark:bg-teal-950 dark:text-teal-400 dark:hover:bg-teal-900"
                  >
                    Explore Extracted Entities
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>

                </CardContent>
              </Card>

            </div>

            {/* DOCUMENT-WISE ANALYTICS */}

            <Card className={CARD_STYLE}>

              <CardHeader>
                <SectionHeading
                  icon={FileText}
                  title="Document-wise Analytics"
                  description="Entity distribution across clinical documents"
                />
              </CardHeader>

              <CardContent>

                {rankedDocuments.length === 0 ? (
                  <EmptyChart />
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">

                    <table className="w-full min-w-[650px] text-sm">

                      <thead className="bg-slate-50 text-slate-500 dark:bg-slate-950 dark:text-slate-400">

                        <tr>
                          <th className="px-5 py-4 text-left font-medium">
                            Document
                          </th>

                          <th className="px-5 py-4 text-left font-medium">
                            Source
                          </th>

                          <th className="px-5 py-4 text-left font-medium">
                            Entities
                          </th>

                          <th className="px-5 py-4 text-left font-medium">
                            Contribution
                          </th>
                        </tr>

                      </thead>

                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">

                        {rankedDocuments.map((doc) => {
                          const count = doc.parsedEntities.length;

                          const percentage = totalEntities
                            ? count / totalEntities * 100
                            : 0;

                          return (
                            <tr
                              key={doc.document_id}
                              className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                            >

                              <td className="px-5 py-4">

                                <div className="flex items-center gap-3">

                                  <div className="shrink-0 rounded-lg bg-blue-50 p-2 dark:bg-blue-950">
                                    <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                  </div>

                                  <span
                                    title={doc.filename}
                                    className="max-w-[260px] truncate font-medium text-slate-800 dark:text-slate-200"
                                  >
                                    {doc.filename}
                                  </span>

                                </div>
                              </td>

                              <td className="px-5 py-4">

                                <span className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${
                                  doc.source === "ehr"
                                    ? "bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-400"
                                    : "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-400"
                                }`}>
                                  {doc.source === "ehr"
                                    ? "EHR Record"
                                    : "Uploaded Report"}
                                </span>

                              </td>

                              <td className="px-5 py-4 font-semibold text-slate-900 dark:text-white">
                                {doc.parseFailed ? "Unreadable" : count}
                              </td>

                              <td className="px-5 py-4">

                                <div className="flex items-center gap-3">

                                  <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">

                                    <div
                                      className={`h-full rounded-full transition-all duration-700 ${
                                        doc.source === "ehr"
                                          ? "bg-teal-500"
                                          : "bg-blue-500"
                                      }`}
                                      style={{
                                        width: `${percentage}%`,
                                      }}
                                    />

                                  </div>

                                  <span className="text-xs text-slate-500 dark:text-slate-400">
                                    {doc.parseFailed
                                      ? "—"
                                      : `${percentage.toFixed(1)}%`}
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

            {/* CATEGORY ANALYTICS TABLE */}

            <Card className={CARD_STYLE}>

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

                      <thead className="bg-slate-50 text-slate-500 dark:bg-slate-950 dark:text-slate-400">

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
                            count / totalEntities * 100;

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
                                  aria-pressed={selectedCategory === label}
                                  onClick={() => toggleCategory(label)}
                                  className="flex items-center gap-3 font-medium text-slate-800 hover:text-teal-600 dark:text-slate-200"
                                >

                                  <span
                                    className="h-3 w-3 shrink-0 rounded-full"
                                    style={{
                                      backgroundColor: getColor(label),
                                    }}
                                  />

                                  {formatLabel(label)}

                                </button>

                              </td>

                              <td className="px-5 py-4 font-semibold text-slate-900 dark:text-white">
                                {count}
                              </td>

                              <td className="px-5 py-4">

                                <div className="flex items-center gap-3">

                                  <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800 sm:w-32">

                                    <div
                                      className="h-full rounded-full transition-all duration-700"
                                      style={{
                                        width: `${percentage}%`,
                                        backgroundColor: getColor(label),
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

            {/* METHODOLOGY NOTICE */}

            <div className="flex items-start gap-4 rounded-2xl border border-teal-100 bg-teal-50/70 p-5 dark:border-teal-900 dark:bg-teal-950/30">

              <div className="shrink-0 rounded-xl bg-teal-100 p-3 dark:bg-teal-900">
                <ShieldCheck className="h-6 w-6 text-teal-600 dark:text-teal-400" />
              </div>

              <div>

                <h3 className="text-sm font-semibold text-teal-800 dark:text-teal-300">
                  Analytics Methodology
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Statistics are calculated from stored clinical entities.
                  Entity counts represent extracted information, not
                  unique patients or confirmed clinical outcomes.
                  EHR records use synthetic FHIR data for academic
                  demonstration. NLP accuracy requires evaluation against
                  independently annotated reference data and is not
                  currently reported.
                </p>

              </div>
            </div>

          </>
        )}

        {/* FOOTER */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">

          <p>Clinical NLP — Healthcare Intelligence Platform</p>

          <p>Clinical Analytics Workspace</p>

        </div>
      </div>
    </main>
  );
}

/* ---------- COLOR STYLES ---------- */

const colors: Record<string, string> = {
  blue: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400",
  teal: "bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400",
  purple: "bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400",
  orange: "bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400",
  rose: "bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-400",
  slate: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
};

/* ---------- SOURCE BUTTON ---------- */

function SourceButton({
  icon: Icon,
  label,
  count,
  active,
  loading,
  disabled,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  count: number;
  active: boolean;
  loading: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      disabled={loading || disabled}
      onClick={onClick}
      className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-medium transition-all disabled:opacity-60 ${
        active
          ? "border-teal-600 bg-teal-600 text-white shadow-sm"
          : "border-slate-200 bg-white text-slate-600 hover:border-teal-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
      }`}
    >

      <Icon className="h-4 w-4" />

      {label}

      <span className={`rounded-full px-2 py-0.5 text-xs ${
        active
          ? "bg-white/20"
          : "bg-slate-100 dark:bg-slate-800"
      }`}>
        {loading || disabled ? "—" : count}
      </span>

    </button>
  );
}

/* ---------- STATISTICS CARD ---------- */

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color,
  loading,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  color: string;
  loading: boolean;
}) {
  return (
    <Card className={`${CARD_STYLE} group transition-all duration-300 hover:-translate-y-1 hover:shadow-lg`}>

      <CardContent className="p-5">

        <div className="flex items-center justify-between">

          <div className={`rounded-xl p-3 ${colors[color]}`}>
            <Icon className="h-6 w-6" />
          </div>

          {loading ? (
            <Loader2 className="h-5 w-5 text-teal-500 motion-safe:animate-spin" />
          ) : (
            <Activity className="h-5 w-5 text-slate-300 group-hover:text-teal-500 dark:text-slate-600" />
          )}

        </div>

        {loading ? (
          <SkeletonBlock className="mt-5 h-10 w-24" />
        ) : (
          <p className="mt-5 text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            {value}
          </p>
        )}

        <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
          {title}
        </p>

        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {description}
        </p>

      </CardContent>
    </Card>
  );
}

/* ---------- CLINICAL CARD ---------- */

function ClinicalCard({
  icon: Icon,
  label,
  count,
  color,
}: {
  icon: LucideIcon;
  label: string;
  count: number;
  color: string;
}) {
  return (
    <Card className={`${CARD_STYLE} transition-all duration-300 hover:-translate-y-1 hover:shadow-md`}>

      <CardContent className="p-4">

        <div className={`inline-flex rounded-xl p-3 ${colors[color]}`}>
          <Icon className="h-5 w-5" />
        </div>

        <p className="mt-4 text-3xl font-bold text-slate-900 dark:text-white">
          {count}
        </p>

        <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
          {label}
        </p>

      </CardContent>
    </Card>
  );
}

/* ---------- SOURCE SUMMARY ---------- */

function SourceSummary({
  icon: Icon,
  title,
  documents,
  entities,
  total,
  color,
}: {
  icon: LucideIcon;
  title: string;
  documents: number;
  entities: number;
  total: number;
  color: string;
}) {
  const percentage = total
    ? entities / total * 100
    : 0;

  return (
    <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-5 dark:border-slate-800 dark:bg-slate-950/50">

      <div className="flex items-center justify-between gap-3">

        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon className="h-6 w-6" />
        </div>

        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${colors[color]}`}>
          {percentage.toFixed(1)}%
        </span>

      </div>

      <h3 className="mt-4 text-sm font-semibold text-slate-800 dark:text-slate-200">
        {title}
      </h3>

      <div className="mt-4 grid grid-cols-2 gap-4">

        <div>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">
            {documents}
          </p>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Documents
          </p>
        </div>

        <div>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">
            {entities}
          </p>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Entities
          </p>
        </div>

      </div>
    </div>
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

      <div className="shrink-0 rounded-xl bg-teal-50 p-3 dark:bg-teal-950">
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
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50/60 p-4 transition-all hover:border-teal-200 dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-teal-800">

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

      <p className="text-lg font-bold text-slate-900 dark:text-white">
        {value}
      </p>

    </div>
  );
}

/* ---------- SHIMMER BLOCK ---------- */

function SkeletonBlock({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`clinical-shimmer rounded-lg bg-slate-200 dark:bg-slate-800 ${className}`}
    />
  );
}

/* ---------- LOADING SKELETON ---------- */

function AnalyticsSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">

      <div role="status" className="flex items-center gap-3 rounded-xl border border-teal-100 bg-teal-50/70 p-4 dark:border-teal-900 dark:bg-teal-950/30">

        <div className="rounded-xl bg-teal-100 p-3 dark:bg-teal-900">
          <Loader2 className="h-5 w-5 text-teal-600 motion-safe:animate-spin dark:text-teal-400" />
        </div>

        <div>

          <p className="text-sm font-semibold text-teal-700 dark:text-teal-400">
            Preparing clinical analytics...
          </p>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Calculating entity statistics and clinical insights.
          </p>

        </div>
      </div>

      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
        Clinical Highlights
      </h2>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">

        {Array.from({ length: 6 }).map((_, index) => (
          <Card key={index} className={CARD_STYLE}>

            <CardContent className="p-4">

              <SkeletonBlock className="h-11 w-11 rounded-xl" />

              <SkeletonBlock className="mt-4 h-8 w-16" />

              <SkeletonBlock className="mt-3 h-3 w-20 max-w-full" />

            </CardContent>
          </Card>
        ))}

      </div>

      <Card className={CARD_STYLE}>

        <CardHeader>
          <SectionHeading
            icon={Database}
            title="Data Source Analytics"
            description="Loading clinical data sources"
          />
        </CardHeader>

        <CardContent>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

            {[0, 1].map((index) => (
              <div
                key={index}
                className="space-y-4 rounded-xl border border-slate-100 p-5 dark:border-slate-800"
              >

                <SkeletonBlock className="h-10 w-10" />

                <SkeletonBlock className="h-4 w-32" />

                <SkeletonBlock className="h-10 w-24" />

              </div>
            ))}

          </div>

          <SkeletonBlock className="mt-6 h-4 w-full rounded-full" />

        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

        <Card className={CARD_STYLE}>

          <CardHeader>
            <SectionHeading
              icon={PieChart}
              title="Entity Distribution"
              description="Loading clinical category proportions"
            />
          </CardHeader>

          <CardContent>

            <div className="clinical-shimmer mx-auto my-6 h-52 w-52 rounded-full border-[28px] border-slate-200 dark:border-slate-800" />

            <div className="grid grid-cols-2 gap-3">

              {[0, 1, 2, 3, 4, 5].map((index) => (
                <SkeletonBlock
                  key={index}
                  className="h-10 w-full"
                />
              ))}

            </div>

          </CardContent>
        </Card>

        <Card className={CARD_STYLE}>

          <CardHeader>
            <SectionHeading
              icon={BarChart3}
              title="Category Breakdown"
              description="Calculating category statistics"
            />
          </CardHeader>

          <CardContent className="space-y-6">

            {[85, 65, 45, 75, 55, 30].map((width, index) => (
              <div key={index}>

                <div className="mb-3 flex items-center justify-between">

                  <SkeletonBlock className="h-4 w-28" />

                  <SkeletonBlock className="h-4 w-10" />

                </div>

                <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">

                  <div
                    className="clinical-shimmer h-full rounded-full bg-slate-200 dark:bg-slate-700"
                    style={{ width: `${width}%` }}
                  />

                </div>

              </div>
            ))}

          </CardContent>
        </Card>

      </div>

      <div className="flex items-center justify-center gap-3 py-4 text-xs font-medium text-teal-600 dark:text-teal-400">

        <div className="flex items-center gap-1.5">

          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className="h-1.5 w-1.5 rounded-full bg-teal-500 motion-safe:animate-bounce"
              style={{
                animationDelay: `${index * 150}ms`,
              }}
            />
          ))}

        </div>

        Loading clinical intelligence

      </div>

    </div>
  );
}

/* ---------- EMPTY STATE ---------- */

function EmptyChart() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 px-5 py-14 text-center dark:border-slate-700">

      <div className="mb-4 rounded-2xl bg-teal-50 p-5 dark:bg-teal-950">
        <BarChart3 className="h-10 w-10 text-teal-500" />
      </div>

      <h3 className="font-semibold text-slate-900 dark:text-white">
        No analytics data available
      </h3>

      <p className="mt-2 max-w-xs text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        Clinical analytics will appear when extracted entities
        are available for the selected data source.
      </p>

    </div>
  );
}
