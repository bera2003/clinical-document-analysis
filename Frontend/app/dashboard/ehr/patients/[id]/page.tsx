
"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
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
  Fingerprint,
} from "lucide-react";

const API_URL =
  "https://clinical-document-analysis.onrender.com";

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
  effectiveDateTime?: string;
  status?: string;
  period?: {
    start?: string;
    end?: string;
  };
}

interface PatientDetails {
  patient: Patient;
  conditions: ClinicalResource[];
  observations: ClinicalResource[];
  medications: ClinicalResource[];
  encounters: ClinicalResource[];
}

const cardStyle =
  "rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/70";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

const tabs = [
  { key: "conditions", label: "Conditions", icon: Stethoscope },
  { key: "medications", label: "Medications", icon: Pill },
  { key: "observations", label: "Observations", icon: Activity },
  { key: "encounters", label: "Encounters", icon: ClipboardList },
] as const;

type TabKey = (typeof tabs)[number]["key"];

function codeText(code?: FHIRCode): string {
  return (
    code?.text ||
    code?.coding?.find((item) => item.display)?.display ||
    "Not recorded"
  );
}

function formatDate(value?: string): string {
  if (!value || value === "Unknown") return "Not recorded";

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

function observationValue(resource: ClinicalResource) {
  if (resource.valueQuantity?.value !== undefined) {
    return `${resource.valueQuantity.value} ${
      resource.valueQuantity.unit || ""
    }`.trim();
  }

  if (resource.valueCodeableConcept) {
    return codeText(resource.valueCodeableConcept);
  }

  return resource.valueString || "Not recorded";
}

export default function PatientDetailsPage() {
  const params = useParams();
  const patientId =
    typeof params.id === "string" ? params.id : "";

  const [details, setDetails] =
    useState<PatientDetails | null>(null);

  const [activeTab, setActiveTab] =
    useState<TabKey>("conditions");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadPatient = useCallback(async () => {
    setRefreshing(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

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
      setDetails(data);
    } catch (err) {
      setDetails(null);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to retrieve clinical records."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [patientId]);

  useEffect(() => {
    loadPatient();
  }, [loadPatient]);

  if (loading) {
    return (
      <div
        role="status"
        aria-label="Loading patient details"
        className="mx-auto max-w-[1600px] space-y-6 p-4 sm:p-6 lg:p-8"
      >
        <div className="clinical-shimmer h-5 w-40 rounded-lg bg-slate-200 dark:bg-slate-800" />

        <div className="clinical-shimmer h-56 rounded-3xl bg-slate-200 dark:bg-slate-800" />

        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="clinical-shimmer h-32 rounded-2xl bg-slate-200 dark:bg-slate-800"
            />
          ))}
        </div>

        <div className="clinical-shimmer h-80 rounded-2xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  if (error || !details) {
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
            {error}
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
            Try Again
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
      color: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400",
    },
    {
      label: "Medications",
      count: details.medications.length,
      icon: Pill,
      color: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
    },
    {
      label: "Observations",
      count: details.observations.length,
      icon: Activity,
      color: "bg-teal-50 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400",
    },
    {
      label: "Encounters",
      count: details.encounters.length,
      icon: ClipboardList,
      color: "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
    },
  ];

  const resources = details[activeTab];

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      transition={{ staggerChildren: 0.07 }}
      className="mx-auto max-w-[1600px] space-y-6 p-4 sm:p-6 lg:p-8"
    >
      {/* Header */}
      <motion.div
        variants={fadeUp}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div>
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
            Explore structured clinical information retrieved through FHIR.
          </p>
        </div>

        <button
          onClick={loadPatient}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:border-teal-300 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
        >
          <RefreshCw
            className={`h-4 w-4 ${
              refreshing ? "animate-spin" : ""
            }`}
          />
          {refreshing ? "Refreshing..." : "Refresh Record"}
        </button>
      </motion.div>

      {/* Patient Profile Banner */}
      <motion.section
        variants={fadeUp}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 p-6 text-white shadow-lg sm:p-8"
      >
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-teal-400/10 blur-3xl" />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl border border-teal-400/20 bg-teal-400/10 text-2xl font-bold text-teal-300">
            {patient.name.slice(0, 2).toUpperCase()}
          </div>

          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-400/20 bg-teal-400/10 px-3 py-1 text-xs text-teal-300">
              <HeartPulse className="h-3.5 w-3.5" />
              FHIR Patient Record
            </span>

            <h2 className="mt-3 break-words text-2xl font-bold sm:text-3xl">
              {patient.name}
            </h2>

            <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
              <Fingerprint className="h-4 w-4 shrink-0" />
              <span className="break-all">{patient.id}</span>
            </div>
          </div>
        </div>

        <div className="relative mt-7 grid gap-3 sm:grid-cols-3">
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
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-white/10 bg-white/5 p-4"
            >
              <item.icon className="mb-3 h-5 w-5 text-teal-300" />

              <p className="text-xs text-slate-400">
                {item.label}
              </p>

              <p className="mt-1 text-sm font-semibold capitalize">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Clinical Summary */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {metrics.map((metric) => (
          <motion.div
            key={metric.label}
            variants={fadeUp}
            whileHover={{ y: -4 }}
            className={`${cardStyle} p-5`}
          >
            <div className={`inline-flex rounded-xl p-3 ${metric.color}`}>
              <metric.icon className="h-5 w-5" />
            </div>

            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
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
                Structured FHIR healthcare resources
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-100 p-4 dark:border-slate-800">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              aria-pressed={activeTab === tab.key}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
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
          key={activeTab}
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
              {resources.map((resource, index) => {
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
                    ? codeText(resource.medicationCodeableConcept)
                    : resource.medicationReference?.display ||
                      "Medication not recorded";

                  subtitle = "Medication request";
                  value = resource.status || "Unknown";
                }

                if (activeTab === "observations") {
                  title = codeText(resource.code);
                  subtitle = formatDate(resource.effectiveDateTime);
                  value = observationValue(resource);
                }

                if (activeTab === "encounters") {
                  title = "Clinical Encounter";
                  subtitle = formatDate(resource.period?.start);
                  value = resource.status || "Unknown";
                }

                return (
                  <motion.div
                    key={resource.id || index}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: Math.min(index * 0.03, 0.3),
                    }}
                    className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 transition hover:border-teal-300 dark:border-slate-800 dark:bg-slate-950/40 dark:hover:border-teal-800"
                  >
                    <div className="flex items-start gap-3">
                      <div className="rounded-xl bg-teal-50 p-3 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400">
                        <FileText className="h-5 w-5" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="break-words text-sm font-semibold text-slate-900 dark:text-white">
                          {title}
                        </h3>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {subtitle}
                        </p>

                        <div className="mt-3 inline-flex break-words rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-700 dark:bg-teal-500/10 dark:text-teal-300">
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
      </motion.section>

      {/* NLP Import Section */}
      <motion.section
        variants={fadeUp}
        className={`${cardStyle} p-6`}
      >
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <div className="rounded-2xl bg-teal-50 p-4 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400">
              <Download className="h-6 w-6" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Import and Analyze Clinical Record
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                Transform structured FHIR information into a clinical
                document for NLP entity extraction and analysis.
              </p>

              <p className="mt-3 text-xs font-medium text-amber-600 dark:text-amber-400">
                Import will be enabled after dataset approval.
              </p>
            </div>
          </div>

          <button
            disabled
            className="inline-flex shrink-0 cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-medium text-white opacity-50"
          >
            <LockKeyhole className="h-4 w-4" />
            Import & Analyze
          </button>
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
            Intended for approved synthetic healthcare records.
            Retrieved resources may be incomplete and must not be
            used for clinical decision-making.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}