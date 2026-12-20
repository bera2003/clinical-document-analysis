
"use client";

import {
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";

import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

import ClinicalSummary, {
  type ClinicalSummaryData,
} from "@/components/ClinicalSummary";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

import {
  FileText,
  Upload,
  BarChart3,
  Activity,
  Brain,
  CheckCircle2,
  Zap,
  ArrowUpRight,
  ArrowDown,
  ShieldCheck,
  Clock,
  AlertCircle,
  Sparkles,
  Loader2,
  RefreshCw,
  Database,
  Stethoscope,
  Pill,
  HeartPulse,
  FlaskConical,
  Layers,
  Copy,
  Check,
  Trash2,
  ClipboardList,
  type LucideIcon,
} from "lucide-react";

/* ---------- CONFIGURATION ---------- */

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://clinical-document-analysis.onrender.com"
).replace(/\/+$/, "");

const MAX_TEXT_LENGTH = 20000;

const CARD_STYLE =
  "rounded-2xl border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900";

const SAMPLE_TEXT = `Patient Name: John Smith
Age: 45 years
Gender: Male
Report Date: 2026-12-20

Diagnosis: Type 2 diabetes mellitus and hypertension

Symptoms: Fatigue, headache and dizziness

Medications:
Metformin 500 mg
Amlodipine 5 mg

Vital Signs:
Blood pressure: 140/90 mmHg
Heart rate: 78 bpm
Body temperature: 37 °C

Laboratory Results:
HbA1c: 7.2%
Blood glucose: 140 mg/dL
Hemoglobin: 13.5 g/dL

Recommended Procedure: Chest X-ray

Follow-up Date: 2027-01-15`;

/* ---------- TYPES ---------- */

interface ProcessingStats {
  documentsProcessed: number;
  entitiesExtracted: number;
  accuracy: number | null;
  activeIntegrations: number | null;
  ehrRecords: number;
  uploadedReports: number;
  entityCategories: number;
  categoryBreakdown: Record<string, number>;
}

interface ProcessingLog {
  id: string;
  message: string;
  status: "success" | "error" | "processing";
  timestamp: string | null;
  source?: "ehr" | "upload";
}

interface Entity {
  text: string;
  label: string;
}

interface ExtractionResult {
  entities: Entity[];
  total_entities: number;
  category_breakdown: Record<string, number>;
  summary: ClinicalSummaryData | null;
}

/* ---------- COLOR STYLES ---------- */

const colorMap: Record<string, string> = {
  blue: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400",

  teal: "bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400",

  purple: "bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400",

  orange: "bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400",

  rose: "bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-400",

  cyan: "bg-cyan-50 text-cyan-600 dark:bg-cyan-950 dark:text-cyan-400",

  slate: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
};

const entityColors: Record<string, string> = {
  PATIENT_NAME: colorMap.blue,
  PERSON: colorMap.blue,
  PATIENT_ID: colorMap.blue,
  AGE: colorMap.purple,
  GENDER: colorMap.purple,
  DIAGNOSIS: colorMap.orange,
  DISEASE: colorMap.orange,
  DISEASES: colorMap.orange,
  MEDICATION: colorMap.teal,
  MEDICATIONS: colorMap.teal,
  SYMPTOM: colorMap.rose,
  SYMPTOMS: colorMap.rose,
  DOSAGE: colorMap.purple,
  LAB_TEST: colorMap.purple,
  MEASUREMENT: colorMap.cyan,
  DATE: colorMap.orange,
  NUMBER: colorMap.slate,
  OBSERVATION: colorMap.cyan,
  OBSERVATION_RESULT: colorMap.teal,
  ENCOUNTER: colorMap.blue,
  PROCEDURE: colorMap.purple,
  SPECIMEN: colorMap.rose,
  MEDICAL_DEVICE: colorMap.slate,
};

/* ---------- HELPER FUNCTIONS ---------- */

