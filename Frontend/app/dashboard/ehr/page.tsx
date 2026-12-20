
"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Database,
  HeartPulse,
  ShieldCheck,
  Users,
  FileText,
  RefreshCw,
  Search,
  History,
  Server,
  CheckCircle2,
  AlertCircle,
  WifiOff,
  FolderOpen,
  ChevronRight,
  LockKeyhole,
  Layers3,
} from "lucide-react";

const API_URL =
  "https://clinical-document-analysis.onrender.com";

interface FHIRStatus {
  connected: boolean;
  server: string;
  fhir_version: string | null;
  mode: string;
}

interface Patient {
  id: string;
  name: string;
  gender: string;
  birth_date: string;
}

interface ImportedDocument {
  id: number;
  filename: string;
  status: string;
  created_at: string;
}

interface PatientResponse {
  total: number;
  patients: Patient[];
}

interface HistoryResponse {
  total: number;
  documents: ImportedDocument[];
}

const cardStyle =
  "rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/70";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

async function fetchEHR<T>(
  endpoint: string,
  token: string
): Promise<T> {
  const response = await fetch(
    `${API_URL}/api/ehr/${endpoint}`,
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
      `Unable to retrieve ${endpoint}. Please try again.`
    );
  }

  return response.json();
}

export default function EHRPage() {
  const [status, setStatus] =
    useState<FHIRStatus | null>(null);

  const [patients, setPatients] =
    useState<Patient[]>([]);

  const [documents, setDocuments] =
    useState<ImportedDocument[]>([]);

  const [patientTotal, setPatientTotal] = useState(0);
  const [documentTotal, setDocumentTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [lastUpdated, setLastUpdated] =
    useState<string | null>(null);

  const loadData = useCallback(async () => {
    setRefreshing(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error(
          "Please sign in to access EHR integration."
        );
      }

      const [statusData, patientData, historyData] =
        await Promise.all([
          fetchEHR<FHIRStatus>("status", token),
          fetchEHR<PatientResponse>("patients", token),
          fetchEHR<HistoryResponse>("history", token),
        ]);

      setStatus(statusData);
      setPatients(patientData.patients);
      setDocuments(historyData.documents);
      setPatientTotal(patientData.total);
      setDocumentTotal(historyData.total);

      setLastUpdated(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the EHR service."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredPatients = patients.filter((patient) =>
    `${patient.name} ${patient.id} ${patient.gender}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const metrics = [
    {
      label: "FHIR Connection",
      value: status
        ? status.connected
          ? "Connected"
          : "Unavailable"
        : "Unknown",
      description: "External FHIR server",
      icon: Activity,
      color:
        "bg-teal-50 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400",
    },
    {
      label: "FHIR Version",
      value: status?.fhir_version || "—",
      description: "Interoperability standard",
      icon: Layers3,
      color:
        "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
    },
    {
      label: "Available Patients",
      value: patientTotal,
      description: "Approved patient records",
      icon: Users,
      color:
        "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
    },
    {
      label: "Import History",
      value: documentTotal,
      description: "Records in recent history",
      icon: FileText,
      color:
        "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
    },
  ];

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      transition={{ staggerChildren: 0.07 }}
      className="mx-auto max-w-[1600px] space-y-6 p-4 sm:p-6 lg:p-8"
    >
      {/* Page Header */}

      <motion.div
        variants={fadeUp}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            Dashboard
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-teal-600 dark:text-teal-400">
              EHR Integration
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            EHR Integration
          </h1>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Connect clinical records with intelligent NLP
            analysis.
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-teal-300 hover:text-teal-600 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
        >
          <RefreshCw
            className={`h-4 w-4 ${
              refreshing ? "animate-spin" : ""
            }`}
          />

          {refreshing ? "Refreshing..." : "Refresh Data"}
        </button>
      </motion.div>

      {/* Hero Banner */}

      <motion.div
        variants={fadeUp}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 p-6 text-white shadow-lg sm:p-8"
      >
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-teal-400/10 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-400/20 bg-teal-400/10 px-3 py-1.5 text-xs font-medium text-teal-300">
              <HeartPulse className="h-3.5 w-3.5" />
              Clinical Interoperability
            </div>

            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Connected healthcare.
              <span className="mt-1 block text-teal-300">
                Intelligent clinical insights.
              </span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300">
              Access approved electronic health records
              through the FHIR standard and transform
              clinical information into structured insights
              using natural language processing.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <span className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200">
                <ShieldCheck className="h-4 w-4 text-teal-300" />
                Authenticated Access
              </span>

              <span className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200">
                <LockKeyhole className="h-4 w-4 text-teal-300" />
                Read-only FHIR
              </span>

              <span className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200">
                <Database className="h-4 w-4 text-teal-300" />
                Synthetic Demo Data
              </span>
            </div>
          </div>

          <div className="min-w-[220px] rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-md">
            <Server className="mb-4 h-8 w-8 text-teal-300" />

            <p className="text-xs text-slate-400">
              Integration Status
            </p>

            <div className="mt-2 flex items-center gap-2">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  loading
                    ? "animate-pulse bg-amber-400"
                    : status?.connected && !error
                    ? "bg-emerald-400"
                    : "bg-slate-400"
                }`}
              />

              <span className="text-lg font-semibold">
                {loading
                  ? "Connecting..."
                  : error
                  ? "Status unknown"
                  : status?.connected
                  ? "Operational"
                  : "Unavailable"}
              </span>
            </div>

            <p className="mt-3 text-xs text-slate-400">
              {lastUpdated
                ? `Last checked at ${lastUpdated}`
                : "FHIR server monitoring"}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Error Message */}

      {error && (
        <motion.div
          variants={fadeUp}
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

          <div>
            <p className="font-semibold">
              Unable to refresh EHR data
            </p>
            <p className="mt-1">{error}</p>
          </div>
        </motion.div>
      )}

      {/* Metrics */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <motion.div
            key={metric.label}
            variants={fadeUp}
            whileHover={{ y: -4 }}
            className={`${cardStyle} p-5 transition-shadow hover:shadow-md`}
          >
            <div className="flex items-center justify-between">
              <div
                className={`rounded-xl p-3 ${metric.color}`}
              >
                <metric.icon className="h-5 w-5" />
              </div>

              <ArrowUpRight className="h-4 w-4 text-slate-400" />
            </div>

            <p className="mt-5 text-sm font-medium text-slate-500 dark:text-slate-400">
              {metric.label}
            </p>

            {loading ? (
              <div className="clinical-shimmer mt-2 h-8 w-28 rounded-lg bg-slate-200 dark:bg-slate-800" />
            ) : (
              <h3 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {error ? "—" : metric.value}
              </h3>
            )}

            <p className="mt-2 text-xs text-slate-400">
              {metric.description}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Server Details */}

      <motion.section
        variants={fadeUp}
        className={`${cardStyle} p-5 sm:p-6`}
      >
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-teal-50 p-3 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400">
            <Server className="h-5 w-5" />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
              FHIR Server Connection
            </h2>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              External healthcare interoperability service
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Server", status?.server || "—"],
            ["FHIR Version", status?.fhir_version || "—"],
            ["Access Mode", status?.mode || "—"],
            [
              "Connection",
              error || !status
                ? "Unknown"
                : status.connected
                ? "Connected"
                : "Unavailable",
            ],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/40"
            >
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {label}
              </p>

              <p className="mt-2 text-sm font-semibold capitalize text-slate-800 dark:text-slate-200">
                {loading || error ? "—" : value}
              </p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Patient Directory */}

      <motion.section
        variants={fadeUp}
        className={`${cardStyle} overflow-hidden`}
      >
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 dark:border-slate-800 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-teal-50 p-3 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400">
              <Users className="h-5 w-5" />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900 dark:text-white">
                Patient Directory
              </h2>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Browse approved FHIR patient records
              </p>
            </div>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patients..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 dark:border-slate-700 dark:bg-slate-950/50 dark:text-white"
            />
          </div>
        </div>

        {loading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="clinical-shimmer h-16 rounded-xl bg-slate-100 dark:bg-slate-800"
              />
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <WifiOff className="h-9 w-9 text-slate-400" />

            <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">
              Patient directory unavailable
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Refresh the page to try again.
            </p>
          </div>
        ) : filteredPatients.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <div className="rounded-2xl bg-teal-50 p-5 dark:bg-teal-500/10">
              <Users className="h-9 w-9 text-teal-600 dark:text-teal-400" />
            </div>

            <h3 className="mt-5 font-semibold text-slate-900 dark:text-white">
              {search
                ? "No matching patients"
                : "No approved patients available"}
            </h3>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              {search
                ? "Try searching with a different name or patient ID."
                : "Approved synthetic patient records will appear here once the FHIR dataset is configured."}
            </p>

            <button
              onClick={search ? () => setSearch("") : loadData}
              disabled={refreshing}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-teal-700 disabled:opacity-50"
            >
              <RefreshCw className="h-4 w-4" />

              {search ? "Clear Search" : "Refresh Patients"}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredPatients.map((patient) => (
              <div
                key={patient.id}
                className="flex flex-wrap items-center gap-4 p-5 transition hover:bg-slate-50 dark:hover:bg-slate-800/30"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-50 font-semibold text-teal-600 dark:bg-teal-500/10 dark:text-teal-400">
                  {patient.name.slice(0, 2).toUpperCase()}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    {patient.name}
                  </h3>

                  <p className="mt-1 break-all text-xs text-slate-500">
                    {patient.id}
                  </p>
                </div>

                <div className="text-sm capitalize text-slate-500">
                  {patient.gender}
                </div>

                <Link
  href={`/dashboard/ehr/patients/${encodeURIComponent(patient.id)}`}
  className="group inline-flex items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm font-medium text-teal-700 transition-all duration-300 hover:border-teal-600 hover:bg-teal-600 hover:text-white dark:border-teal-800 dark:bg-teal-500/10 dark:text-teal-400 dark:hover:bg-teal-600 dark:hover:text-white"
>
  View Details
  <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
</Link>
              </div>
            ))}
          </div>
        )}
      </motion.section>

      {/* Import History */}

      <motion.section
        variants={fadeUp}
        className={`${cardStyle} overflow-hidden`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5 dark:border-slate-800 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
              <History className="h-5 w-5" />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900 dark:text-white">
                Import History
              </h2>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Previously imported clinical records
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/documents"
            className="inline-flex items-center gap-2 text-sm font-medium text-teal-600 hover:text-teal-700 dark:text-teal-400"
          >
            View Documents
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3 p-6">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="clinical-shimmer h-14 rounded-xl bg-slate-100 dark:bg-slate-800"
              />
            ))}
          </div>
        ) : error ? (
          <p className="p-8 text-center text-sm text-slate-500">
            Unable to refresh import history.
          </p>
        ) : documents.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <div className="rounded-2xl bg-slate-100 p-5 dark:bg-slate-800">
              <FolderOpen className="h-8 w-8 text-slate-400" />
            </div>

            <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">
              No imported records yet
            </h3>

            <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              Your imported EHR clinical documents will
              appear here after processing.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {documents.map((document) => (
              <div
                key={document.id}
                className="flex flex-wrap items-center gap-4 p-5"
              >
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                  <FileText className="h-5 w-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="break-all text-sm font-medium text-slate-900 dark:text-white">
                    {document.filename}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {new Date(
                      document.created_at
                    ).toLocaleDateString()}
                  </p>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                    document.status === "Processed"
                      ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
                      : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                  }`}
                >
                  {document.status === "Processed" && (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}

                  {document.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </motion.section>

      {/* Integration Notice */}

      <motion.div
        variants={fadeUp}
        className="flex items-start gap-3 rounded-2xl border border-teal-200/60 bg-teal-50/60 p-5 dark:border-teal-900/50 dark:bg-teal-950/20"
      >
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-600 dark:text-teal-400" />

        <div>
          <h3 className="text-sm font-semibold text-teal-800 dark:text-teal-300">
            Responsible Clinical Data Access
          </h3>

          <p className="mt-1 text-xs leading-relaxed text-teal-700/80 dark:text-teal-400/80">
            This integration is intended for academic
            demonstrations using approved synthetic
            healthcare records. The external FHIR
            connection operates in read-only mode.
            It is not intended for clinical decision-making.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
