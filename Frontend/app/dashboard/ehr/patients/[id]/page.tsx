
"use client";

import {
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

import {
  ArrowLeft,
  Activity,
  HeartPulse,
  UserRound,
  CalendarDays,
  Stethoscope,
  Pill,
  ClipboardList,
  FileText,
  ShieldCheck,
  RefreshCw,
  AlertCircle,
  FolderOpen,
  Download,
  LockKeyhole,
  ChevronRight,
  ChevronLeft,
  Fingerprint,
  Loader2,
  CheckCircle2,
  Brain,
  Database,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://clinical-document-analysis.onrender.com"
).replace(/\/+$/, "");

const PAGE_SIZE = 12;

interface Patient {
  id: string;
  name: string;
  gender: string;
  birth_date: string;
}

interface FHIRCode {
  text?: string;
  coding?: {
    display?: string;
    code?: string;
  }[];
}

interface ClinicalResource {
  id?: string;
  code?: FHIRCode;
  clinicalStatus?: FHIRCode;
  medicationCodeableConcept?: FHIRCode;
  medicationReference?: {
    display?: string;
  };
  valueQuantity?: {
    value?: number;
    unit?: string;
  };
  valueCodeableConcept?: FHIRCode;
  valueString?: string;
  valueBoolean?: boolean;
  valueInteger?: number;
  effectiveDateTime?: string;
  status?: string;
  period?: {
    start?: string;
    end?: string;
  };
  component?: {
    code?: FHIRCode;
    valueQuantity?: {
      value?: number;
      unit?: string;
    };
  }[];
}

interface PatientDetails {
  patient: Patient;
  conditions: ClinicalResource[];
  observations: ClinicalResource[];
  medications: ClinicalResource[];
  encounters: ClinicalResource[];
}

interface ImportResult {
  message: string;
  document_id: number;
  filename: string;
  patient_id: string;
  patient_name: string;
  total_entities: number;
  status: string;
}

const cardStyle =
  "min-w-0 rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/70";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

const tabs = [
  {
    key: "conditions",
    label: "Conditions",
    icon: Stethoscope,
  },
  {
    key: "medications",
    label: "Medications",
    icon: Pill,
  },
  {
    key: "observations",
    label: "Observations",
    icon: Activity,
  },
  {
    key: "encounters",
    label: "Encounters",
    icon: ClipboardList,
  },
] as const;

type TabKey = (typeof tabs)[number]["key"];

function codeText(code?: FHIRCode): string {
  return (
    code?.text ||
    code?.coding?.find((item) => item.display)?.display ||
    code?.coding?.find((item) => item.code)?.code ||
    "Not recorded"
  );
}

function formatDate(value?: string): string {
  if (!value || value === "Unknown") {
    return "Not recorded";
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      });
}

function observationValue(resource: ClinicalResource): string {
  if (resource.valueQuantity?.value !== undefined) {
    return `${resource.valueQuantity.value} ${
      resource.valueQuantity.unit || ""
    }`.trim();
  }

  if (resource.valueCodeableConcept) {
    return codeText(resource.valueCodeableConcept);
  }

  if (resource.valueBoolean !== undefined) {
    return resource.valueBoolean ? "Yes" : "No";
  }

  if (resource.valueInteger !== undefined) {
    return String(resource.valueInteger);
  }

  if (resource.component?.length) {
    return resource.component
      .map((component) => {
        const quantity = component.valueQuantity;

        if (quantity?.value === undefined) {
          return `${codeText(component.code)}: Not recorded`;
        }

        return `${codeText(component.code)}: ${
          quantity.value
        } ${quantity.unit || ""}`.trim();
      })
      .join(" | ");
  }

  return resource.valueString || "Not recorded";
}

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

