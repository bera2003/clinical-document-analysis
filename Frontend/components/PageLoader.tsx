
import { Stethoscope, Loader2 } from "lucide-react"

interface PageLoaderProps {
  message?: string
  fullScreen?: boolean
}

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
      {/* Background glow */}
      <div className="pointer-events-none absolute h-80 w-80 rounded-full bg-teal-500/10 blur-[100px]" />

      <div className="relative flex flex-col items-center text-center">

        {/* Animated logo */}
        <div className="relative mb-8 flex h-24 w-24 items-center justify-center">

          <div className="absolute inset-0 rounded-3xl border-2 border-teal-500/30 motion-safe:animate-ping" />

          <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-teal-500 to-cyan-600 text-white shadow-xl shadow-teal-500/25">
            <Stethoscope className="h-10 w-10" />
          </div>

        </div>

        {/* Branding */}
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Clinical{" "}
          <span className="text-teal-600 dark:text-teal-400">
            NLP
          </span>
        </h2>

        <p className="mt-2 text-xs font-medium uppercase tracking-widest text-slate-500 dark:text-slate-400">
          Healthcare Intelligence
        </p>

        {/* Loading spinner */}
        <Loader2 className="mt-8 h-8 w-8 animate-spin text-teal-500 motion-reduce:animate-none" />

        <p className="mt-4 text-sm font-medium text-slate-500 dark:text-slate-400">
          {message}
        </p>

        {/* Animated loading dots */}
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
  )
}
