"use client";

import React, { useState, useEffect, useRef } from "react";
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
import { Progress } from "@/components/ui/progress";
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

  const [stats, setStats] =
    useState<ProcessingStats | null>(null);

  const [processingLogs, setProcessingLogs] =
    useState<ProcessingLog[]>([]);

  const [uploadedFile, setUploadedFile] =
    useState<File | null>(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [quickText, setQuickText] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  /* ---------- API ---------- */

  const fetchDashboardStats = async () => {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/dashboard/stats`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    setStats(await res.json());
  };

  const fetchProcessingLogs = async () => {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/dashboard/logs`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const data = await res.json();
    setProcessingLogs(Array.isArray(data) ? data : []);
  };

  useEffect(() => {
    if (!user) return;

    fetchDashboardStats();
    fetchProcessingLogs();
  }, [user]);

  /* ---------- UPLOAD HANDLER ---------- */

  const handleUploadDocuments = async () => {
    if (!uploadedFile) {
      fileInputRef.current?.click();
      return;
    }

    setIsProcessing(true);
    setProgress(0);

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

    if (res.ok) {
      const interval = setInterval(() => {
        setProgress((p) => {
          if (p >= 100) {
            clearInterval(interval);
            setIsProcessing(false);
            setUploadedFile(null);
            fetchDashboardStats();
            fetchProcessingLogs();
            return 100;
          }

          return p + 20;
        });
      }, 400);
    } else {
      setIsProcessing(false);
    }
  };

  /* ---------- DASHBOARD UI ---------- */

  return (
    <main className="min-h-screen bg-slate-50/80 dark:bg-slate-950 p-4 md:p-8 transition-colors duration-300">

      <div className="max-w-[1600px] mx-auto space-y-8">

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

          <div className="flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-4 py-2 text-xs font-medium text-teal-700 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-400">
            <ShieldCheck className="h-4 w-4" />
            Clinical Workspace
          </div>

        </div>

        {/* WELCOME SECTION */}

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-700 p-7 md:p-10 text-white shadow-lg">

          <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full border border-white/10" />

          <div className="absolute -right-8 -bottom-32 h-80 w-80 rounded-full border border-white/10" />

          <div className="relative z-10">

            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium">
              <Sparkles className="h-4 w-4 text-teal-300" />
              AI-Powered Clinical Intelligence
            </div>

            <h2 className="text-2xl md:text-4xl font-bold tracking-tight">
              Welcome back, {user?.name?.split(" ")[0] || "User"}!
            </h2>

            <p className="mt-3 max-w-xl text-sm md:text-base leading-relaxed text-teal-100/80">
              Transform unstructured clinical documents into meaningful
              healthcare insights with intelligent natural language processing.
            </p>

            <Button
              onClick={handleUploadDocuments}
              disabled={isProcessing}
              className="mt-6 bg-white text-teal-900 hover:bg-teal-50 rounded-xl"
            >
              <Upload className="mr-2 h-4 w-4" />
              {isProcessing
                ? "Processing..."
                : uploadedFile
                ? "Process File"
                : "Upload Document"}
            </Button>

          </div>

        </section>

        {/* STATISTICS */}

        <section className="space-y-4">

          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              System Overview
            </h2>

            <p className="text-sm text-slate-500 dark:text-slate-400">
              Monitor your clinical processing performance.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

            <Stat
              icon={FileText}
              label="Documents Processed"
              value={stats?.documentsProcessed ?? "—"}
              color="blue"
            />

            <Stat
              icon={Brain}
              label="Entities Extracted"
              value={stats?.entitiesExtracted ?? "—"}
              color="teal"
            />

            <Stat
              icon={CheckCircle2}
              label="Extraction Accuracy"
              value={stats?.accuracy ?? "—"}
              suffix={stats ? "%" : ""}
              color="purple"
            />

            <Stat
              icon={Users}
              label="Active Integrations"
              value={stats?.activeIntegrations ?? "—"}
              color="orange"
            />

          </div>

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

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

            <UploadCard
              uploadedFile={uploadedFile}
              isProcessing={isProcessing}
              progress={progress}
              fileInputRef={fileInputRef}
              onFileChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setUploadedFile(e.target.files?.[0] || null)
              }
              onUploadClick={handleUploadDocuments}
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

        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">

          {/* PROCESSING MONITOR */}

          <Card className="xl:col-span-3 rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">

            <CardHeader>

              <div className="flex items-center gap-3">

                <div className="rounded-xl bg-teal-50 dark:bg-teal-950 p-3">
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

            </CardHeader>

            <CardContent className="space-y-3">

              {processingLogs.length === 0 && (

                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 dark:border-slate-700 py-12">

                  <Clock className="mb-3 h-8 w-8 text-slate-400" />

                  <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    No recent activity
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Upload a document to get started.
                  </p>

                </div>

              )}

              {processingLogs.slice(0, 5).map((log) => (

                <div
                  key={log.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 transition-colors hover:border-teal-200 dark:hover:border-teal-800"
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
                        <Activity className="h-4 w-4 animate-pulse" />
                      )}

                    </div>

                    <div className="min-w-0">

                      <p className="break-words text-sm font-medium text-slate-800 dark:text-slate-200">
                        {log.message}
                      </p>

                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">

                        {new Date(log.timestamp + "Z").toLocaleString(
                          "en-IN",
                          {
                            hour: "numeric",
                            minute: "numeric",
                            hour12: true,
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          }
                        )}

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

              ))}

            </CardContent>

          </Card>

          {/* QUICK EXTRACTION */}

          <Card className="xl:col-span-2 rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">

            <CardHeader>

              <div className="flex items-center gap-3">

                <div className="rounded-xl bg-purple-50 dark:bg-purple-950 p-3">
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
                className="min-h-[180px] resize-y rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus-visible:ring-teal-500"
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

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 pt-5 text-xs text-slate-500 dark:text-slate-400">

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

