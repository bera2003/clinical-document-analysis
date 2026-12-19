"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import PageLoader from "@/components/PageLoader";

import {
  User,
  Mail,
  ShieldCheck,
  Calendar,
  Award,
  Activity,
  FileText,
  Brain,
  CheckCircle2,
  Copy,
  Check,
  Sparkles,
  BarChart3,
  Layers,
  Fingerprint,
  RefreshCw,
  AlertCircle,
  type LucideIcon,
} from "lucide-react";

interface DashboardStats {
  documentsProcessed: number;
  accuracy: number;
}

export default function ProfilePage() {
  const { user, token, loading: authLoading } = useAuth();
  const router = useRouter();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [copied, setCopied] = useState(false);

  const [loading, setLoading] = useState(true);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState("");

  /* ---------- AUTHENTICATION ---------- */

  useEffect(() => {
    if (!authLoading && (!user || !token)) {
      router.push("/login");
    }
  }, [user, token, authLoading, router]);

  /* ---------- EXISTING API ---------- */

  const fetchProfileStats = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/dashboard/stats`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) {
        throw new Error("Unable to load profile statistics.");
      }

      const data = await res.json();
      setStats(data);
    } catch (error) {
      console.error("Profile statistics error:", error);
      setStats(null);
      setError("Unable to load profile statistics. Please try again.");
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!authLoading && user && token) {
      fetchProfileStats();
    }
  }, [user, token, authLoading, fetchProfileStats]);

  /* ---------- INITIAL LOADING ---------- */

  if (!authLoading && (!user || !token)) {
    return null;
  }

  if (authLoading || initialLoading) {
    return (
      <PageLoader message="Preparing your personal workspace..." />
    );
  }

  if (!user) return null;

  /* ---------- PROFILE INFORMATION ---------- */

  const initials =
    user.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((name) => name.charAt(0))
      .join("")
      .toUpperCase() || "U";

  const accuracy =
    typeof stats?.accuracy === "number" &&
    Number.isFinite(stats.accuracy)
      ? Math.min(100, Math.max(0, stats.accuracy))
      : 0;

  const tabs = [
    { id: "overview", label: "Overview", icon: Layers },
    { id: "personal", label: "Personal Information", icon: User },
    { id: "expertise", label: "Expertise", icon: Brain },
  ];

  const skills = [
    {
      name: "Natural Language Processing",
      icon: Brain,
      description: "Clinical text and entity extraction",
    },
    {
      name: "Healthcare Analytics",
      icon: Activity,
      description: "Healthcare data and insights",
    },
    {
      name: "Machine Learning",
      icon: Sparkles,
      description: "Intelligent document processing",
    },
    {
      name: "Data Analysis",
      icon: BarChart3,
      description: "Data interpretation and visualization",
    },
    {
      name: "Clinical Research",
      icon: FileText,
      description: "Clinical documentation analysis",
    },
  ];

  /* ---------- COPY EMAIL ---------- */

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(user.email);
      setCopied(true);

      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Unable to copy email:", error);
    }
  };

  /* ---------- PROFILE UI ---------- */

  return (
    <main className="min-h-screen bg-slate-50/80 dark:bg-slate-950 p-4 md:p-8 transition-colors duration-300">
      <div className="max-w-6xl mx-auto space-y-7">

        {/* PAGE HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-teal-600 dark:text-teal-400">
              Clinical NLP / My Profile
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              My Profile
            </h1>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              View your personal information and clinical workspace.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-4 py-2 text-xs font-medium text-teal-700 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-400">
              <Fingerprint className="h-4 w-4" />
              Personal Workspace
            </div>

            <button
              type="button"
              onClick={fetchProfileStats}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-teal-500 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <RefreshCw
                className={`h-4 w-4 ${
                  loading ? "motion-safe:animate-spin" : ""
                }`}
              />

              {loading ? "Refreshing..." : "Refresh Profile"}
            </button>
          </div>
        </div>

        {/* PROFILE HERO */}

        <Card className="overflow-hidden rounded-3xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-0 gap-0 shadow-sm">

          {/* COVER BANNER */}

          <div className="relative h-48 md:h-56 overflow-hidden bg-gradient-to-br from-slate-950 via-teal-950 to-teal-600">
            <div className="absolute -right-12 -top-24 h-80 w-80 rounded-full border border-white/10" />

            <div className="absolute right-24 -bottom-40 h-96 w-96 rounded-full border border-white/10" />

            <div className="absolute right-10 top-10 h-32 w-32 rounded-full bg-teal-400/20 blur-3xl" />

            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] bg-[size:24px_24px]" />

            <div className="relative p-6 md:p-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-medium text-teal-100 backdrop-blur-md">
                <Sparkles className="h-4 w-4" />
                Clinical Intelligence Workspace
              </div>

              <h2 className="mt-5 text-xl md:text-3xl font-semibold text-white">
                Your healthcare workspace
              </h2>

              <p className="mt-2 text-sm text-teal-100/70">
                Personalized clinical document intelligence.
              </p>
            </div>
          </div>

          {/* PROFILE DETAILS */}

          <CardContent className="relative px-6 md:px-8 pb-8">
            <div className="flex flex-col md:flex-row md:items-end gap-5">

              {/* AVATAR */}

              <div className="relative -mt-12 w-fit">
                <div className="flex h-28 w-28 items-center justify-center rounded-3xl bg-gradient-to-br from-teal-500 to-cyan-700 text-4xl font-bold text-white shadow-xl ring-[6px] ring-white dark:ring-slate-900 transition-transform duration-300 hover:scale-105">
                  {initials}
                </div>

                <div className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full border-4 border-white dark:border-slate-900 bg-emerald-500" />
              </div>

              {/* NAME */}

              <div className="flex-1">
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {user.name}
                </h2>

                <div className="mt-2 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                  <ShieldCheck className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                  Healthcare NLP Analyst
                </div>

                <p className="mt-2 break-all text-sm text-slate-500 dark:text-slate-400">
                  {user.email}
                </p>
              </div>

              {/* ACCOUNT STATUS */}

              <div className="flex items-center gap-2 w-fit rounded-xl bg-emerald-50 dark:bg-emerald-950 px-4 py-2.5 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Active Session
              </div>
            </div>
          </CardContent>
        </Card>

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

            <button
              type="button"
              onClick={fetchProfileStats}
              disabled={loading}
              className="rounded-lg border border-red-200 dark:border-red-800 px-4 py-2 text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900 disabled:opacity-50"
            >
              Try Again
            </button>
          </div>
        )}

        {/* STATISTICS LOADING */}

        {loading ? (
          <div
            role="status"
            aria-live="polite"
            aria-busy="true"
            className="space-y-4"
          >
            <div className="flex items-center justify-center gap-3 rounded-xl border border-teal-100 dark:border-teal-900 bg-teal-50 dark:bg-teal-950 p-4">
              <RefreshCw className="h-5 w-5 motion-safe:animate-spin text-teal-600 dark:text-teal-400" />

              <p className="text-sm font-medium text-teal-700 dark:text-teal-300">
                Updating your workspace statistics...
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[1, 2].map((item) => (
                <Card
                  key={item}
                  aria-hidden="true"
                  className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm"
                >
                  <CardContent className="motion-safe:animate-pulse">
                    <div className="flex items-center justify-between">
                      <div className="h-12 w-12 rounded-xl bg-slate-200 dark:bg-slate-800" />

                      <div className="h-5 w-5 rounded bg-slate-100 dark:bg-slate-800" />
                    </div>

                    <div className="mt-5 h-10 w-24 rounded-lg bg-slate-200 dark:bg-slate-800" />

                    <div className="mt-3 h-4 w-40 rounded bg-slate-200 dark:bg-slate-800" />

                    <div className="mt-3 h-3 w-48 max-w-full rounded bg-slate-100 dark:bg-slate-800" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ) : (

          /* STATISTICS CARDS */

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

            <Card className="group rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
              <CardContent>
                <div className="flex items-start justify-between">
                  <div className="rounded-xl bg-blue-50 dark:bg-blue-950 p-3">
                    <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>

                  <Activity className="h-5 w-5 text-slate-300 dark:text-slate-600 group-hover:text-blue-500 transition-colors" />
                </div>

                <p className="mt-5 text-4xl font-bold text-slate-900 dark:text-white">
                  {stats?.documentsProcessed ?? "—"}
                </p>

                <p className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                  Documents Processed
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Clinical document processing activity
                </p>
              </CardContent>
            </Card>

            <Card className="group rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
              <CardContent>
                <div className="flex items-start justify-between">
                  <div className="rounded-xl bg-teal-50 dark:bg-teal-950 p-3">
                    <Award className="h-6 w-6 text-teal-600 dark:text-teal-400" />
                  </div>

                  <CheckCircle2 className="h-5 w-5 text-slate-300 dark:text-slate-600 group-hover:text-teal-500 transition-colors" />
                </div>

                <p className="mt-5 text-4xl font-bold text-slate-900 dark:text-white">
                  {stats?.accuracy ?? "—"}

                  {typeof stats?.accuracy === "number" && (
                    <span className="text-xl text-teal-600 dark:text-teal-400">
                      %
                    </span>
                  )}
                </p>

                <p className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                  Extraction Accuracy
                </p>

                <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-teal-500 to-cyan-400 transition-all duration-1000 ease-out"
                    style={{ width: `${accuracy}%` }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* INTERACTIVE TABS */}

        <div
          className="flex gap-2 overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2"
          role="group"
          aria-label="Profile sections"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-1 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium transition-all duration-300 ${
                activeTab === tab.id
                  ? "bg-teal-600 text-white shadow-md shadow-teal-600/20"
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB CONTENT */}

        <div
          key={activeTab}
          className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 duration-300"
        >

          {/* OVERVIEW TAB */}

          {activeTab === "overview" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              <Card className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <CardContent className="space-y-5">

                  <SectionHeading
                    icon={User}
                    title="Profile Overview"
                    description="Your personal account information"
                  />

                  <InfoRow
                    icon={User}
                    label="Full Name"
                    value={user.name}
                  />

                  <InfoRow
                    icon={Mail}
                    label="Email Address"
                    value={user.email}
                  />

                  <button
                    type="button"
                    onClick={() => setActiveTab("personal")}
                    className="w-full rounded-xl bg-teal-50 dark:bg-teal-950 px-4 py-3 text-sm font-medium text-teal-700 dark:text-teal-400 hover:bg-teal-100 dark:hover:bg-teal-900 transition-colors"
                  >
                    View Personal Information
                  </button>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <CardContent className="space-y-5">

                  <SectionHeading
                    icon={ShieldCheck}
                    title="Account Details"
                    description="Your clinical workspace information"
                  />

                  <InfoRow
                    icon={Calendar}
                    label="Member Since"
                    value="Not available"
                  />

                  <InfoRow
                    icon={CheckCircle2}
                    label="Session Status"
                    value="Active"
                  />

                  <InfoRow
                    icon={Award}
                    label="Workspace"
                    value="Healthcare NLP"
                  />
                </CardContent>
              </Card>
            </div>
          )}

          {/* PERSONAL INFORMATION TAB */}

          {activeTab === "personal" && (
            <Card className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
              <CardContent className="space-y-6">

                <SectionHeading
                  icon={User}
                  title="Personal Information"
                  description="View your registered account details"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-600 dark:text-slate-300">
                      Full Name
                    </label>

                    <div className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4">
                      <User className="h-5 w-5 shrink-0 text-teal-600 dark:text-teal-400" />

                      <span className="break-all text-sm font-medium text-slate-800 dark:text-slate-200">
                        {user.name}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-600 dark:text-slate-300">
                      Email Address
                    </label>

                    <div className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4">
                      <Mail className="h-5 w-5 shrink-0 text-teal-600 dark:text-teal-400" />

                      <span className="min-w-0 flex-1 break-all text-sm font-medium text-slate-800 dark:text-slate-200">
                        {user.email}
                      </span>

                      <button
                        type="button"
                        onClick={copyEmail}
                        title={copied ? "Copied" : "Copy email"}
                        aria-label={
                          copied ? "Email copied" : "Copy email address"
                        }
                        className="shrink-0 rounded-lg p-2 text-slate-400 hover:bg-teal-100 hover:text-teal-600 dark:hover:bg-teal-950 transition-colors"
                      >
                        {copied ? (
                          <Check className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                    </div>

                    {copied && (
                      <p
                        role="status"
                        className="text-xs font-medium text-emerald-600 dark:text-emerald-400"
                      >
                        Email copied successfully!
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-teal-100 dark:border-teal-900 bg-teal-50/60 dark:bg-teal-950/50 p-4">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-600 dark:text-teal-400" />

                  <div>
                    <p className="text-sm font-medium text-teal-800 dark:text-teal-300">
                      Account Information
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-teal-700 dark:text-teal-400">
                      Your profile information is retrieved from your
                      authenticated account. These details are currently
                      read-only.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* EXPERTISE TAB */}

          {activeTab === "expertise" && (
            <Card className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
              <CardContent className="space-y-6">

                <SectionHeading
                  icon={Brain}
                  title="Clinical Expertise"
                  description="Areas of focus within the healthcare NLP platform"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {skills.map((skill) => (
                    <div
                      key={skill.name}
                      className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-teal-300 dark:hover:border-teal-700 hover:bg-teal-50 dark:hover:bg-teal-950/50 hover:shadow-md"
                    >
                      <div className="mb-4 w-fit rounded-xl bg-white dark:bg-slate-800 p-3 shadow-sm transition-transform duration-300 group-hover:scale-110">
                        <skill.icon className="h-6 w-6 text-teal-600 dark:text-teal-400" />
                      </div>

                      <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        {skill.name}
                      </h3>

                      <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        {skill.description}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* FOOTER */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 pt-5 text-xs text-slate-500 dark:text-slate-400">
          <p>Clinical NLP — Healthcare Intelligence Platform</p>
          <p>Personal Workspace</p>
        </div>
      </div>
    </main>
  );
}

/* ---------- REUSABLE SECTION HEADING ---------- */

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
      <div className="rounded-xl bg-teal-50 dark:bg-teal-950 p-3">
        <Icon className="h-5 w-5 text-teal-600 dark:text-teal-400" />
      </div>

      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
          {title}
        </h3>

        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {description}
        </p>
      </div>
    </div>
  );
}

/* ---------- REUSABLE INFORMATION ROW ---------- */

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="group flex items-center gap-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 transition-all duration-300 hover:border-teal-200 dark:hover:border-teal-800">
      <div className="shrink-0 rounded-lg bg-white dark:bg-slate-800 p-2.5 shadow-sm">
        <Icon className="h-5 w-5 text-teal-600 dark:text-teal-400" />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {label}
        </p>

        <p className="mt-1 break-all text-sm font-medium text-slate-800 dark:text-slate-200">
          {value}
        </p>
      </div>
    </div>
  );
}