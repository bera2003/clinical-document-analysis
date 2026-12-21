
import Image from "next/image";

import {
  Database,
  Users,
  FileText,
  Activity,
  Server,
  History,
  Loader2,
  RefreshCw,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

/* ================= SHIMMER BLOCK ================= */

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

/* ================= LOADING MESSAGE ================= */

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

      <div className="shrink-0 rounded-xl bg-teal-100 p-2.5 dark:bg-teal-900">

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

/* ================= STATISTICS SKELETON ================= */

function StatSkeleton({
  icon: Icon,
  label,
  color,
}: {
  icon: LucideIcon;
  label: string;
  color: string;
}) {
  return (
    <div
      aria-busy="true"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >

      <div className="flex items-center justify-between">

        <div className={`rounded-xl p-3 ${color}`}>

          <Icon className="h-6 w-6" />

        </div>

        <Loader2 className="h-5 w-5 text-teal-500 motion-safe:animate-spin" />

      </div>

      <SkeletonBlock className="mt-5 h-9 w-24" />

      <p className="mt-3 text-sm font-medium text-slate-500 dark:text-slate-400">

        {label}

      </p>

    </div>
  );
}

/* ================= SECTION HEADER ================= */

function SectionHeader({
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

      <div className="shrink-0 rounded-xl bg-teal-50 p-3 text-teal-600 dark:bg-teal-950 dark:text-teal-400">

        <Icon className="h-5 w-5" />

      </div>

      <div>

        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">

          {title}

        </h2>

        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">

          {description}

        </p>

      </div>

    </div>
  );
}

/* ================= CLINIQ LOADING LOGO ================= */

function LoadingBrandLogo() {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-teal-100 bg-white shadow-sm dark:border-slate-700"
    >

      <Image
        src="/cliniq-logo.webp"
        alt=""
        width={84}
        height={84}
        priority
        className="pointer-events-none absolute left-1/2 top-1/2 h-[84px] w-[84px] max-w-none -translate-x-[52%] -translate-y-[38%] object-contain"
      />

    </div>
  );
}

/* ================= MAIN EHR LOADING ================= */

