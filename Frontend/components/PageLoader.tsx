
import Image from "next/image";
import { Loader2 } from "lucide-react";

/* ================= LOADER PROPS ================= */

interface PageLoaderProps {
  message?: string;
  fullScreen?: boolean;
}

/* ================= CLINIQ PAGE LOADER ================= */

export default function PageLoader({
  message = "Loading your experience...",
  fullScreen = false,
}: PageLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={`relative flex items-center justify-center overflow-hidden bg-slate-50 px-6 dark:bg-slate-950 ${
        fullScreen ? "min-h-screen" : "min-h-[70vh]"
      }`}
    >

      {/* ================= BACKGROUND GLOW ================= */}

      <div className="pointer-events-none absolute h-80 w-80 rounded-full bg-teal-500/10 blur-[100px] dark:bg-teal-500/15" />

      <div className="pointer-events-none absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/10 blur-[80px]" />

      {/* ================= MAIN LOADING CONTENT ================= */}

      <div className="relative z-10 flex flex-col items-center text-center">

        {/* ================= ANIMATED CLINIQ LOGO ================= */}

        <div className="relative mb-8 flex h-28 w-28 items-center justify-center">

          {/* Animated outer pulse */}

          <div className="absolute inset-0 rounded-[32px] border-2 border-teal-500/30 motion-safe:animate-ping" />

          {/* Secondary ring */}

          <div className="absolute inset-1 rounded-[30px] border border-teal-300/40 dark:border-teal-700/50" />

          {/* Logo container */}

          <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-3xl border border-teal-100 bg-white shadow-xl shadow-teal-500/15 dark:border-slate-700 dark:shadow-teal-500/20">

            <Image
              src="/cliniq-logo.webp"
              alt=""
              width={224}
              height={224}
              priority
              className="pointer-events-none absolute left-1/2 top-1/2 h-[224px] w-[224px] max-w-none -translate-x-[52%] -translate-y-[38%] object-contain"
            />

          </div>

        </div>

        {/* ================= CLINIQ BRANDING ================= */}

        <h2 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">

          Clini<span className="text-teal-600 dark:text-teal-400">Q</span>

        </h2>

        <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400">

          Clinical NLP

        </p>

        {/* ================= LOADING SPINNER ================= */}

        <div className="relative mt-8 flex h-12 w-12 items-center justify-center">

          <div className="absolute inset-0 rounded-full bg-teal-500/5 dark:bg-teal-500/10" />

          <Loader2
            aria-hidden="true"
            className="relative h-8 w-8 text-teal-600 motion-safe:animate-spin dark:text-teal-400"
          />

        </div>

        {/* ================= LOADING MESSAGE ================= */}

        <p className="mt-4 text-sm font-medium text-slate-500 dark:text-slate-400">

          {message}

        </p>

        {/* ================= ANIMATED LOADING DOTS ================= */}

        <div
          aria-hidden="true"
          className="mt-5 flex items-center gap-2"
        >

          {[0, 1, 2].map((index) => (

            <span
              key={index}
              className="h-2 w-2 rounded-full bg-teal-500 motion-safe:animate-bounce"
              style={{
                animationDelay: `${index * 150}ms`,
              }}
            />

          ))}

        </div>

      </div>

    </div>
  );
}