/* ---------- UPLOAD CARD ---------- */

function UploadCard({
  uploadedFile,
  isProcessing,
  progress,
  fileInputRef,
  onFileChange,
  onUploadClick,
}: any) {

  return (

    <Card className="h-full rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">

      <CardHeader>

        <div className="mb-3 w-fit rounded-xl bg-blue-50 dark:bg-blue-950 p-3">
          <Upload className="h-6 w-6 text-blue-600 dark:text-blue-400" />
        </div>

        <CardTitle className="text-base">
          Upload Documents
        </CardTitle>

        <CardDescription className="leading-relaxed">
          Process clinical documents.
          PDF, TXT and JSON.
        </CardDescription>

      </CardHeader>

      <CardContent className="mt-auto space-y-3">

        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={onFileChange}
        />

        <Button
          className="w-full rounded-xl bg-teal-600 text-white hover:bg-teal-700"
          onClick={onUploadClick}
          disabled={isProcessing}
        >

          <Upload className="mr-2 h-4 w-4" />

          {isProcessing
            ? "Processing..."
            : uploadedFile
            ? "Process File"
            : "Upload File"}

        </Button>

        {uploadedFile && (

          <p className="truncate rounded-lg bg-slate-50 dark:bg-slate-800 p-2 text-xs text-slate-500 dark:text-slate-300">
            Selected: {uploadedFile.name}
          </p>

        )}

        {isProcessing && (

          <div className="space-y-2">

            <Progress value={progress} />

            <p className="text-right text-xs text-teal-600 dark:text-teal-400">
              {progress}%
            </p>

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

      <Card className="h-full rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-teal-300 dark:hover:border-teal-800 hover:shadow-lg">

        <CardHeader>

          <div className="mb-3 flex items-center justify-between">

            <div className={`rounded-xl p-3 ${colorMap[color]}`}>
              <Icon className="h-6 w-6" />
            </div>

            <ArrowUpRight className="h-5 w-5 text-slate-400 transition-all group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-teal-600" />

          </div>

          <CardTitle className="text-base">
            {title}
          </CardTitle>

          <CardDescription className="leading-relaxed">
            {description}
          </CardDescription>

        </CardHeader>

        <CardContent className="mt-auto">

          <div className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-300 transition-colors group-hover:bg-teal-50 group-hover:text-teal-700 dark:group-hover:bg-teal-950 dark:group-hover:text-teal-400">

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
}: {
  icon: LucideIcon;
  label: string;
  value: number | string;
  suffix?: string;
  color: string;
}) {

  return (

    <Card className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm transition-all hover:shadow-md">

      <CardContent>

        <div className="flex items-center justify-between gap-3">

          <div className={`rounded-xl p-3 ${colorMap[color]}`}>
            <Icon className="h-5 w-5" />
          </div>

          <Activity className="h-4 w-4 text-slate-300 dark:text-slate-600" />

        </div>

        <p className="mt-5 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {value}
          {suffix}
        </p>

        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {label}
        </p>

      </CardContent>

    </Card>

  );
}