export default function EHRLoading() {
  const cardStyle =
    "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900";

  return (
    <main
      aria-busy="true"
      className="min-h-screen bg-slate-50/80 p-4 transition-colors duration-300 dark:bg-slate-950 md:p-8"
    >

      <div className="mx-auto max-w-[1600px] space-y-7">

        {/* ================= PAGE HEADER ================= */}

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>

            <p className="text-sm font-medium text-teal-600 dark:text-teal-400">

              CliniQ / EHR Integration

            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">

              EHR Integration

            </h1>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">

              Connect and explore electronic health records.

            </p>

          </div>

          <button
            type="button"
            disabled
            className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400"
          >

            <RefreshCw className="h-4 w-4 motion-safe:animate-spin" />

            Loading EHR...

          </button>

        </div>

        {/* ================= HERO BANNER ================= */}

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-700 p-7 text-white shadow-lg md:p-10">

          {/* BACKGROUND DECORATIONS */}

          <div className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full border border-white/10" />

          <div className="pointer-events-none absolute -bottom-40 right-16 h-96 w-96 rounded-full border border-white/10" />

          <div className="pointer-events-none absolute right-12 top-1/2 h-48 w-48 -translate-y-1/2 rounded-full bg-teal-400/10 blur-[70px]" />

          {/* ================= CLINIQ HERO LOGO ================= */}

          <div
            aria-hidden="true"
            className="absolute bottom-0 right-12 top-0 hidden items-center justify-center lg:flex xl:right-20"
          >

            <div className="relative flex h-44 w-44 items-center justify-center">

              {/* ANIMATED OUTER RING */}

              <div className="absolute inset-0 rounded-[36px] border border-teal-300/30 motion-safe:animate-pulse" />

              {/* SECONDARY RING */}

              <div className="absolute inset-2 rounded-[32px] border border-white/10" />

              {/* CLINIQ LOGO CONTAINER */}

              <div className="relative flex h-36 w-36 rotate-6 items-center justify-center overflow-hidden rounded-3xl border border-white/20 bg-white shadow-2xl shadow-teal-500/15">

                <Image
                  src="/cliniq-logo.webp"
                  alt=""
                  width={336}
                  height={336}
                  priority
                  className="pointer-events-none absolute left-1/2 top-1/2 h-[336px] w-[336px] max-w-none -translate-x-[52%] -translate-y-[38%] object-contain"
                />

              </div>

              {/* LOADING INDICATOR */}

              <div className="absolute bottom-0 right-0 flex h-10 w-10 items-center justify-center rounded-xl border border-teal-300/30 bg-teal-700 text-white shadow-lg">

                <Loader2 className="h-5 w-5 motion-safe:animate-spin" />

              </div>

            </div>

          </div>

          {/* ================= HERO CONTENT ================= */}

          <div className="relative z-10 lg:pr-52 xl:pr-64">

            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-medium">

              <ShieldCheck className="h-4 w-4 text-teal-300" />

              FHIR Healthcare Integration

            </div>

            <h2 className="text-2xl font-bold tracking-tight md:text-4xl">

              Connected healthcare.

              <span className="mt-1 block text-teal-200">

                Intelligent clinical insights.

              </span>

            </h2>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-teal-100/80 md:text-base">

              Explore electronic health records through
              FHIR-based healthcare interoperability
              and clinical intelligence with CliniQ.

            </p>

          </div>

        </section>

        {/* ================= STATISTICS HEADER ================= */}

        <section className="space-y-3">

          <div className="flex flex-wrap items-center justify-between gap-3">

            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">

              Integration Overview

            </h2>

            <div
              role="status"
              className="inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-700 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-400"
            >

              <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin" />

              Loading EHR statistics...

            </div>

          </div>

          {/* ================= STATISTICS CARDS ================= */}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <StatSkeleton
              icon={Activity}
              label="FHIR Connection"
              color="bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400"
            />

            <StatSkeleton
              icon={Users}
              label="Available Patients"
              color="bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400"
            />

            <StatSkeleton
              icon={FileText}
              label="Imported Records"
              color="bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400"
            />

            <StatSkeleton
              icon={Database}
              label="FHIR Version"
              color="bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400"
            />

          </div>

        </section>

        {/* ================= FHIR SERVER SKELETON ================= */}

        <section className={cardStyle}>

          <SectionHeader
            icon={Server}
            title="FHIR Server Connection"
            description="Retrieving server information"
          />

          <div className="mt-5">

            <LoadingMessage
              title="Connecting to FHIR server..."
              description="Please wait while the healthcare connection is checked."
            />

          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            {Array.from({ length: 4 }).map((_, index) => (

              <div
                key={index}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50"
              >

                <SkeletonBlock className="h-3 w-24" />

                <SkeletonBlock className="mt-3 h-5 w-32 max-w-full" />

              </div>

            ))}

          </div>

        </section>

        {/* ================= PATIENT DIRECTORY ================= */}

        <section className={cardStyle}>

          <SectionHeader
            icon={Users}
            title="Patient Directory"
            description="Explore available synthetic patient records"
          />

          <SkeletonBlock className="mt-5 h-11 w-full rounded-xl" />

          <div className="mt-5">

            <LoadingMessage
              title="Fetching patient records..."
              description="Please wait while the patient directory loads."
            />

          </div>

          {/* PATIENT RECORD SKELETONS */}

          <div className="mt-5 space-y-3">

            {Array.from({ length: 4 }).map((_, index) => (

              <div
                key={index}
                aria-hidden="true"
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50"
              >

                <div className="flex min-w-0 flex-1 items-center gap-3">

                  <SkeletonBlock className="h-12 w-12 shrink-0 rounded-xl" />

                  <div className="min-w-0 flex-1 space-y-3">

                    <SkeletonBlock className="h-4 w-40 max-w-full" />

                    <SkeletonBlock className="h-3 w-28 max-w-full" />

                  </div>

                </div>

                <SkeletonBlock className="h-9 w-28 rounded-xl" />

              </div>

            ))}

          </div>

        </section>

        {/* ================= IMPORT HISTORY ================= */}

        <section className={cardStyle}>

          <SectionHeader
            icon={History}
            title="Import History"
            description="Retrieving imported clinical documents"
          />

          <div className="mt-5">

            <LoadingMessage
              title="Loading import history..."
              description="Retrieving previously imported clinical records."
            />

          </div>

          {/* IMPORT HISTORY SKELETONS */}

          <div className="mt-5 space-y-3">

            {Array.from({ length: 3 }).map((_, index) => (

              <div
                key={index}
                aria-hidden="true"
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800"
              >

                <div className="flex min-w-0 flex-1 items-center gap-3">

                  <SkeletonBlock className="h-10 w-10 shrink-0 rounded-xl" />

                  <div className="min-w-0 flex-1 space-y-2">

                    <SkeletonBlock className="h-4 w-48 max-w-full" />

                    <SkeletonBlock className="h-3 w-28 max-w-full" />

                  </div>

                </div>

                <SkeletonBlock className="h-6 w-20 rounded-full" />

              </div>

            ))}

          </div>

        </section>

        {/* ================= ANIMATED LOADING STATUS ================= */}

        <div
          role="status"
          className="flex flex-col items-center justify-center gap-3 py-5"
        >

          <LoadingBrandLogo />

          <div className="flex items-center justify-center gap-2 text-xs font-medium text-teal-600 dark:text-teal-400">

            <div
              aria-hidden="true"
              className="flex items-center gap-1.5"
            >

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

            Preparing your EHR workspace...

          </div>

        </div>

        {/* ================= CLINIQ FOOTER ================= */}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">

          <div className="flex items-center gap-2.5">

            <LoadingBrandLogo />

            <div>

              <p className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">

                Clini<span className="text-teal-600 dark:text-teal-400">Q</span>

              </p>

              <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">

                Healthcare Intelligence Platform

              </p>

            </div>

          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">

            EHR Integration

          </p>

        </footer>

      </div>

    </main>
  );
}
