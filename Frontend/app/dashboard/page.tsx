
"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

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
  Users,
  CheckCircle2,
  Zap,
  Cloud,
  Eye,
  ArrowUpRight,
  ShieldCheck,
  Clock,
  AlertCircle,
  Sparkles,
  Loader2,
  RefreshCw,
  type LucideIcon,
} from "lucide-react";

/* ---------- TYPES ---------- */

interface ProcessingStats {
  documentsProcessed: number;
  entitiesExtracted: number;
  accuracy: number;
  activeIntegrations: number;
}

interface ProcessingLog {
  id: string;
  message: string;
  status: "success" | "error" | "processing";
  timestamp: string;
}

/* ---------- MAIN COMPONENT ---------- */

export default function HealthcareNLPDashboard() {
  const { user, token } = useAuth();

  const [stats, setStats] = useState<ProcessingStats | null>(null);
  const [processingLogs, setProcessingLogs] = useState<ProcessingLog[]>([]);

  const [statsLoading, setStatsLoading] = useState(true);
  const [logsLoading, setLogsLoading] = useState(true);

  const [statsError, setStatsError] = useState("");
  const [logsError, setLogsError] = useState("");

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState("");
  const [quickText, setQuickText] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  /* ---------- FETCH STATISTICS ---------- */

  const fetchDashboardStats = useCallback(async (signal?: AbortSignal) => {
    if (!token) return;

    setStatsLoading(true);
    setStatsError("");

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/dashboard/stats`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal,
        }
      );

      if (!res.ok) {
        throw new Error("Unable to fetch statistics");
      }

      const data = await res.json();

      if (!signal?.aborted) {
        setStats(data);
      }
    } catch (error) {
      if (!signal?.aborted) {
        console.error("Statistics error:", error);
        setStatsError("Unable to load dashboard statistics.");
      }
    } finally {
      if (!signal?.aborted) {
        setStatsLoading(false);
      }
    }
  }, [token]);

  /* ---------- FETCH PROCESSING LOGS ---------- */

  const fetchProcessingLogs = useCallback(async (signal?: AbortSignal) => {
    if (!token) return;

    setLogsLoading(true);
    setLogsError("");

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/dashboard/logs`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal,
        }
      );

      if (!res.ok) {
        throw new Error("Unable to fetch processing logs");
      }

      const data = await res.json();

      if (!signal?.aborted) {
        setProcessingLogs(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      if (!signal?.aborted) {
        console.error("Processing logs error:", error);
        setLogsError("Unable to load recent processing activity.");
      }
    } finally {
      if (!signal?.aborted) {
        setLogsLoading(false);
      }
    }
  }, [token]);

  /* ---------- INITIAL DATA LOADING ---------- */

  useEffect(() => {
    if (!user || !token) return;

    const controller = new AbortController();

    fetchDashboardStats(controller.signal);
    fetchProcessingLogs(controller.signal);

    return () => controller.abort();
  }, [user, token, fetchDashboardStats, fetchProcessingLogs]);

  /* ---------- REFRESH DASHBOARD ---------- */

  const refreshDashboard = async () => {
    await Promise.all([
      fetchDashboardStats(),
      fetchProcessingLogs(),
    ]);
  };

  /* ---------- UPLOAD HANDLER ---------- */

  const handleUploadDocuments = async () => {
    if (isProcessing || !token) return;

    if (!uploadedFile) {
      fileInputRef.current?.click();
      return;
    }

    setIsProcessing(true);
    setUploadError("");
    setUploadSuccess("");

    try {
      const formData = new FormData();
      formData.append("file", uploadedFile);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/upload`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      if (!res.ok) {
        throw new Error("Document processing failed");
      }

      setUploadSuccess("Document request completed successfully.");
      setUploadedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await refreshDashboard();
    } catch (error) {
      console.error("Upload error:", error);
      setUploadError(
        "Unable to process your document. Please try again."
      );
    } finally {
      setIsProcessing(false);
    }
  };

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
              Manage your clinical documentation and insights.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              onClick={refreshDashboard}
              disabled={statsLoading || logsLoading || isProcessing || !token}
              className="rounded-xl border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            >
              <RefreshCw
                className={`mr-2 h-4 w-4 ${
                  statsLoading || logsLoading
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

        {/* WELCOME SECTION */}

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-700 p-7 text-white shadow-lg md:p-10">
          <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -bottom-32 -right-8 h-80 w-80 rounded-full border border-white/10" />

          <div className="relative z-10">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium">
              <Sparkles className="h-4 w-4 text-teal-300" />
              AI-Powered Clinical Intelligence
            </div>

            <h2 className="text-2xl font-bold tracking-tight md:text-4xl">
              Welcome back, {user?.name?.split(" ")[0] || "User"}!
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-teal-100/80 md:text-base">
              Transform unstructured clinical documents into meaningful
              healthcare insights with intelligent natural language processing.
            </p>

            <Button
              onClick={handleUploadDocuments}
              disabled={isProcessing || !token}
              className="mt-6 rounded-xl bg-white text-teal-900 hover:bg-teal-50"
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
          </div>
        </section>

        {/* STATISTICS */}

        <section className="space-y-4" aria-busy={statsLoading}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                System Overview
              </h2>

              <p className="text-sm text-slate-500 dark:text-slate-400">
                Monitor your clinical processing performance.
              </p>
            </div>

            {statsLoading && (
              <LoadingStatus message="Fetching statistics..." />
            )}
          </div>

          {statsError && !statsLoading ? (
            <ErrorState
              message={statsError}
              onRetry={() => fetchDashboardStats()}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Stat
                icon={FileText}
                label="Documents Processed"
                value={stats?.documentsProcessed ?? "—"}
                color="blue"
                loading={statsLoading}
              />

              <Stat
                icon={Brain}
                label="Entities Extracted"
                value={stats?.entitiesExtracted ?? "—"}
                color="teal"
                loading={statsLoading}
              />

              <Stat
                icon={CheckCircle2}
                label="Extraction Accuracy"
                value={stats?.accuracy ?? "—"}
                suffix={stats?.accuracy != null ? "%" : ""}
                color="purple"
                loading={statsLoading}
              />

              <Stat
                icon={Users}
                label="Active Integrations"
                value={stats?.activeIntegrations ?? "—"}
                color="orange"
                loading={statsLoading}
              />
            </div>
          )}
        </section>

        {/* QUICK ACTIONS */}

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Quick Actions
            </h2>

            <p className="text-sm text-slate-500 dark:text-slate-400">
              Access your clinical intelligence tools.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <UploadCard
              uploadedFile={uploadedFile}
              isProcessing={isProcessing}
              uploadError={uploadError}
              uploadSuccess={uploadSuccess}
              fileInputRef={fileInputRef}
              onFileChange={(e) => {
                setUploadedFile(e.target.files?.[0] || null);
                setUploadError("");
                setUploadSuccess("");
              }}
              onUploadClick={handleUploadDocuments}
              disabled={!token}
            />

            <ActionCard
              icon={Brain}
              title="Entity Extraction"
              description="Identify meaningful clinical entities."
              color="teal"
              route="/dashboard/entities"
            />

            <ActionCard
              icon={BarChart3}
              title="Analytics"
              description="Explore clinical data and insights."
              color="purple"
              route="/dashboard/analytics"
            />

            <ActionCard
              icon={Cloud}
              title="EHR Integration"
              description="Access electronic health record integrations."
              color="orange"
              route="/dashboard/ehr"
            />
          </div>
        </section>

        {/* ACTIVITY AND EXTRACTION */}

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">

          {/* PROCESSING MONITOR */}

          <Card className="rounded-2xl border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 xl:col-span-3">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-teal-50 p-3 dark:bg-teal-950">
                    <Activity className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                  </div>

                  <div>
                    <CardTitle className="text-lg">
                      Processing Monitor
                    </CardTitle>

                    <CardDescription className="mt-1">
                      Recent document processing activity
                    </CardDescription>
                  </div>
                </div>

                {logsLoading && (
                  <Loader2 className="h-5 w-5 text-teal-500 motion-safe:animate-spin" />
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-3" aria-busy={logsLoading}>
              {logsLoading ? (
                <ActivitySkeleton />
              ) : logsError ? (
                <ErrorState
                  message={logsError}
                  onRetry={() => fetchProcessingLogs()}
                />
              ) : processingLogs.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-12 dark:border-slate-700">
                  <Clock className="mb-3 h-8 w-8 text-slate-400" />

                  <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    No recent activity
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Upload a document to get started.
                  </p>
                </div>
              ) : (
                processingLogs.slice(0, 5).map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 transition-colors hover:border-teal-200 dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-teal-800"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`shrink-0 rounded-xl p-2.5 ${
                          log.status === "success"
                            ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400"
                            : log.status === "error"
                            ? "bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400"
                            : "bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400"
                        }`}
                      >
                        {log.status === "success" ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : log.status === "error" ? (
                          <AlertCircle className="h-4 w-4" />
                        ) : (
                          <Activity className="h-4 w-4 motion-safe:animate-pulse" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="break-words text-sm font-medium text-slate-800 dark:text-slate-200">
                          {log.message}
                        </p>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {new Date(
                            /(?:Z|[+-]\d{2}:?\d{2})$/i.test(log.timestamp)
                              ? log.timestamp
                              : log.timestamp + "Z"
                          ).toLocaleString("en-IN", {
                            hour: "numeric",
                            minute: "numeric",
                            hour12: true,
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium capitalize ${
                        log.status === "success"
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                          : log.status === "error"
                          ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400"
                          : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400"
                      }`}
                    >
                      {log.status}
                    </span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* QUICK EXTRACTION */}

          <Card className="rounded-2xl border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 xl:col-span-2">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-purple-50 p-3 dark:bg-purple-950">
                  <Zap className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>

                <div>
                  <CardTitle className="text-lg">
                    Quick Extraction
                  </CardTitle>

                  <CardDescription className="mt-1">
                    Clinical text analysis
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <Textarea
                placeholder="Enter clinical text here..."
                value={quickText}
                onChange={(e) => setQuickText(e.target.value)}
                className="min-h-[180px] resize-y rounded-xl border-slate-200 bg-slate-50 focus-visible:ring-teal-500 dark:border-slate-700 dark:bg-slate-950"
              />

              <div className="flex justify-end text-xs text-slate-400">
                {quickText.length} characters
              </div>

              <Button className="w-full rounded-xl bg-teal-600 text-white hover:bg-teal-700">
                <Eye className="mr-2 h-4 w-4" />
                Extract Entities
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* FOOTER */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <p>Clinical NLP — Healthcare Intelligence Platform</p>
          <p>Powered by Natural Language Processing</p>
        </div>
      </div>
    </main>
  );
}

/* ---------- COLOR STYLES ---------- */

const colorMap: Record<string, string> = {
  blue: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400",
  teal: "bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400",
  purple: "bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400",
  orange: "bg-orange-50 text-orange-600 dark:bg-orange-950 dark:text-orange-400",
};

/* ---------- LOADING STATUS ---------- */

function LoadingStatus({ message }: { message: string }) {
  return (
    <div
      role="status"
      className="inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-700 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-400"
    >
      <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin" />
      {message}
    </div>
  );
}

/* ---------- SKELETON COMPONENT ---------- */

function SkeletonBlock({ className = "" }: { className?: string }) {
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
          className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50"
        >
          <SkeletonBlock className="h-10 w-10 shrink-0 rounded-xl" />

          <div className="min-w-0 flex-1 space-y-2">
            <SkeletonBlock className="h-3 w-4/5" />
            <SkeletonBlock className="h-2.5 w-2/5" />
          </div>

          <SkeletonBlock className="h-6 w-16 shrink-0 rounded-full" />
        </div>
      ))}

      <div className="flex items-center justify-center gap-2 py-3 text-xs font-medium text-teal-600 dark:text-teal-400">
        <Loader2 className="h-4 w-4 motion-safe:animate-spin" />
        Loading recent processing activity...
      </div>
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

      <p className="text-xs text-slate-500 dark:text-slate-400">
        Please check your connection and try again.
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