function formatLabel(label: string) {
  return label
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(timestamp: string | null) {
  if (!timestamp) return "Date unavailable";

  const normalized =
    /(?:Z|[+-]\d{2}:?\d{2})$/i.test(timestamp)
      ? timestamp
      : timestamp + "Z";

  const date = new Date(normalized);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

async function getApiError(
  response: Response,
  fallback: string
) {
  if (response.status === 401) {
    return "Your session has expired. Please sign in again.";
  }

  try {
    const data = await response.json();

    return typeof data.detail === "string"
      ? data.detail
      : fallback;
  } catch {
    return fallback;
  }
}

/* ---------- SUMMARY RESPONSE VALIDATION ---------- */

function isValidSummary(
  value: unknown
): value is ClinicalSummaryData {

  if (!value || typeof value !== "object") {
    return false;
  }

  const summary = value as Record<string, unknown>;

  const requiredObjects = [
    "patient",
    "vital_signs",
    "follow_up",
    "statistics",
    "metadata",
  ];

  const requiredArrays = [
    "diagnoses",
    "symptoms",
    "medications",
    "laboratory_results",
    "measurements",
    "procedures",
    "medical_devices",
    "specimens",
    "observations",
    "observation_results",
    "encounters",
    "dates",
  ];

  const validObjects = requiredObjects.every((key) => {
    const item = summary[key];

    return (
      item !== null &&
      typeof item === "object" &&
      !Array.isArray(item)
    );
  });

  const validArrays = requiredArrays.every(
    (key) => Array.isArray(summary[key])
  );

  if (!validObjects || !validArrays) {
    return false;
  }

  const metadata = summary.metadata as Record<
    string,
    unknown
  >;

  const statistics = summary.statistics as Record<
    string,
    unknown
  >;

  return (
    Array.isArray(metadata.limitations) &&
    typeof statistics.total_entities === "number" &&
    typeof statistics.total_categories === "number" &&
    statistics.category_breakdown !== null &&
    typeof statistics.category_breakdown === "object"
  );
}

/* ---------- MAIN COMPONENT ---------- */

export default function HealthcareNLPDashboard() {
  const {
    user,
    token,
    loading: authLoading,
  } = useAuth();

  const [stats, setStats] =
    useState<ProcessingStats | null>(null);

  const [processingLogs, setProcessingLogs] =
    useState<ProcessingLog[]>([]);

  const [statsLoading, setStatsLoading] =
    useState(true);

  const [logsLoading, setLogsLoading] =
    useState(true);

  const [statsError, setStatsError] =
    useState("");

  const [logsError, setLogsError] =
    useState("");

  const [uploadedFile, setUploadedFile] =
    useState<File | null>(null);

  const [isProcessing, setIsProcessing] =
    useState(false);

  const [uploadError, setUploadError] =
    useState("");

  const [uploadSuccess, setUploadSuccess] =
    useState("");

  const [quickText, setQuickText] =
    useState("");

  const [isExtracting, setIsExtracting] =
    useState(false);

  const [extractionError, setExtractionError] =
    useState("");

  const [extractionResult, setExtractionResult] =
    useState<ExtractionResult | null>(null);

  const [selectedCategory, setSelectedCategory] =
    useState("all");

  const [copied, setCopied] =
    useState(false);

  const [copyError, setCopyError] =
    useState("");

  const fileInputRef =
    useRef<HTMLInputElement>(null);

  const summaryRef =
    useRef<HTMLElement>(null);

  const uploadLock = useRef(false);
  const extractionLock = useRef(false);

  const sessionRef = useRef(token);
  sessionRef.current = token;

  const statsController =
    useRef<AbortController | null>(null);

  const logsController =
    useRef<AbortController | null>(null);

  const extractionController =
    useRef<AbortController | null>(null);

  const copyTimer =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ---------- FETCH STATISTICS ---------- */

  const fetchDashboardStats = useCallback(async () => {
    if (!token) return;

    statsController.current?.abort();

    const controller = new AbortController();

    statsController.current = controller;

    setStatsLoading(true);
    setStatsError("");

    try {
      const response = await fetch(
        `${API_URL}/api/dashboard/stats`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
          cache: "no-store",
        }
      );

      if (!response.ok) {
        throw new Error(
          await getApiError(
            response,
            "Unable to load dashboard statistics."
          )
        );
      }

      const data = await response.json();

      if (controller.signal.aborted) return;

      if (
        typeof data.documentsProcessed !== "number" ||
        typeof data.entitiesExtracted !== "number" ||
        typeof data.ehrRecords !== "number" ||
        typeof data.uploadedReports !== "number" ||
        !data.categoryBreakdown ||
        typeof data.categoryBreakdown !== "object" ||
        Array.isArray(data.categoryBreakdown)
      ) {
        throw new Error(
          "The updated statistics API is not available yet. Please check the backend deployment."
        );
      }

      setStats(data);

    } catch (error) {

      if (controller.signal.aborted) return;

      setStats(null);

      setStatsError(
        error instanceof Error
          ? error.message
          : "Unable to load dashboard statistics."
      );

    } finally {

      if (!controller.signal.aborted) {
        setStatsLoading(false);
      }

    }

  }, [token]);

  /* ---------- FETCH PROCESSING HISTORY ---------- */

  const fetchProcessingLogs = useCallback(async () => {
    if (!token) return;

    logsController.current?.abort();

    const controller = new AbortController();

    logsController.current = controller;

    setLogsLoading(true);
    setLogsError("");

    try {

      const response = await fetch(
        `${API_URL}/api/dashboard/logs`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
          cache: "no-store",
        }
      );

      if (!response.ok) {
        throw new Error(
          await getApiError(
            response,
            "Unable to load processing history."
          )
        );
      }

      const data = await response.json();

      if (controller.signal.aborted) return;

      if (!Array.isArray(data)) {
        throw new Error(
          "Unexpected processing history response."
        );
      }

      setProcessingLogs(data);

    } catch (error) {

      if (controller.signal.aborted) return;

      setProcessingLogs([]);

      setLogsError(
        error instanceof Error
          ? error.message
          : "Unable to load processing history."
      );

    } finally {

      if (!controller.signal.aborted) {
        setLogsLoading(false);
      }

    }

  }, [token]);

  /* ---------- INITIAL LOADING ---------- */

  useEffect(() => {

    if (authLoading || !user || !token) return;

    fetchDashboardStats();
    fetchProcessingLogs();

    return () => {
      statsController.current?.abort();
      logsController.current?.abort();
    };

  }, [
    user,
    token,
    authLoading,
    fetchDashboardStats,
    fetchProcessingLogs,
  ]);

  /* ---------- SESSION RESET ---------- */

  useEffect(() => {

    extractionController.current?.abort();

    extractionLock.current = false;

    setQuickText("");
    setExtractionResult(null);
    setExtractionError("");
    setIsExtracting(false);
    setSelectedCategory("all");
    setCopied(false);
    setCopyError("");

    setUploadedFile(null);
    setUploadSuccess("");
    setUploadError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    if (copyTimer.current) {
      clearTimeout(copyTimer.current);
    }

    return () => {
      extractionController.current?.abort();

      if (copyTimer.current) {
        clearTimeout(copyTimer.current);
      }
    };

  }, [token]);

  /* ---------- REFRESH DASHBOARD ---------- */

  const refreshDashboard = async () => {
    await Promise.all([
      fetchDashboardStats(),
      fetchProcessingLogs(),
    ]);
  };

  /* ---------- UPLOAD HANDLER ---------- */

  const handleUploadDocuments = async () => {

    if (uploadLock.current || !token) return;

    if (!uploadedFile) {
      fileInputRef.current?.click();
      return;
    }

    const requestToken = token;

    uploadLock.current = true;

    setIsProcessing(true);
    setUploadError("");
    setUploadSuccess("");

    try {

      const formData = new FormData();

      formData.append("file", uploadedFile);

      const response = await fetch(
        `${API_URL}/upload`,
        {
          method: "POST",

          headers: {
            Authorization: `Bearer ${requestToken}`,
          },

          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error(
          await getApiError(
            response,
            "Document processing failed."
          )
        );
      }

      const data = await response.json();

      if (sessionRef.current !== requestToken) {
        return;
      }

      const total = Array.isArray(data.entities)
        ? data.entities.length
        : data.total_entities;

      setUploadSuccess(
        typeof total === "number"
          ? `Document processed successfully. ${total} entities extracted.`
          : "Document processed successfully."
      );

      setUploadedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await refreshDashboard();

    } catch (error) {

      if (sessionRef.current !== requestToken) {
        return;
      }

      setUploadError(
        error instanceof Error
          ? error.message
          : "Unable to process your document."
      );

    } finally {

      uploadLock.current = false;
      setIsProcessing(false);

    }

  };

  /* ---------- RESET EXTRACTION RESULTS ---------- */

  const resetExtractionResults = () => {

    setExtractionResult(null);
    setExtractionError("");
    setSelectedCategory("all");
    setCopied(false);
    setCopyError("");

    if (copyTimer.current) {
      clearTimeout(copyTimer.current);
    }

  };

  /* ---------- QUICK EXTRACTION AND SUMMARY ---------- */

  const handleQuickExtraction = async () => {

    if (extractionLock.current || !token) return;

    const text = quickText.trim();

    resetExtractionResults();

    if (!text) {

      setExtractionError(
        "Please enter clinical text before extracting entities."
      );

      return;

    }

    if (text.length > MAX_TEXT_LENGTH) {

      setExtractionError(
        "Clinical text must not exceed 20,000 characters."
      );

      return;

    }

    extractionController.current?.abort();

    const controller = new AbortController();

    extractionController.current = controller;

    extractionLock.current = true;

    setIsExtracting(true);

    try {

      const response = await fetch(
        `${API_URL}/api/extract`,
        {
          method: "POST",

          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },

          body: JSON.stringify({ text }),

          signal: controller.signal,

          cache: "no-store",
        }
      );

      if (!response.ok) {
        throw new Error(
          await getApiError(
            response,
            "Unable to analyze clinical text."
          )
        );
      }

      const data = await response.json();

      if (controller.signal.aborted) return;

      if (!Array.isArray(data.entities)) {
        throw new Error(
          "Unexpected extraction response."
        );
      }

      const entities: Entity[] =
        data.entities.filter(
          (entity: unknown): entity is Entity =>
            typeof entity === "object" &&
            entity !== null &&
            "text" in entity &&
            "label" in entity &&
            typeof entity.text === "string" &&
            typeof entity.label === "string"
        );

      const breakdown: Record<string, number> =
        Object.create(null);

      entities.forEach((entity) => {

        const label = entity.label.toUpperCase();

        breakdown[label] =
          (breakdown[label] || 0) + 1;

      });

      /* NEW: CLINICAL SUMMARY */

      const summary = isValidSummary(data.summary)
        ? data.summary
        : null;

      setExtractionResult({
        entities,
        total_entities: entities.length,
        category_breakdown: breakdown,
        summary,
      });

    } catch (error) {

      if (controller.signal.aborted) return;

      setExtractionError(
        error instanceof Error
          ? error.message
          : "Clinical extraction failed."
      );

    } finally {

      if (
        extractionController.current === controller
      ) {

        extractionLock.current = false;

        if (!controller.signal.aborted) {
          setIsExtracting(false);
        }

      }

    }

  };

  /* ---------- CLEAR EXTRACTION ---------- */

  const clearExtraction = () => {

    setQuickText("");

    resetExtractionResults();

  };

  /* ---------- LOAD SAMPLE ---------- */

  const loadSample = () => {

    setQuickText(SAMPLE_TEXT);

    resetExtractionResults();

  };

  /* ---------- SCROLL TO SUMMARY ---------- */

  const viewClinicalSummary = () => {

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    summaryRef.current?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });

  };

  /* ---------- COPY RESULTS ---------- */

  const copyResults = async () => {

    if (!extractionResult) return;

    setCopyError("");

    try {

      await navigator.clipboard.writeText(
        JSON.stringify(
          extractionResult.entities,
          null,
          2
        )
      );

      setCopied(true);

      if (copyTimer.current) {
        clearTimeout(copyTimer.current);
      }

      copyTimer.current = setTimeout(
        () => setCopied(false),
        2000
      );

    } catch {

      setCopyError(
        "Unable to copy results. Clipboard access may be unavailable."
      );

    }

  };

  /* ---------- CLINICAL STATISTICS ---------- */

  const getCategoryCount = (...labels: string[]) => {

    return labels.reduce(
      (total, label) =>
        total +
        (stats?.categoryBreakdown?.[label] || 0),
      0
    );

  };

  const clinicalHighlights = [
    {
      label: "Diagnoses",
      count: getCategoryCount(
        "DIAGNOSIS",
        "DISEASE",
        "DISEASES"
      ),
      icon: Stethoscope,
      color: "orange",
    },

    {
      label: "Medications",
      count: getCategoryCount(
        "MEDICATION",
        "MEDICATIONS"
      ),
      icon: Pill,
      color: "teal",
    },

    {
      label: "Symptoms",
      count: getCategoryCount(
        "SYMPTOM",
        "SYMPTOMS"
      ),
      icon: HeartPulse,
      color: "rose",
    },

    {
      label: "Lab Tests",
      count: getCategoryCount("LAB_TEST"),
      icon: FlaskConical,
      color: "purple",
    },

    {
      label: "Measurements",
      count: getCategoryCount("MEASUREMENT"),
      icon: Activity,
      color: "cyan",
    },

    {
      label: "Entity Categories",
      count: stats?.entityCategories ?? 0,
      icon: Layers,
      color: "blue",
    },
  ];

  const filteredEntities =
    extractionResult?.entities.filter(
      (entity) =>
        selectedCategory === "all" ||
        entity.label.toUpperCase() === selectedCategory
    ) || [];

  const dashboardLoading =
    authLoading || statsLoading || logsLoading;

  if (!authLoading && (!user || !token)) {
    return null;
  }

  /* ---------- DASHBOARD UI ---------- */

  return (
    <main className="min-h-screen bg-slate-50/80 p-4 transition-colors duration-300 dark:bg-slate-950 md:p-8">

      <div className="mx-auto max-w-[1600px] space-y-8">

        {/* PAGE HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>

            <p className="text-sm font-medium text-teal-600 dark:text-teal-400">
              Clinical NLP / Overview
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Dashboard
            </h1>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Manage clinical documents, EHR records and extracted insights.
            </p>

          </div>

          <div className="flex flex-wrap items-center gap-3">

            <Button
              variant="outline"
              onClick={refreshDashboard}
              disabled={
                dashboardLoading ||
                isProcessing ||
                !token
              }
              className="rounded-xl"
            >

              <RefreshCw
                className={`mr-2 h-4 w-4 ${
                  dashboardLoading
                    ? "motion-safe:animate-spin"
                    : ""
                }`}
              />

              Refresh

            </Button>

            <div className="flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-4 py-2 text-xs font-medium text-teal-700 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-400">

              <ShieldCheck className="h-4 w-4" />

              Clinical Workspace

            </div>

          </div>

        </div>

        {/* WELCOME BANNER */}

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-700 p-7 text-white shadow-lg md:p-10">

          <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full border border-white/10" />

          <div className="absolute -bottom-32 -right-8 h-80 w-80 rounded-full border border-white/10" />

          <div className="absolute right-20 top-12 hidden h-36 w-36 rotate-12 items-center justify-center rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md lg:flex">

            <HeartPulse className="h-20 w-20 text-teal-200/60" />

          </div>

          <div className="relative z-10">

            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-medium">

              <Sparkles className="h-4 w-4 text-teal-300" />

              AI-Powered Clinical Intelligence

            </div>

            <h2 className="text-2xl font-bold tracking-tight md:text-4xl">

              Welcome back,{" "}
              {user?.name?.split(" ")[0] || "User"}!

            </h2>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-teal-100/80 md:text-base">

              Transform unstructured clinical documents and
              structured electronic health records into meaningful
              clinical entities and organized patient summaries.

            </p>

            <div className="mt-6 flex flex-wrap gap-3">

              <Button
                onClick={handleUploadDocuments}
                disabled={isProcessing || !token}
                className="rounded-xl bg-white text-teal-900 hover:bg-teal-50"
              >

                {isProcessing ? (
                  <Loader2 className="mr-2 h-4 w-4 motion-safe:animate-spin" />
                ) : (
                  <Upload className="mr-2 h-4 w-4" />
                )}

                {isProcessing
                  ? "Processing..."
                  : uploadedFile
                    ? "Process File"
                    : "Upload Document"}

              </Button>

              <Link
                href="/dashboard/ehr"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium transition-colors hover:bg-white/20"
              >

                <Database className="h-4 w-4" />

                Explore EHR Records

                <ArrowUpRight className="h-4 w-4" />

              </Link>

              <a
                href="#quick-extraction"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium transition-colors hover:bg-white/20"
              >

                <Zap className="h-4 w-4" />

                Quick Extraction

                <ArrowDown className="h-4 w-4" />

              </a>

            </div>

          </div>

        </section>

        {/* SYSTEM OVERVIEW */}

        <section
          className="space-y-4"
          aria-busy={statsLoading || authLoading}
        >

          <div className="flex flex-wrap items-center justify-between gap-3">

            <div>

              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                System Overview
              </h2>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Statistics calculated from your stored clinical documents.
              </p>

            </div>

            {(statsLoading || authLoading) && (
              <LoadingStatus message="Fetching statistics..." />
            )}

          </div>

          {statsError && !statsLoading ? (

            <ErrorState
              message={statsError}
              onRetry={fetchDashboardStats}
            />

          ) : (

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

              <Stat
                icon={FileText}
                label="Documents Processed"
                value={stats?.documentsProcessed ?? "—"}
                description="Total stored clinical documents"
                color="blue"
                loading={statsLoading || authLoading}
              />

              <Stat
                icon={Brain}
                label="Entities Extracted"
                value={stats?.entitiesExtracted ?? "—"}
                description="Extracted and stored entities"
                color="teal"
                loading={statsLoading || authLoading}
              />

              <Stat
                icon={Database}
                label="Imported EHR Records"
                value={stats?.ehrRecords ?? "—"}
                description="Imported synthetic FHIR records"
                color="purple"
                loading={statsLoading || authLoading}
              />

              <Stat
                icon={Upload}
                label="Uploaded Reports"
                value={stats?.uploadedReports ?? "—"}
                description="Manually uploaded documents"
                color="orange"
                loading={statsLoading || authLoading}
              />

            </div>

          )}

        </section>

        {/* CLINICAL HIGHLIGHTS */}

        <section className="space-y-4">

          <div>

            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Clinical Highlights
            </h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Overview of extracted clinical information.
            </p>

          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">

            {clinicalHighlights.map((item) => (

              <ClinicalCard
                key={item.label}
                icon={item.icon}
                label={item.label}
                count={statsError ? "—" : item.count}
                color={item.color}
                loading={statsLoading || authLoading}
              />

            ))}

          </div>

        </section>

        {/* QUICK ACTIONS */}

        <section className="space-y-4">

          <div>

            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Quick Actions
            </h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Access your clinical intelligence tools.
            </p>

          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            {/* UPLOAD CARD */}

            <Card className={`${CARD_STYLE} flex h-full flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-lg`}>

              <CardHeader>

                <div className={`mb-3 w-fit rounded-xl p-3 ${colorMap.blue}`}>

                  <Upload className="h-6 w-6" />

                </div>

                <CardTitle className="text-base">
                  Upload Documents
                </CardTitle>

                <CardDescription>
                  Process clinical documents using the NLP engine.
                </CardDescription>

              </CardHeader>

              <CardContent className="mt-auto space-y-3">

                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  disabled={isProcessing}
                  onChange={(event) => {

                    setUploadedFile(
                      event.target.files?.[0] || null
                    );

                    setUploadError("");
                    setUploadSuccess("");

                  }}
                />

                <Button
                  onClick={handleUploadDocuments}
                  disabled={isProcessing || !token}
                  className="w-full rounded-xl bg-teal-600 text-white hover:bg-teal-700"
                >

                  {isProcessing ? (
                    <Loader2 className="mr-2 h-4 w-4 motion-safe:animate-spin" />
                  ) : (
                    <Upload className="mr-2 h-4 w-4" />
                  )}

                  {isProcessing
                    ? "Processing..."
                    : uploadedFile
                      ? "Process File"
                      : "Upload File"}

                </Button>

                {uploadedFile && (

                  <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-3 dark:bg-slate-800">

                    <FileText className="h-4 w-4 shrink-0 text-teal-500" />

                    <p
                      title={uploadedFile.name}
                      className="min-w-0 flex-1 truncate text-xs text-slate-600 dark:text-slate-300"
                    >

                      {uploadedFile.name}

                    </p>

                    <button
                      type="button"
                      aria-label="Remove selected file"
                      disabled={isProcessing}
                      onClick={() => {

                        setUploadedFile(null);

                        if (fileInputRef.current) {
                          fileInputRef.current.value = "";
                        }

                      }}
                    >

                      <Trash2 className="h-4 w-4 text-slate-400 hover:text-red-500" />

                    </button>

                  </div>

                )}

                {isProcessing && (

                  <div
                    role="status"
                    className="space-y-3 rounded-xl border border-teal-100 bg-teal-50 p-3 dark:border-teal-900 dark:bg-teal-950/50"
                  >

                    <LoadingStatus message="Analyzing document..." />

                    <SkeletonBlock className="h-2 w-full rounded-full" />

                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Extracting clinical information. Please wait.
                    </p>

                  </div>

                )}

                {uploadSuccess && (

                  <div
                    role="status"
                    className="space-y-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                  >

                    <div className="flex items-start gap-2">

                      <CheckCircle2 className="h-4 w-4 shrink-0" />

                      {uploadSuccess}

                    </div>

                    <Link
                      href="/dashboard/documents"
                      className="flex items-center gap-1 font-medium hover:underline"
                    >

                      View Documents

                      <ArrowUpRight className="h-3 w-3" />

                    </Link>

                  </div>

                )}

                {uploadError && (
                  <InlineError message={uploadError} />
                )}

              </CardContent>

            </Card>

            <ActionCard
              icon={Brain}
              title="Entity Extraction"
              description="Explore extracted clinical entities and categories."
              color="teal"
              route="/dashboard/entities"
            />

            <ActionCard
              icon={BarChart3}
              title="Analytics"
              description="Explore document and clinical data insights."
              color="purple"
              route="/dashboard/analytics"
            />

            <ActionCard
              icon={Database}
              title="EHR Integration"
              description="Explore and import synthetic FHIR patient records."
              color="orange"
              route="/dashboard/ehr"
            />

          </div>

        </section>

        {/* ACTIVITY AND QUICK EXTRACTION */}

        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-5">

          {/* PROCESSING HISTORY */}

          <Card className={`${CARD_STYLE} xl:col-span-3`}>

            <CardHeader>

              <div className="flex flex-wrap items-center justify-between gap-3">

                <SectionHeading
                  icon={Activity}
                  title="Processing Monitor"
                  description="Recent stored document history"
                />

                {logsLoading && (

                  <Loader2 className="h-5 w-5 text-teal-500 motion-safe:animate-spin" />

                )}

              </div>

            </CardHeader>

            <CardContent
              className="space-y-3"
              aria-busy={logsLoading || authLoading}
            >

              {logsLoading || authLoading ? (

                <ActivitySkeleton />

              ) : logsError ? (

                <ErrorState
                  message={logsError}
                  onRetry={fetchProcessingLogs}
                />

              ) : processingLogs.length === 0 ? (

                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-12 text-center dark:border-slate-700">

                  <Clock className="mb-3 h-8 w-8 text-slate-400" />

                  <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    No recent activity
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Upload a document or import an EHR record.
                  </p>

                </div>

              ) : (

                processingLogs.slice(0, 5).map((log) => (

                  <div
                    key={log.id}
                    className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 transition-colors hover:border-teal-200 dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-teal-800"
                  >

                    <div className="flex items-start gap-3">

                      <div
                        className={`shrink-0 rounded-xl p-3 ${
                          log.status === "error"
                            ? "bg-red-50 text-red-500 dark:bg-red-950"
                            : log.status === "processing"
                              ? colorMap.orange
                              : log.source === "ehr"
                                ? colorMap.teal
                                : colorMap.blue
                        }`}
                      >

                        {log.status === "error" ? (

                          <AlertCircle className="h-5 w-5" />

                        ) : log.status === "processing" ? (

                          <Activity className="h-5 w-5" />

                        ) : log.source === "ehr" ? (

                          <Database className="h-5 w-5" />

                        ) : (

                          <FileText className="h-5 w-5" />

                        )}

                      </div>

                      <div className="min-w-0 flex-1">

                        <p className="break-words text-sm font-medium text-slate-800 dark:text-slate-200">

                          {log.message}

                        </p>

                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">

                          Created: {formatDate(log.timestamp)}

                        </p>

                        <div className="mt-3 flex flex-wrap gap-2">

                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                              log.source === "ehr"
                                ? colorMap.teal
                                : colorMap.blue
                            }`}
                          >

                            {log.source === "ehr"
                              ? "EHR Record"
                              : log.source === "upload"
                                ? "Uploaded Report"
                                : "Clinical Document"}

                          </span>

                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                              log.status === "success"
                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                                : log.status === "error"
                                  ? "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-400"
                                  : colorMap.orange
                            }`}
                          >

                            {log.status === "success"
                              ? "Stored"
                              : formatLabel(log.status)}

                          </span>

                        </div>

                      </div>

                    </div>

                  </div>

                ))

              )}

              <Link
                href="/dashboard/documents"
                className="flex items-center justify-between rounded-xl bg-teal-50 p-4 text-sm font-medium text-teal-700 transition-colors hover:bg-teal-100 dark:bg-teal-950 dark:text-teal-400 dark:hover:bg-teal-900"
              >

                View All Documents

                <ArrowUpRight className="h-4 w-4" />

              </Link>

              <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">

                Timestamps represent document creation dates,
                not subsequent reanalysis events.

              </p>

            </CardContent>

          </Card>

          {/* QUICK EXTRACTION */}

          <Card
            id="quick-extraction"
            className={`${CARD_STYLE} scroll-mt-6 xl:col-span-2`}
          >

            <CardHeader>

              <SectionHeading
                icon={Zap}
                title="Quick Extraction"
                description="Extract entities and generate clinical summaries"
                color="purple"
              />

            </CardHeader>

            <CardContent className="space-y-4">

              <div className="flex flex-wrap items-center justify-between gap-2">

                <label
                  htmlFor="clinical-text"
                  className="text-sm font-medium text-slate-700 dark:text-slate-300"
                >

                  Clinical Text

                </label>

                <Button
                  variant="outline"
                  size="sm"
                  disabled={isExtracting}
                  onClick={loadSample}
                  className="rounded-lg text-xs"
                >

                  <ClipboardList className="mr-2 h-3.5 w-3.5" />

                  Try Sample

                </Button>

              </div>

              <Textarea
                id="clinical-text"
                placeholder="Enter clinical text, patient symptoms, diagnoses or medications..."
                value={quickText}
                maxLength={MAX_TEXT_LENGTH}
                disabled={isExtracting}
                onChange={(event) => {

                  setQuickText(event.target.value);

                  resetExtractionResults();

                }}
                className="min-h-[220px] resize-y rounded-xl border-slate-200 bg-slate-50 focus-visible:ring-teal-500 dark:border-slate-700 dark:bg-slate-950"
              />

              <div className="flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">

                <span>
                  Clinical text analysis
                </span>

                <span>
                  {quickText.length.toLocaleString()} /{" "}
                  {MAX_TEXT_LENGTH.toLocaleString()}
                </span>

              </div>

              {/* NEW EXTRACTION BUTTON */}

              <div className="flex items-stretch gap-2">

                <Button
                  onClick={handleQuickExtraction}
                  disabled={
                    isExtracting ||
                    !quickText.trim() ||
                    !token
                  }
                  className="h-auto min-h-10 flex-1 whitespace-normal rounded-xl bg-teal-600 py-3 text-xs text-white hover:bg-teal-700 sm:text-sm"
                >

                  {isExtracting ? (

                    <Loader2 className="mr-2 h-4 w-4 shrink-0 motion-safe:animate-spin" />

                  ) : (

                    <Sparkles className="mr-2 h-4 w-4 shrink-0" />

                  )}

                  {isExtracting
                    ? "Analyzing Clinical Text..."
                    : "Extract & Summarize"}

                </Button>

                <Button
                  variant="outline"
                  disabled={isExtracting}
                  onClick={clearExtraction}
                  aria-label="Clear clinical text and results"
                  className="h-auto rounded-xl"
                >

                  <Trash2 className="h-4 w-4" />

                </Button>

              </div>

              {extractionError && (

                <InlineError message={extractionError} />

              )}

              {/* EXTRACTION LOADING */}

              {isExtracting && (

                <div
                  role="status"
                  aria-busy="true"
                  className="space-y-4 rounded-xl border border-teal-100 bg-teal-50/50 p-4 dark:border-teal-900 dark:bg-teal-950/30"
                >

                  <div className="flex items-center gap-3">

                    <Loader2 className="h-5 w-5 shrink-0 text-teal-500 motion-safe:animate-spin" />

                    <div>

                      <p className="text-sm font-semibold text-teal-700 dark:text-teal-400">

                        Analyzing clinical text...

                      </p>

                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">

                        Extracting entities and organizing clinical information.

                      </p>

                    </div>

                  </div>

                  {[0, 1, 2].map((item) => (

                    <SkeletonBlock
                      key={item}
                      className="h-12 w-full"
                    />

                  ))}

                </div>

              )}

              {/* EXTRACTION RESULTS */}

              {extractionResult && (

                <div className="space-y-4">

                  <div
                    role="status"
                    className="rounded-xl border border-emerald-100 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950/40"
                  >

                    <div className="flex items-center gap-2">

                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />

                      <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">

                        Extraction Completed

                      </p>

                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-4">

                      <div>

                        <p className="text-3xl font-bold text-slate-900 dark:text-white">

                          {extractionResult.total_entities}

                        </p>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">

                          Extracted Entities

                        </p>

                      </div>

                      <div>

                        <p className="text-3xl font-bold text-slate-900 dark:text-white">

                          {
                            Object.keys(
                              extractionResult.category_breakdown
                            ).length
                          }

                        </p>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">

                          Categories

                        </p>

                      </div>

                    </div>

                  </div>

                  {/* NEW SUMMARY ACTION */}

                  {extractionResult.summary ? (

                    <div className="space-y-3 rounded-2xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-900 dark:bg-teal-950/40">

                      <div className="flex items-start gap-3">

                        <div className="shrink-0 rounded-xl bg-teal-100 p-2.5 dark:bg-teal-900">

                          <Sparkles className="h-5 w-5 text-teal-600 dark:text-teal-400" />

                        </div>

                        <div>

                          <p className="text-sm font-semibold text-teal-800 dark:text-teal-300">

                            Clinical Summary Ready

                          </p>

                          <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">

                            Review the structured clinical information
                            generated from your text.

                          </p>

                        </div>

                      </div>

                      <Button
                        onClick={viewClinicalSummary}
                        className="w-full rounded-xl bg-teal-600 text-white hover:bg-teal-700"
                      >

                        <Sparkles className="mr-2 h-4 w-4" />

                        View Clinical Summary

                        <ArrowDown className="ml-2 h-4 w-4" />

                      </Button>

                    </div>

                  ) : (

                    <div
                      role="status"
                      className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300"
                    >

                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />

                      <p>
                        Entities were extracted successfully, but the
                        clinical summary was not available in the API
                        response. Check the updated backend deployment.
                      </p>

                    </div>

                  )}

                  {extractionResult.total_entities > 0 ? (

                    <>

                      {/* RESULT FILTERS */}

                      <div className="flex flex-wrap gap-2">

                        <button
                          type="button"
                          aria-pressed={selectedCategory === "all"}
                          onClick={() =>
                            setSelectedCategory("all")
                          }
                          className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
                            selectedCategory === "all"
                              ? "border-teal-600 bg-teal-600 text-white"
                              : "border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300"
                          }`}
                        >

                          All ({extractionResult.total_entities})

                        </button>

                        {Object.entries(
                          extractionResult.category_breakdown
                        ).map(([label, count]) => (

                          <button
                            key={label}
                            type="button"
                            aria-pressed={selectedCategory === label}
                            onClick={() =>
                              setSelectedCategory(label)
                            }
                            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                              selectedCategory === label
                                ? "border-teal-600 bg-teal-600 text-white"
                                : "border-slate-200 text-slate-600 hover:border-teal-400 dark:border-slate-700 dark:text-slate-300"
                            }`}
                          >

                            {formatLabel(label)} ({count})

                          </button>

                        ))}

                      </div>

                      <div className="flex items-center justify-between gap-3">

                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">

                          Extracted Results

                        </h3>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={copyResults}
                          className="rounded-lg text-xs"
                        >

                          {copied ? (

                            <Check className="mr-2 h-3.5 w-3.5 text-emerald-500" />

                          ) : (

                            <Copy className="mr-2 h-3.5 w-3.5" />

                          )}

                          {copied ? "Copied" : "Copy All"}

                        </Button>

                      </div>

                      {copyError && (

                        <InlineError message={copyError} />

                      )}

                      {/* ENTITY LIST */}

                      <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">

                        {filteredEntities.map((entity, index) => (

                          <div
                            key={`${entity.label}-${index}`}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/50"
                          >

                            <p className="min-w-0 flex-1 break-words text-sm font-medium text-slate-800 dark:text-slate-200">

                              {entity.text}

                            </p>

                            <span
                              className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                                entityColors[
                                  entity.label.toUpperCase()
                                ] || colorMap.slate
                              }`}
                            >

                              {formatLabel(entity.label)}

                            </span>

                          </div>

                        ))}

                      </div>

                      <p className="text-xs text-slate-500 dark:text-slate-400">

                        Showing {filteredEntities.length} of{" "}
                        {extractionResult.total_entities} entities

                      </p>

                    </>

                  ) : (

                    <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center dark:border-slate-700">

                      <Brain className="mx-auto mb-3 h-8 w-8 text-slate-400" />

                      <p className="text-sm font-medium text-slate-700 dark:text-slate-300">

                        No clinical entities identified

                      </p>

                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">

                        Try entering more detailed clinical text.

                      </p>

                    </div>

                  )}

                </div>

              )}

              {/* QUICK EXTRACTION NOTICE */}

              <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-950">

                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-500" />

                <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">

                  Quick Extraction results and summaries are not
                  saved as documents in the database. Use document
                  upload to retain clinical records. Use synthetic
                  or de-identified information for demonstrations.

                </p>

              </div>

            </CardContent>

          </Card>

        </div>

        {/* NEW FULL-WIDTH CLINICAL SUMMARY */}

        {extractionResult?.summary && !isExtracting && (

          <section
            ref={summaryRef}
            id="clinical-summary"
            className="scroll-mt-6 space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500 motion-reduce:animate-none"
          >

            {/* SUMMARY HEADER */}

            <div className="flex flex-wrap items-center justify-between gap-4">

              <div className="flex items-center gap-3">

                <div className="shrink-0 rounded-2xl bg-teal-100 p-3 dark:bg-teal-950">

                  <Sparkles className="h-6 w-6 text-teal-600 dark:text-teal-400" />

                </div>

                <div>

                  <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">

                    Intelligent Clinical Summary

                  </h2>

                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">

                    Structured information generated from your clinical text.

                  </p>

                </div>

              </div>

              <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-400">

                <CheckCircle2 className="h-4 w-4" />

                Summary Generated

              </div>

            </div>

            {/* REUSABLE SUMMARY COMPONENT */}

            <ClinicalSummary
              summary={extractionResult.summary}
              filename="Quick_Clinical_Extraction"
            />

            {/* SUMMARY FOOTER */}

            <div className="flex items-start gap-3 rounded-xl border border-teal-100 bg-teal-50/50 p-4 dark:border-teal-900 dark:bg-teal-950/20">

              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-600 dark:text-teal-400" />

              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">

                This summary organizes extracted clinical mentions
                and is not a medical diagnosis. It is generated
                using the clinical NLP engine and has not been
                independently clinically validated.

              </p>

            </div>

          </section>

        )}

        {/* CLINICAL METHODOLOGY */}

        <section className="flex items-start gap-4 rounded-2xl border border-teal-100 bg-teal-50/60 p-5 dark:border-teal-900 dark:bg-teal-950/30">

          <div className="shrink-0 rounded-xl bg-teal-100 p-3 dark:bg-teal-900">

            <ShieldCheck className="h-6 w-6 text-teal-600 dark:text-teal-400" />

          </div>

          <div>

            <h3 className="text-sm font-semibold text-teal-800 dark:text-teal-300">

              Clinical Intelligence & Data Methodology

            </h3>

            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">

              Uploaded documents are analyzed using clinical NLP.
              EHR records use structured extraction from synthetic
              FHIR data. Clinical summaries organize extracted
              information using rule-based methods. Statistics
              represent stored entity counts, not unique patients
              or verified clinical outcomes. Extraction accuracy
              requires independent evaluation. This platform is
              intended for academic demonstration, not clinical
              decision-making.

            </p>

          </div>

        </section>

        {/* FOOTER */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">

          <p>
            Clinical NLP — Healthcare Intelligence Platform
          </p>

          <p>
            Powered by NLP & FHIR Interoperability
          </p>

        </div>

      </div>

    </main>
  );
}

/* ---------- SECTION HEADING ---------- */

function SectionHeading({
  icon: Icon,
  title,
  description,
  color = "teal",
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  color?: string;
}) {

  return (
    <div className="flex items-center gap-3">

      <div className={`shrink-0 rounded-xl p-3 ${colorMap[color]}`}>

        <Icon className="h-5 w-5" />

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

/* ---------- LOADING STATUS ---------- */

function LoadingStatus({
  message,
}: {
  message: string;
}) {

  return (
    <div
      role="status"
      className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-700 dark:bg-teal-950 dark:text-teal-400"
    >

      <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin" />

      {message}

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

/* ---------- ACTIVITY SKELETON ---------- */

function ActivitySkeleton() {

  return (
    <div role="status" className="space-y-3">

      {[0, 1, 2, 3].map((index) => (

        <div
          key={index}
          aria-hidden="true"
          className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50"
        >

          <SkeletonBlock className="h-11 w-11 shrink-0 rounded-xl" />

          <div className="min-w-0 flex-1 space-y-3">

            <SkeletonBlock className="h-4 w-4/5" />

            <SkeletonBlock className="h-3 w-2/5" />

            <div className="flex gap-2">

              <SkeletonBlock className="h-6 w-24 rounded-full" />

              <SkeletonBlock className="h-6 w-16 rounded-full" />

            </div>

          </div>

        </div>

      ))}

      <div className="flex items-center justify-center gap-2 py-3 text-xs font-medium text-teal-600 dark:text-teal-400">

        <Loader2 className="h-4 w-4 motion-safe:animate-spin" />

        Loading recent document history...

      </div>

    </div>
  );

}

/* ---------- INLINE ERROR ---------- */

function InlineError({
  message,
}: {
  message: string;
}) {

  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs leading-relaxed text-red-700 dark:bg-red-950 dark:text-red-400"
    >

      <AlertCircle className="h-4 w-4 shrink-0" />

      {message}

    </div>
  );

}

/* ---------- ERROR STATE ---------- */

function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {

  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-red-200 bg-red-50/70 p-8 text-center dark:border-red-900/60 dark:bg-red-950/20"
    >

      <AlertCircle className="h-8 w-8 text-red-500" />

      <p className="text-sm font-medium text-red-700 dark:text-red-400">

        {message}

      </p>

      <Button
        variant="outline"
        size="sm"
        onClick={onRetry}
        className="rounded-xl"
      >

        <RefreshCw className="mr-2 h-4 w-4" />

        Try Again

      </Button>

    </div>
  );

}

/* ---------- ACTION CARD ---------- */

function ActionCard({
  icon: Icon,
  title,
  description,
  color,
  route,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  color: string;
  route: string;
}) {

  return (
    <Link
      href={route}
      className="group block h-full"
    >

      <Card className={`${CARD_STYLE} flex h-full flex-col transition-all duration-300 hover:-translate-y-1 hover:border-teal-300 hover:shadow-lg dark:hover:border-teal-800`}>

        <CardHeader>

          <div className="mb-3 flex items-center justify-between">

            <div className={`rounded-xl p-3 ${colorMap[color]}`}>

              <Icon className="h-6 w-6" />

            </div>

            <ArrowUpRight className="h-5 w-5 text-slate-400 transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-teal-600" />

          </div>

          <CardTitle className="text-base">

            {title}

          </CardTitle>

          <CardDescription className="leading-relaxed">

            {description}

          </CardDescription>

        </CardHeader>

        <CardContent className="mt-auto">

          <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 transition-colors group-hover:bg-teal-50 group-hover:text-teal-700 dark:bg-slate-800 dark:text-slate-300 dark:group-hover:bg-teal-950 dark:group-hover:text-teal-400">

            Open Workspace

            <ArrowUpRight className="h-4 w-4" />

          </div>

        </CardContent>

      </Card>

    </Link>
  );

}

/* ---------- STATISTICS CARD ---------- */

function Stat({
  icon: Icon,
  label,
  value,
  description,
  color,
  loading = false,
}: {
  icon: LucideIcon;
  label: string;
  value: number | string;
  description: string;
  color: string;
  loading?: boolean;
}) {

  return (
    <Card
      aria-busy={loading}
      className={`${CARD_STYLE} group transition-all duration-300 hover:-translate-y-1 hover:shadow-lg`}
    >

      <CardContent className="p-5">

        <div className="flex items-center justify-between gap-3">

          <div className={`rounded-xl p-3 ${colorMap[color]}`}>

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

            {typeof value === "number"
              ? value.toLocaleString()
              : value}

          </p>

        )}

        <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-300">

          {label}

        </p>

        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">

          {description}

        </p>

      </CardContent>

    </Card>
  );

}

/* ---------- CLINICAL HIGHLIGHT CARD ---------- */

function ClinicalCard({
  icon: Icon,
  label,
  count,
  color,
  loading,
}: {
  icon: LucideIcon;
  label: string;
  count: number | string;
  color: string;
  loading: boolean;
}) {

  return (
    <Card className={`${CARD_STYLE} transition-all duration-300 hover:-translate-y-1 hover:shadow-md`}>

      <CardContent className="p-4">

        <div className={`inline-flex rounded-xl p-3 ${colorMap[color]}`}>

          <Icon className="h-5 w-5" />

        </div>

        {loading ? (

          <SkeletonBlock className="mt-4 h-9 w-16" />

        ) : (

          <p className="mt-4 text-3xl font-bold text-slate-900 dark:text-white">

            {typeof count === "number"
              ? count.toLocaleString()
              : count}

          </p>

        )}

        <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">

          {label}

        </p>

      </CardContent>

    </Card>
  );

}