function LoadingMessage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div
      role="status"
      className="flex items-center gap-3 rounded-xl border border-teal-100 bg-teal-50/70 p-4 dark:border-teal-900 dark:bg-teal-950/30"
    >
      <div className="rounded-xl bg-teal-100 p-2.5 dark:bg-teal-900">
        <Loader2 className="h-5 w-5 text-teal-600 motion-safe:animate-spin dark:text-teal-400" />
      </div>

      <div>
        <p className="text-sm font-semibold text-teal-700 dark:text-teal-400">
          {title}
        </p>

        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {description}
        </p>
      </div>
    </div>
  );
}

export default function PatientDetailsPage() {
  const params = useParams();

  const patientId =
    typeof params.id === "string" ? params.id : "";

  const {
    token,
    loading: authLoading,
  } = useAuth();

  const [details, setDetails] =
    useState<PatientDetails | null>(null);

  const [activeTab, setActiveTab] =
    useState<TabKey>("conditions");

  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [importing, setImporting] = useState(false);

  const [importError, setImportError] = useState("");

  const [importResult, setImportResult] =
    useState<ImportResult | null>(null);

  const importLock = useRef(false);

  const activePatient = useRef(patientId);

  const importSectionRef =
    useRef<HTMLElement | null>(null);

  const patientRequest =
    useRef<AbortController | null>(null);

  const loadPatient = useCallback(async () => {
    if (authLoading) return;

    patientRequest.current?.abort();

    const controller = new AbortController();
    patientRequest.current = controller;

    setRefreshing(true);
    setError("");

    try {
      if (!token) {
        throw new Error(
          "Your session is unavailable. Please sign in again."
        );
      }

      if (!patientId) {
        throw new Error("Invalid patient ID.");
      }

      const response = await fetch(
        `${API_URL}/api/ehr/patients/${encodeURIComponent(patientId)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
          cache: "no-store",
          signal: controller.signal,
        }
      );

      if (response.status === 401) {
        throw new Error(
          "Your session has expired. Please sign in again."
        );
      }

      if (!response.ok) {
        throw new Error(
          "Unable to retrieve this approved patient record."
        );
      }

      const data: PatientDetails = await response.json();

      if (!controller.signal.aborted) {
        setDetails(data);
      }
    } catch (err) {
      if (controller.signal.aborted) return;

      setDetails(null);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to retrieve clinical records."
      );
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [patientId, token, authLoading]);

  useEffect(() => {
    activePatient.current = patientId;

    setDetails(null);
    setLoading(true);
    setPage(1);
    setActiveTab("conditions");
    setImportResult(null);
    setImportError("");

    loadPatient();

    return () => {
      patientRequest.current?.abort();
    };
  }, [loadPatient, patientId]);

  // Import clinical records and process them using NLP.
  const handleImport = async () => {
    if (
      importLock.current ||
      importing ||
      importResult ||
      !details ||
      details.patient.id !== patientId
    ) {
      return;
    }

    if (!token) {
      setImportError(
        "Your session has expired. Please sign in again."
      );
      return;
    }

    const requestedPatient = patientId;

    importLock.current = true;

    setImporting(true);
    setImportError("");
    setImportResult(null);

    try {
      const response = await fetch(
        `${API_URL}/api/ehr/import`,
        {
          method: "POST",

          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            Accept: "application/json",
          },

          body: JSON.stringify({
            patient_id: requestedPatient,
          }),
        }
      );

      const data = await response.json().catch(() => null);

      if (response.status === 401) {
        throw new Error(
          "Your session has expired. Please sign in again."
        );
      }

      if (response.status === 413) {
        throw new Error(
          "The clinical record is too large to process."
        );
      }

      if (!response.ok) {
        throw new Error(
          typeof data?.detail === "string"
            ? data.detail
            : "Unable to import the clinical record."
        );
      }

      if (
        !data ||
        typeof data.document_id !== "number" ||
        typeof data.total_entities !== "number"
      ) {
        throw new Error(
          "The server returned an unexpected response. Check Documents before retrying."
        );
      }

      if (activePatient.current === requestedPatient) {
        setImportResult(data as ImportResult);
      }
    } catch (err) {
      if (activePatient.current === requestedPatient) {
        setImportError(
          err instanceof Error
            ? err.message
            : "Import could not be confirmed. Check Documents before retrying."
        );
      }
    } finally {
      importLock.current = false;
      setImporting(false);
    }
  };

  const scrollToImport = () => {
    importSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const isLoading = loading || authLoading;

  // Initial loading state
  if (isLoading) {
    return (
      <div
        role="status"
        aria-label="Loading patient details"
        className="mx-auto min-w-0 max-w-[1600px] space-y-6 p-4 sm:p-6 lg:p-8"
      >
        <div>
          <Link
            href="/dashboard/ehr"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-teal-600 dark:text-teal-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to EHR Integration
          </Link>

          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Patient Clinical Record
          </h1>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Retrieving synthetic clinical information.
          </p>
        </div>

        <LoadingMessage
          title="Loading patient record..."
          description="Retrieving approved synthetic healthcare resources."
        />

        <SkeletonBlock className="h-56 rounded-3xl" />

        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className={`${cardStyle} space-y-4 p-5`}
            >
              <div className="flex justify-between">
                <SkeletonBlock className="h-11 w-11" />

                <Loader2 className="h-4 w-4 text-teal-500 motion-safe:animate-spin" />
              </div>

              <SkeletonBlock className="h-4 w-24" />
              <SkeletonBlock className="h-9 w-16" />
              <SkeletonBlock className="h-3 w-28" />
            </div>
          ))}
        </div>

        <div className={`${cardStyle} space-y-5 p-6`}>
          <h2 className="font-semibold text-slate-900 dark:text-white">
            Clinical Information
          </h2>

          <LoadingMessage
            title="Loading clinical resources..."
            description="Preparing conditions, medications, observations and encounters."
          />

          <div className="grid gap-4 lg:grid-cols-2">
            {[1, 2, 3, 4].map((item) => (
              <SkeletonBlock
                key={item}
                className="h-32 rounded-2xl"
              />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 py-3">
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className="h-1.5 w-1.5 rounded-full bg-teal-500 motion-safe:animate-bounce"
              style={{
                animationDelay: `${index * 150}ms`,
              }}
            />
          ))}

          <span className="ml-2 text-xs text-slate-500">
            Loading clinical intelligence
          </span>
        </div>
      </div>
    );
  }

  // Error state
  if (
    error ||
    !details ||
    details.patient.id !== patientId
  ) {
    return (
      <div className="mx-auto max-w-[1600px] space-y-6 p-4 sm:p-6 lg:p-8">
        <Link
          href="/dashboard/ehr"
          className="inline-flex items-center gap-2 text-sm font-medium text-teal-600 dark:text-teal-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to EHR Integration
        </Link>

        <div
          className={`${cardStyle} flex flex-col items-center px-6 py-20 text-center`}
        >
          <div className="rounded-2xl bg-red-50 p-5 dark:bg-red-500/10">
            <AlertCircle className="h-10 w-10 text-red-500" />
          </div>

          <h2 className="mt-5 text-xl font-semibold text-slate-900 dark:text-white">
            Patient record unavailable
          </h2>

          <p className="mt-3 max-w-md text-sm text-slate-500 dark:text-slate-400">
            {error || "Unable to load this patient record."}
          </p>

          <button
            onClick={loadPatient}
            disabled={refreshing}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                refreshing ? "animate-spin" : ""
              }`}
            />

            {refreshing ? "Loading..." : "Try Again"}
          </button>
        </div>
      </div>
    );
  }

  const patient = details.patient;

  const metrics = [
    {
      label: "Conditions",
      count: details.conditions.length,
      icon: Stethoscope,
      color:
        "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400",
    },
    {
      label: "Medications",
      count: details.medications.length,
      icon: Pill,
      color:
        "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
    },
    {
      label: "Observations",
      count: details.observations.length,
      icon: Activity,
      color:
        "bg-teal-50 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400",
    },
    {
      label: "Encounters",
      count: details.encounters.length,
      icon: ClipboardList,
      color:
        "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
    },
  ];

  const totalResources = metrics.reduce(
    (sum, metric) => sum + metric.count,
    0
  );

  const resources = details[activeTab];

  const totalPages = Math.max(
    1,
    Math.ceil(resources.length / PAGE_SIZE)
  );

  const currentPage = Math.min(page, totalPages);

  const startIndex = (currentPage - 1) * PAGE_SIZE;

  const visibleResources = resources.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      transition={{ staggerChildren: 0.07 }}
      className="mx-auto w-full min-w-0 max-w-[1600px] space-y-6 p-4 sm:p-6 lg:p-8"
    >
      {/* Header */}

      <motion.div
        variants={fadeUp}
        className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center"
      >
        <div className="min-w-0">
          <Link
            href="/dashboard/ehr"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-teal-600 hover:text-teal-700 dark:text-teal-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to EHR Integration
          </Link>

          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            Dashboard

            <ChevronRight className="h-3 w-3" />

            EHR Integration

            <ChevronRight className="h-3 w-3" />

            <span className="text-teal-600 dark:text-teal-400">
              Patient Details
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Patient Clinical Record
          </h1>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Explore structured clinical information from the
            controlled synthetic FHIR dataset.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={loadPatient}
            disabled={refreshing || importing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:border-teal-300 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                refreshing ? "animate-spin" : ""
              }`}
            />

            {refreshing ? "Refreshing..." : "Refresh Record"}
          </button>

          <button
            onClick={scrollToImport}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-teal-700"
          >
            <Brain className="h-4 w-4" />
            Analyze Record
          </button>
        </div>
      </motion.div>

      {/* Patient Profile Banner */}

      <motion.section
        variants={fadeUp}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 p-6 text-white shadow-lg sm:p-8"
      >
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-teal-400/10 blur-3xl" />

        <div className="pointer-events-none absolute right-8 top-8 hidden h-48 w-48 rounded-full border border-white/5 lg:block" />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl border border-teal-400/20 bg-teal-400/10 text-2xl font-bold text-teal-300">
            {patient.name.slice(0, 2).toUpperCase()}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-teal-400/20 bg-teal-400/10 px-3 py-1 text-xs text-teal-300">
                <HeartPulse className="h-3.5 w-3.5" />
                FHIR Patient Record
              </span>

              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Synthetic Dataset
              </span>
            </div>

            <h2 className="mt-3 break-words text-2xl font-bold sm:text-3xl">
              {patient.name}
            </h2>

            <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
              <Fingerprint className="h-4 w-4 shrink-0" />

              <span className="break-all">
                {patient.id}
              </span>
            </div>
          </div>
        </div>

        <div className="relative mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Gender",
              value: patient.gender,
              icon: UserRound,
            },
            {
              label: "Date of Birth",
              value: formatDate(patient.birth_date),
              icon: CalendarDays,
            },
            {
              label: "Access Mode",
              value: "Read-only",
              icon: LockKeyhole,
            },
            {
              label: "Data Source",
              value: "Synthea FHIR",
              icon: Database,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="min-w-0 rounded-xl border border-white/10 bg-white/5 p-4"
            >
              <item.icon className="mb-3 h-5 w-5 text-teal-300" />

              <p className="text-xs text-slate-400">
                {item.label}
              </p>

              <p className="mt-1 break-words text-sm font-semibold capitalize">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Clinical Summary */}

      <motion.div
        variants={fadeUp}
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Clinical Overview
          </h2>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Summary of available clinical resources
          </p>
        </div>

        <span className="rounded-xl border border-teal-100 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-700 dark:border-teal-900 dark:bg-teal-950/40 dark:text-teal-400">
          {totalResources} total clinical resources
        </span>
      </motion.div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {metrics.map((metric) => (
          <motion.div
            key={metric.label}
            variants={fadeUp}
            whileHover={{ y: -4 }}
            className={`${cardStyle} p-4 sm:p-5`}
          >
            <div
              className={`inline-flex rounded-xl p-3 ${metric.color}`}
            >
              <metric.icon className="h-5 w-5" />
            </div>

            <p className="mt-4 break-words text-sm text-slate-500 dark:text-slate-400">
              {metric.label}
            </p>

            <h3 className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">
              {metric.count}
            </h3>

            <p className="mt-2 text-xs text-slate-400">
              Retrieved resources
            </p>
          </motion.div>
        ))}
      </div>

      {/* Clinical Records */}

      <motion.section
        variants={fadeUp}
        className={`${cardStyle} overflow-hidden`}
      >
        <div className="border-b border-slate-100 p-5 dark:border-slate-800 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-teal-50 p-3 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400">
              <ClipboardList className="h-5 w-5" />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900 dark:text-white">
                Clinical Information
              </h2>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Structured synthetic FHIR healthcare resources
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}

        <div className="flex flex-wrap gap-2 border-b border-slate-100 p-4 dark:border-slate-800">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => {
                setActiveTab(tab.key);
                setPage(1);
              }}
              aria-pressed={activeTab === tab.key}
              className={`inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition sm:px-4 ${
                activeTab === tab.key
                  ? "bg-teal-600 text-white shadow-sm"
                  : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              }`}
            >
              <tab.icon className="h-4 w-4" />

              {tab.label}

              <span className="rounded-md bg-black/5 px-1.5 py-0.5 text-xs dark:bg-white/10">
                {details[tab.key].length}
              </span>
            </button>
          ))}
        </div>

        {/* Resource Content */}

        <motion.div
          key={`${activeTab}-${currentPage}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="p-5 sm:p-6"
        >
          {resources.length === 0 ? (
            <div className="flex flex-col items-center py-12 text-center">
              <div className="rounded-2xl bg-slate-100 p-5 dark:bg-slate-800">
                <FolderOpen className="h-9 w-9 text-slate-400" />
              </div>

              <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">
                No {activeTab} retrieved
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                No matching resources were returned for this category.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {visibleResources.map((resource, index) => {
                let title = "";
                let subtitle = "";
                let value = "";

                if (activeTab === "conditions") {
                  title = codeText(resource.code);
                  subtitle = "Clinical condition";
                  value = codeText(resource.clinicalStatus);
                }

                if (activeTab === "medications") {
                  title = resource.medicationCodeableConcept
                    ? codeText(
                        resource.medicationCodeableConcept
                      )
                    : resource.medicationReference?.display ||
                      "Medication not recorded";

                  subtitle = "Medication request";

                  value = resource.status || "Not recorded";
                }

                if (activeTab === "observations") {
                  title = codeText(resource.code);

                  subtitle = formatDate(
                    resource.effectiveDateTime
                  );

                  value = observationValue(resource);
                }

                if (activeTab === "encounters") {
                  title = "Clinical Encounter";

                  subtitle = formatDate(
                    resource.period?.start
                  );

                  value = resource.status || "Not recorded";
                }

                return (
                  <motion.div
                    key={resource.id || startIndex + index}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: Math.min(index * 0.03, 0.3),
                    }}
                    className="min-w-0 rounded-2xl border border-slate-200 bg-slate-50/50 p-5 transition hover:border-teal-300 dark:border-slate-800 dark:bg-slate-950/40 dark:hover:border-teal-800"
                  >
                    <div className="flex items-start gap-3">
                      <div className="shrink-0 rounded-xl bg-teal-50 p-3 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400">
                        <FileText className="h-5 w-5" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="break-words text-sm font-semibold text-slate-900 dark:text-white">
                          {title}
                        </h3>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {subtitle}
                        </p>

                        <div className="mt-3 max-w-full break-words rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-700 dark:bg-teal-500/10 dark:text-teal-300">
                          {value}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Pagination */}

        {resources.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-100 px-5 py-4 dark:border-slate-800 sm:flex-row sm:px-6">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Showing {startIndex + 1}–
              {Math.min(
                startIndex + PAGE_SIZE,
                resources.length
              )}{" "}
              of {resources.length} records
            </p>

            {totalPages > 1 && (
              <div className="flex items-center gap-3">
                <button
                  aria-label="Previous page"
                  onClick={() =>
                    setPage(Math.max(1, currentPage - 1))
                  }
                  disabled={currentPage === 1}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-teal-400 hover:text-teal-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  aria-label="Next page"
                  onClick={() =>
                    setPage(
                      Math.min(totalPages, currentPage + 1)
                    )
                  }
                  disabled={currentPage === totalPages}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-teal-400 hover:text-teal-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </motion.section>

      {/* NLP Import Section */}

      <motion.section
        ref={importSectionRef}
        variants={fadeUp}
        aria-busy={importing}
        className={`${cardStyle} scroll-mt-6 overflow-hidden`}
      >
        <div className="border-b border-slate-100 bg-gradient-to-r from-teal-50/80 to-white p-6 dark:border-slate-800 dark:from-teal-950/30 dark:to-slate-900">
          <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
            <div className="flex items-start gap-4">
              <div className="shrink-0 rounded-2xl bg-teal-100 p-4 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400">
                <Brain className="h-7 w-7" />
              </div>

              <div className="min-w-0">
                <span className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-teal-600 dark:text-teal-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  NLP Clinical Intelligence
                </span>

                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Import and Analyze Clinical Record
                </h2>

                <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  Transform {totalResources} synthetic FHIR
                  clinical resources into a readable document
                  for NLP entity extraction and analysis.
                </p>
              </div>
            </div>

            <button
              onClick={handleImport}
              disabled={
                importing ||
                refreshing ||
                !!importResult ||
                totalResources === 0
              }
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {importing ? (
                <>
                  <Loader2 className="h-4 w-4 motion-safe:animate-spin" />
                  Processing Record...
                </>
              ) : importResult ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Import Completed
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  Import & Analyze
                </>
              )}
            </button>
          </div>
        </div>

        {/* Processing Workflow */}

        <div className="p-6">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                icon: Database,
                title: "FHIR Resources",
                description: "Read synthetic records",
              },
              {
                icon: FileText,
                title: "Document Generation",
                description: "Create clinical text",
              },
              {
                icon: Brain,
                title: "NLP Analysis",
                description: "Extract clinical entities",
              },
              {
                icon: ClipboardList,
                title: "Save Results",
                description: "Store processed document",
              },
            ].map((step) => (
              <div
                key={step.title}
                className="min-w-0 rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-950/30"
              >
                <step.icon className="mb-3 h-5 w-5 text-teal-600 dark:text-teal-400" />

                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {step.title}
                </h3>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          {/* Import Loading */}

          {importing && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 space-y-4"
            >
              <LoadingMessage
                title="Analyzing clinical record..."
                description="The backend is generating the document, extracting entities and saving the results. Please keep this page open."
              />

              <div className="clinical-shimmer h-2 overflow-hidden rounded-full bg-teal-100 dark:bg-teal-950" />

              <div className="flex items-center justify-center gap-2">
                {[0, 1, 2].map((index) => (
                  <span
                    key={index}
                    className="h-1.5 w-1.5 rounded-full bg-teal-500 motion-safe:animate-bounce"
                    style={{
                      animationDelay: `${index * 150}ms`,
                    }}
                  />
                ))}

                <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                  Clinical intelligence processing
                </span>
              </div>
            </motion.div>
          )}

          {/* Import Error */}

          {importError && (
            <motion.div
              role="alert"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/30"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />

              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-red-700 dark:text-red-400">
                  Import could not be confirmed
                </h3>

                <p className="mt-1 break-words text-xs text-red-600 dark:text-red-300">
                  {importError}
                </p>

                <p className="mt-2 text-xs text-red-600 dark:text-red-300">
                  Check Documents before retrying to avoid
                  creating a duplicate record.
                </p>

                <Link
                  href="/dashboard/documents"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-red-700 underline dark:text-red-300"
                >
                  Check Documents
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            </motion.div>
          )}

          {/* Import Success */}

          {importResult && (
            <motion.div
              role="status"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 rounded-2xl border border-teal-200 bg-teal-50/60 p-5 dark:border-teal-900 dark:bg-teal-950/30 sm:p-6"
            >
              <div className="flex items-start gap-3">
                <div className="shrink-0 rounded-xl bg-teal-100 p-3 dark:bg-teal-900">
                  <CheckCircle2 className="h-6 w-6 text-teal-600 dark:text-teal-400" />
                </div>

                <div className="min-w-0">
                  <h3 className="text-lg font-semibold text-teal-800 dark:text-teal-300">
                    Clinical Record Imported Successfully
                  </h3>

                  <p className="mt-1 text-sm text-teal-700/80 dark:text-teal-400/80">
                    The synthetic clinical document has been
                    processed and saved to your workspace.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-teal-100 bg-white/80 p-4 dark:border-teal-900 dark:bg-slate-900/60">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Document ID
                  </p>

                  <p className="mt-2 text-xl font-bold text-slate-900 dark:text-white">
                    #{importResult.document_id}
                  </p>
                </div>

                <div className="rounded-xl border border-teal-100 bg-white/80 p-4 dark:border-teal-900 dark:bg-slate-900/60">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Extracted Entities
                  </p>

                  <p className="mt-2 text-xl font-bold text-slate-900 dark:text-white">
                    {importResult.total_entities}
                  </p>
                </div>

                <div className="rounded-xl border border-teal-100 bg-white/80 p-4 dark:border-teal-900 dark:bg-slate-900/60">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Processing Status
                  </p>

                  <p className="mt-2 text-lg font-bold text-teal-600 dark:text-teal-400">
                    {importResult.status}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-3 rounded-xl border border-teal-100 bg-white/80 p-4 dark:border-teal-900 dark:bg-slate-900/60">
                <FileText className="mt-0.5 h-5 w-5 shrink-0 text-teal-600 dark:text-teal-400" />

                <div className="min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Generated Clinical Document
                  </p>

                  <p className="mt-1 break-all text-sm font-medium text-slate-900 dark:text-white">
                    {importResult.filename}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/dashboard/documents"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-teal-700"
                >
                  <FileText className="h-4 w-4" />
                  View Documents
                  <ArrowUpRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/dashboard/entities"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-teal-200 bg-white px-4 py-3 text-sm font-medium text-teal-700 hover:bg-teal-50 dark:border-teal-800 dark:bg-slate-900 dark:text-teal-400"
                >
                  <Brain className="h-4 w-4" />
                  View Entities
                </Link>

                <Link
                  href="/dashboard/ehr"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-teal-200 bg-white px-4 py-3 text-sm font-medium text-teal-700 hover:bg-teal-50 dark:border-teal-800 dark:bg-slate-900 dark:text-teal-400"
                >
                  <ClipboardList className="h-4 w-4" />
                  Import History
                </Link>
              </div>
            </motion.div>
          )}
        </div>
      </motion.section>

      {/* Responsible Use Notice */}

      <motion.div
        variants={fadeUp}
        className="flex items-start gap-3 rounded-2xl border border-teal-200/60 bg-teal-50/60 p-5 dark:border-teal-900/50 dark:bg-teal-950/20"
      >
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-600 dark:text-teal-400" />

        <div>
          <h3 className="text-sm font-semibold text-teal-800 dark:text-teal-300">
            Academic Demonstration
          </h3>

          <p className="mt-1 text-xs leading-relaxed text-teal-700/80 dark:text-teal-400/80">
            This patient record originates from a controlled
            synthetic Synthea FHIR dataset, not a live hospital
            EHR. NLP results may be incomplete or inaccurate
            and must not be used for clinical decision-making.
            Importing creates a document in your workspace
            without modifying the source FHIR records.
          </p>
        </div>
      </motion.div>

      {/* Footer */}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 py-4 text-xs text-slate-400 dark:border-slate-800">
        <span>
          Clinical NLP — Healthcare Intelligence Platform
        </span>

        <span>Synthetic FHIR Patient Record</span>
      </div>
    </motion.div>
  );
}
