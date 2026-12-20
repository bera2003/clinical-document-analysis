
import {
  HeartPulse,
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

/* ---------- LOADING MESSAGE ---------- */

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

/* ---------- STATISTICS SKELETON ---------- */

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

/* ---------- SECTION HEADER ---------- */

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
      <div className="rounded-xl bg-teal-50 p-3 text-teal-600 dark:bg-teal-950 dark:text-teal-400">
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

/* ---------- MAIN EHR LOADING ---------- */

export default function EHRLoading() {
  const cardStyle =
    "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900";

  return (
    <main
      aria-busy="true"
      className="min-h-screen bg-slate-50/80 p-4 transition-colors duration-300 dark:bg-slate-950 md:p-8"
    >
      <div className="mx-auto max-w-[1600px] space-y-7">

        {/* PAGE HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-teal-600 dark:text-teal-400">
              Clinical NLP / EHR Integration
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              EHR Integration
            </h1>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Connect and explore electronic health records.
            </p>
          </div>

          <button
            disabled
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400"
          >
            <RefreshCw className="h-4 w-4 motion-safe:animate-spin" />
            Loading EHR...
          </button>
        </div>

        {/* HERO BANNER */}

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-700 p-7 text-white shadow-lg md:p-10">

          <div className="absolute -right-16 -top-24 h-80 w-80 rounded-full border border-white/10" />

          <div className="absolute -bottom-40 right-16 h-96 w-96 rounded-full border border-white/10" />

          <div className="absolute right-20 top-10 hidden h-36 w-36 rotate-12 items-center justify-center rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md lg:flex">
            <HeartPulse className="h-20 w-20 text-teal-200/60" />
          </div>

          <div className="relative z-10">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-medium">
              <ShieldCheck className="h-4 w-4 text-teal-300" />
              FHIR Healthcare Integration
            </div>

            <h2 className="text-2xl font-bold tracking-tight md:text-4xl">
              Connected healthcare.
              <br />
              Intelligent clinical insights.
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-teal-100/80 md:text-base">
              Explore electronic health records through
              FHIR-based healthcare interoperability and
              clinical intelligence.
            </p>
          </div>
        </section>

        {/* STATISTICS HEADER */}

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

          {/* STATISTICS CARDS */}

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

        {/* FHIR SERVER SKELETON */}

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

        {/* PATIENT DIRECTORY */}

        <section className={cardStyle}>
          <SectionHeader
            icon={Users}
            title="Patient Directory"
            description="Explore approved patient records"
          />

          <SkeletonBlock className="mt-5 h-11 w-full rounded-xl" />

          <div className="mt-5">
            <LoadingMessage
              title="Fetching patient records..."
              description="Please wait while the patient directory loads."
            />
          </div>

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

        {/* IMPORT HISTORY */}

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

        {/* ANIMATED LOADING FOOTER */}

        <div
          role="status"
          className="flex items-center justify-center gap-2 py-3 text-xs font-medium text-teal-600 dark:text-teal-400"
        >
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

          Loading clinical intelligence
        </div>

        {/* FOOTER */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <p>Clinical NLP — Healthcare Intelligence Platform</p>
          <p>EHR Integration</p>
        </div>

      </div>
    </main>
  );
}