/* ---------- UPLOAD CARD ---------- */

interface UploadCardProps {
  uploadedFile: File | null;
  isProcessing: boolean;
  uploadError: string;
  uploadSuccess: string;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onUploadClick: () => void;
  disabled: boolean;
}

function UploadCard({
  uploadedFile,
  isProcessing,
  uploadError,
  uploadSuccess,
  fileInputRef,
  onFileChange,
  onUploadClick,
  disabled,
}: UploadCardProps) {
  return (
    <Card className="h-full rounded-2xl border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
      <CardHeader>
        <div className="mb-3 w-fit rounded-xl bg-blue-50 p-3 dark:bg-blue-950">
          <Upload className="h-6 w-6 text-blue-600 dark:text-blue-400" />
        </div>

        <CardTitle className="text-base">
          Upload Documents
        </CardTitle>

        <CardDescription className="leading-relaxed">
          Process clinical documents. PDF, TXT and JSON.
        </CardDescription>
      </CardHeader>

      <CardContent className="mt-auto space-y-3">
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={onFileChange}
          disabled={isProcessing}
        />

        <Button
          className="w-full rounded-xl bg-teal-600 text-white hover:bg-teal-700"
          onClick={onUploadClick}
          disabled={isProcessing || disabled}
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
          <p className="truncate rounded-lg bg-slate-50 p-2 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-300">
            Selected: {uploadedFile.name}
          </p>
        )}

        {isProcessing && (
          <div
            role="status"
            className="space-y-3 rounded-xl border border-teal-100 bg-teal-50 p-3 dark:border-teal-900 dark:bg-teal-950/50"
          >
            <div className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 shrink-0 text-teal-600 motion-safe:animate-spin dark:text-teal-400" />

              <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
                Processing your document...
              </p>
            </div>

            <div className="clinical-shimmer h-2 w-full rounded-full" />

            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Please wait while your request completes.
            </p>
          </div>
        )}

        {uploadSuccess && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {uploadSuccess}
          </div>
        )}

        {uploadError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-700 dark:bg-red-950 dark:text-red-400"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            {uploadError}
          </div>
        )}
      </CardContent>
    </Card>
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
    <Link href={route} className="group block h-full">
      <Card className="h-full rounded-2xl border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-teal-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-800">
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
  suffix = "",
  color,
  loading = false,
}: {
  icon: LucideIcon;
  label: string;
  value: number | string;
  suffix?: string;
  color: string;
  loading?: boolean;
}) {
  return (
    <Card
      aria-busy={loading}
      className="rounded-2xl border-slate-200 bg-white shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
    >
      <CardContent>
        <div className="flex items-center justify-between gap-3">
          <div className={`rounded-xl p-3 ${colorMap[color]}`}>
            <Icon className="h-5 w-5" />
          </div>

          {loading ? (
            <Loader2 className="h-4 w-4 text-teal-500 motion-safe:animate-spin" />
          ) : (
            <Activity className="h-4 w-4 text-slate-300 dark:text-slate-600" />
          )}
        </div>

        {loading ? (
          <div className="mt-5 flex h-9 items-center">
            <SkeletonBlock className="h-8 w-24" />
          </div>
        ) : (
          <p className="mt-5 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {value}
            {suffix}
          </p>
        )}

        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {label}
        </p>
      </CardContent>
    </Card>
  );
}
