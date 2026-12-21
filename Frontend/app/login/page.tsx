
"use client";

import {
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { signIn } from "next-auth/react";
import { useAuth } from "@/context/AuthContext";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Sun,
  Moon,
  ShieldCheck,
  Brain,
  FileText,
  Activity,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ScanLine,
  Layers,
  BarChart3,
} from "lucide-react";

/* ================= LOGIN PAGE ================= */

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const reduceMotion = useReducedMotion();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [themeError, setThemeError] = useState("");

  const busy = loading || googleLoading;

  /* ================= THEME SYNCHRONIZATION ================= */

  useEffect(() => {
    const syncTheme = () => {
      setDarkMode(
        document.documentElement.classList.contains("dark")
      );
    };

    syncTheme();
    setMounted(true);

    const observer = new MutationObserver(syncTheme);

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  /* ================= THEME SWITCHER ================= */

  const toggleTheme = () => {
    const nextDarkMode =
      !document.documentElement.classList.contains("dark");

    document.documentElement.classList.toggle(
      "dark",
      nextDarkMode
    );

    setDarkMode(nextDarkMode);
    setThemeError("");

    try {
      const stored = localStorage.getItem("app_settings");

      const previousSettings = stored
        ? JSON.parse(stored)
        : {};

      localStorage.setItem(
        "app_settings",
        JSON.stringify({
          emailNotifications: true,
          autoExtraction: true,
          confidenceThreshold: 85,
          ...previousSettings,
          darkMode: nextDarkMode,
          theme: nextDarkMode ? "dark" : "light",
        })
      );
    } catch {
      setThemeError(
        "Theme changed, but the preference could not be saved."
      );
    }
  };

  /* ================= EMAIL LOGIN ================= */

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (busy) return;

    setError("");
    setLoading(true);

    try {
      const success = await login(email, password);

      if (success) {
        router.push("/dashboard");
      } else {
        setError("Invalid email or password.");
        setLoading(false);
      }
    } catch {
      setError("Unable to sign in. Please try again.");
      setLoading(false);
    }
  };

  /* ================= GOOGLE LOGIN ================= */

  const handleGoogleLogin = async () => {
    if (busy) return;

    setError("");
    setGoogleLoading(true);

    try {
      await signIn("google", {
        callbackUrl: "/dashboard",
      });

      setGoogleLoading(false);
    } catch {
      setError(
        "Unable to continue with Google. Please try again."
      );

      setGoogleLoading(false);
    }
  };

  /* ================= PAGE UI ================= */

  return (
    <div className="relative grid min-h-dvh w-full bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white lg:grid-cols-2">

      {/* ================= LEFT BRANDING PANEL ================= */}

      <section className="relative hidden min-h-dvh flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-950 via-teal-950 to-teal-800 p-10 text-white lg:flex xl:p-14">

        {/* BACKGROUND GRID */}

        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)",
            backgroundSize: "42px 42px",
          }}
        />

        {/* ANIMATED BACKGROUND GLOW */}

        <motion.div
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-cyan-400/15 blur-[100px]"
          animate={
            reduceMotion
              ? undefined
              : {
                  x: [0, -50, 0],
                  y: [0, 50, 0],
                  scale: [1, 1.15, 1],
                }
          }
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <motion.div
          className="pointer-events-none absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-emerald-400/10 blur-[90px]"
          animate={
            reduceMotion
              ? undefined
              : {
                  x: [0, 40, 0],
                  y: [0, -40, 0],
                }
          }
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* DECORATIVE RINGS */}

        <div className="pointer-events-none absolute -right-40 top-1/3 h-[500px] w-[500px] rounded-full border border-white/5" />

        <div className="pointer-events-none absolute -right-24 top-1/3 h-[400px] w-[400px] rounded-full border border-white/5" />

        {/* ================= CLINIQ BRAND LOGO ================= */}

        <div className="relative z-10">

          <BrandLogo darkPanel />

        </div>

        {/* ================= MAIN BRAND CONTENT ================= */}

        <motion.div
          initial={{
            opacity: 0,
            x: reduceMotion ? 0 : -25,
          }}
          animate={{
            opacity: 1,
            x: 0,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.6,
          }}
          className="relative z-10 mx-auto w-full max-w-xl py-10"
        >

          {/* HEADING */}

          <h2 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">

            Transform clinical data into

            <span className="mt-2 block bg-gradient-to-r from-teal-300 via-cyan-300 to-emerald-200 bg-clip-text text-transparent">

              meaningful insights.

            </span>

          </h2>

          <p className="mt-5 max-w-lg text-sm leading-relaxed text-teal-100/70 xl:text-base">

            CliniQ brings clinical entity extraction,
            intelligent summaries, healthcare analytics and
            EHR integration together in one workspace.

          </p>

          {/* ================= CLINICAL VISUALIZATION ================= */}

          <ClinicalPreview />

          {/* ================= FEATURE ITEMS ================= */}

          <div className="mt-8 grid grid-cols-1 gap-3 xl:grid-cols-3">

            <FeatureItem
              icon={<Brain className="h-5 w-5" />}
              title="Entity Extraction"
              description="Clinical NLP"
            />

            <FeatureItem
              icon={<BarChart3 className="h-5 w-5" />}
              title="Analytics"
              description="Clinical insights"
            />

            <FeatureItem
              icon={<Sparkles className="h-5 w-5" />}
              title="Clinical Summaries"
              description="Structured information"
            />

          </div>

        </motion.div>

        {/* ================= BRAND FOOTER ================= */}

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">

          <p className="text-xs text-teal-100/50">

            © {new Date().getFullYear()} CliniQ

          </p>

          <div className="flex items-center gap-2 text-xs text-teal-200/70">

            <Activity className="h-4 w-4" />

            Healthcare Intelligence Platform

          </div>

        </div>

      </section>

      {/* ================= RIGHT LOGIN PANEL ================= */}

      <section className="relative flex min-h-dvh flex-col overflow-hidden bg-white dark:bg-slate-950">

        {/* BACKGROUND DECORATION */}

        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-teal-100/70 blur-[100px] dark:bg-teal-900/20" />

        <div className="pointer-events-none absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-cyan-100/60 blur-[100px] dark:bg-cyan-950/30" />

        {/* ================= TOP NAVIGATION ================= */}

        <header className="relative z-10 flex items-center justify-between px-5 py-6 sm:px-10">

          <Link
            href="/"
            className="group flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400"
          >

            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />

            Back to home

          </Link>

          {/* THEME BUTTON */}

          <button
            type="button"
            onClick={toggleTheme}
            disabled={!mounted}
            title={
              darkMode ? "Light mode" : "Dark mode"
            }
            aria-label={
              darkMode
                ? "Switch to light mode"
                : "Switch to dark mode"
            }
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition-colors hover:border-teal-300 hover:bg-teal-50 hover:text-teal-600 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-teal-950 dark:hover:text-teal-400"
          >

            <AnimatePresence mode="wait" initial={false}>

              <motion.span
                key={darkMode ? "sun" : "moon"}
                initial={{
                  opacity: 0,
                  rotate: reduceMotion ? 0 : -90,
                }}
                animate={{
                  opacity: 1,
                  rotate: 0,
                }}
                exit={{
                  opacity: 0,
                  rotate: reduceMotion ? 0 : 90,
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.15,
                }}
              >

                {darkMode ? (
                  <Sun className="h-5 w-5" />
                ) : (
                  <Moon className="h-5 w-5" />
                )}

              </motion.span>

            </AnimatePresence>

          </button>

        </header>

        {themeError && (

          <p
            role="status"
            className="relative z-10 px-6 text-center text-xs text-amber-600 dark:text-amber-400"
          >

            {themeError}

          </p>

        )}

        {/* ================= LOGIN FORM CONTAINER ================= */}

        <div className="relative z-10 flex flex-1 items-center justify-center px-5 py-8 sm:px-10">

          <motion.div
            initial={{
              opacity: 0,
              y: reduceMotion ? 0 : 25,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.5,
            }}
            className="w-full max-w-md"
          >

            {/* ================= MOBILE CLINIQ BRANDING ================= */}

            <div className="mb-8 lg:hidden">

              <BrandLogo />

            </div>

            {/* ================= LOGIN HEADING ================= */}

            <div className="mb-7">

              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-teal-100 bg-teal-50 text-teal-600 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-400">

                <ShieldCheck className="h-7 w-7" />

              </div>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">

                Welcome back

              </h1>

              <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">

                Sign in to your{" "}

                <span className="font-semibold text-teal-600 dark:text-teal-400">

                  CliniQ

                </span>

                {" "}workspace to manage clinical documentation
                and insights.

              </p>

            </div>

            {/* ================= GOOGLE SIGN IN ================= */}

            <motion.button
              type="button"
              disabled={busy}
              onClick={handleGoogleLogin}
              whileHover={
                reduceMotion || busy
                  ? undefined
                  : { y: -2 }
              }
              whileTap={
                reduceMotion || busy
                  ? undefined
                  : { scale: 0.98 }
              }
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:border-teal-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-teal-700 dark:hover:bg-slate-800"
            >

              {googleLoading ? (

                <Loader2 className="h-5 w-5 motion-safe:animate-spin" />

              ) : (

                <GoogleIcon />

              )}

              {googleLoading
                ? "Connecting to Google..."
                : "Continue with Google"}

            </motion.button>

            {/* ================= DIVIDER ================= */}

            <div className="my-7 flex items-center gap-4">

              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />

              <span className="text-xs font-medium text-slate-400">

                Or continue with email

              </span>

              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />

            </div>

            {/* ================= LOGIN FORM ================= */}

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
              aria-busy={busy}
            >

              {/* EMAIL FIELD */}

              <div className="space-y-2">

                <label
                  htmlFor="email"
                  className="text-sm font-semibold text-slate-700 dark:text-slate-200"
                >

                  Email address

                </label>

                <div className="group relative">

                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-teal-500" />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="Enter your email"
                    value={email}
                    disabled={busy}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setError("");
                    }}
                    required
                    className="h-[52px] w-full rounded-xl border border-slate-200 bg-slate-50/80 py-3.5 pl-12 pr-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10 disabled:opacity-60 dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:focus:border-teal-500 dark:focus:bg-slate-900"
                  />

                </div>

              </div>

              {/* PASSWORD FIELD */}

              <div className="space-y-2">

                <div className="flex items-center justify-between gap-2">

                  <label
                    htmlFor="password"
                    className="text-sm font-semibold text-slate-700 dark:text-slate-200"
                  >

                    Password

                  </label>

                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold text-teal-600 hover:underline dark:text-teal-400"
                  >

                    Forgot password?

                  </Link>

                </div>

                <div className="group relative">

                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-teal-500" />

                  <input
                    id="password"
                    name="password"
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    disabled={busy}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setError("");
                    }}
                    required
                    className="h-[52px] w-full rounded-xl border border-slate-200 bg-slate-50/80 py-3.5 pl-12 pr-12 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10 disabled:opacity-60 dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:focus:border-teal-500 dark:focus:bg-slate-900"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(
                        (previous) => !previous
                      )
                    }
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    aria-pressed={showPassword}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-teal-600 dark:hover:bg-slate-800 dark:hover:text-teal-400"
                  >

                    {showPassword ? (

                      <EyeOff className="h-5 w-5" />

                    ) : (

                      <Eye className="h-5 w-5" />

                    )}

                  </button>

                </div>

              </div>

              {/* ================= ERROR MESSAGE ================= */}

              <AnimatePresence>

                {error && (

                  <motion.div
                    role="alert"
                    initial={{
                      opacity: 0,
                      y: reduceMotion ? 0 : -8,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    exit={{
                      opacity: 0,
                    }}
                    className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-400"
                  >

                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

                    <div>

                      <p className="font-semibold">

                        Sign-in unsuccessful

                      </p>

                      <p className="mt-1 text-xs leading-relaxed">

                        {error}

                      </p>

                    </div>

                  </motion.div>

                )}

              </AnimatePresence>

              {/* ================= SIGN IN BUTTON ================= */}

              <motion.button
                type="submit"
                disabled={busy}
                whileHover={
                  reduceMotion || busy
                    ? undefined
                    : { y: -2 }
                }
                whileTap={
                  reduceMotion || busy
                    ? undefined
                    : { scale: 0.98 }
                }
                className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-teal-500/20 transition-all hover:shadow-xl hover:shadow-teal-500/30 disabled:cursor-not-allowed disabled:opacity-60"
              >

                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full motion-reduce:transition-none" />

                {loading ? (

                  <>

                    <Loader2 className="h-5 w-5 motion-safe:animate-spin" />

                    Signing in...

                  </>

                ) : (

                  <>

                    Sign In to CliniQ

                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />

                  </>

                )}

              </motion.button>

            </form>

            {/* ================= CREATE ACCOUNT ================= */}

            <p className="mt-7 text-center text-sm text-slate-500 dark:text-slate-400">

              Don&apos;t have an account?{" "}

              <Link
                href="/signup"
                className="font-semibold text-teal-600 hover:underline dark:text-teal-400"
              >

                Create account

              </Link>

            </p>

            {/* ================= WORKSPACE INFORMATION ================= */}

            <div className="mt-8 flex items-center justify-center gap-2 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/60">

              <ShieldCheck className="h-4 w-4 shrink-0 text-teal-500" />

              <p className="text-center text-[11px] text-slate-500 dark:text-slate-400">

                Your personal clinical document workspace.

              </p>

            </div>

          </motion.div>

        </div>

        {/* ================= LOGIN FOOTER ================= */}

        <footer className="relative z-10 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 px-5 py-6 text-xs text-slate-400">

          <span>

            © {new Date().getFullYear()} CliniQ

          </span>

          <Link
            href="/privacy"
            className="transition-colors hover:text-teal-600 dark:hover:text-teal-400"
          >

            Privacy

          </Link>

          <Link
            href="/terms"
            className="transition-colors hover:text-teal-600 dark:hover:text-teal-400"
          >

            Terms

          </Link>

          <Link
            href="/contact"
            className="transition-colors hover:text-teal-600 dark:hover:text-teal-400"
          >

            Help & Support

          </Link>

        </footer>

      </section>

    </div>
  );
}

/* ================= CLINIQ BRAND COMPONENT ================= */

function BrandLogo({
  darkPanel = false,
}: {
  darkPanel?: boolean;
}) {
  return (
    <Link
      href="/"
      aria-label="CliniQ homepage"
      className="group flex w-fit items-center gap-3"
    >

      {/* CLINIQ SYMBOL */}

      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-teal-100 bg-white shadow-lg shadow-teal-500/10 transition-transform duration-300 group-hover:scale-105 dark:border-slate-700">

        <Image
          src="/cliniq-logo.webp"
          alt=""
          width={112}
          height={112}
          priority
          className="pointer-events-none absolute left-1/2 top-1/2 h-[112px] w-[112px] max-w-none -translate-x-[52%] -translate-y-[38%] object-contain"
        />

      </div>

      {/* BRAND TEXT */}

      <div>

        <p
          className={`text-2xl font-extrabold leading-none tracking-tight ${
            darkPanel
              ? "text-white"
              : "text-slate-900 dark:text-white"
          }`}
        >

          Clini

          <span
            className={
              darkPanel
                ? "text-teal-300"
                : "text-teal-600 dark:text-teal-400"
            }
          >

            Q

          </span>

        </p>

        <p
          className={`mt-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] ${
            darkPanel
              ? "text-teal-100/70"
              : "text-slate-500 dark:text-slate-400"
          }`}
        >

          Clinical NLP

        </p>

      </div>

    </Link>
  );
}

/* ================= CLINICAL DOCUMENT PREVIEW ================= */

function ClinicalPreview() {
  const reduceMotion = useReducedMotion();

  const [extracted, setExtracted] = useState(false);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!processing) return;

    const timer = window.setTimeout(() => {
      setExtracted(true);
      setProcessing(false);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [processing]);

  const handleExtraction = () => {
    if (processing) return;

    if (extracted) {
      setExtracted(false);
      return;
    }

    setProcessing(true);
  };

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: reduceMotion ? 0 : 20,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.6,
        delay: reduceMotion ? 0 : 0.2,
      }}
      className="relative mt-8 rounded-2xl border border-white/15 bg-white/[0.07] p-4 shadow-2xl backdrop-blur-xl xl:p-5"
    >

      {/* PREVIEW HEADER */}

      <div className="flex items-center justify-between gap-2">

        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-400/15 text-teal-300">

            <FileText className="h-5 w-5" />

          </div>

          <div>

            <h3 className="text-sm font-semibold text-white">

              Clinical Document

            </h3>

            <p className="mt-1 text-[10px] text-teal-100/50">

              CliniQ interactive NLP demonstration

            </p>

          </div>

        </div>

        <div className="flex items-center gap-1.5 rounded-full border border-teal-300/15 bg-teal-400/10 px-2.5 py-1.5 text-[10px] text-teal-200">

          Demo

        </div>

      </div>

      {/* DOCUMENT CONTENT */}

      <div className="relative mt-4 overflow-hidden rounded-xl border border-white/10 bg-slate-950/40 p-4">

        <p className="mb-3 text-[10px] font-medium uppercase tracking-widest text-teal-200/50">

          Sample consultation note

        </p>

        <p className="text-xs leading-8 text-slate-200 xl:text-sm">

          Patient{" "}

          <span
            className={`rounded px-1.5 py-1 transition-colors ${
              extracted
                ? "bg-blue-400/20 text-blue-200"
                : ""
            }`}
          >

            John Smith

          </span>

          {" "}presented with{" "}

          <span
            className={`rounded px-1.5 py-1 transition-colors ${
              extracted
                ? "bg-rose-400/20 text-rose-200"
                : ""
            }`}
          >

            fever

          </span>

          {" "}and{" "}

          <span
            className={`rounded px-1.5 py-1 transition-colors ${
              extracted
                ? "bg-rose-400/20 text-rose-200"
                : ""
            }`}
          >

            cough

          </span>

          . Prescribed{" "}

          <span
            className={`rounded px-1.5 py-1 transition-colors ${
              extracted
                ? "bg-teal-400/20 text-teal-200"
                : ""
            }`}
          >

            Paracetamol

          </span>

          {" "}during consultation on{" "}

          <span
            className={`rounded px-1.5 py-1 transition-colors ${
              extracted
                ? "bg-violet-400/20 text-violet-200"
                : ""
            }`}
          >

            12 December 2026

          </span>

          .

        </p>

        {/* SCANNING ANIMATION */}

        {processing && !reduceMotion && (

          <motion.div
            initial={{
              top: "0%",
            }}
            animate={{
              top: "100%",
            }}
            transition={{
              duration: 0.7,
              repeat: Infinity,
              ease: "linear",
            }}
            className="pointer-events-none absolute left-0 right-0 h-0.5 bg-teal-300 shadow-[0_0_20px_4px_rgba(45,212,191,0.5)]"
          />

        )}

      </div>

      {/* ================= EXTRACTED ENTITIES ================= */}

      <AnimatePresence initial={false}>

        {extracted && (

          <motion.div
            initial={{
              opacity: 0,
              height: 0,
            }}
            animate={{
              opacity: 1,
              height: "auto",
            }}
            exit={{
              opacity: 0,
              height: 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.3,
            }}
            className="overflow-hidden"
          >

            <div className="mt-4">

              <div
                role="status"
                className="mb-3 flex items-center gap-2"
              >

                <CheckCircle2 className="h-4 w-4 text-teal-300" />

                <p className="text-xs font-medium text-teal-200">

                  5 sample entities identified

                </p>

              </div>

              <div className="grid grid-cols-2 gap-2">

                <EntityBadge
                  label="PERSON"
                  value="John Smith"
                  color="blue"
                />

                <EntityBadge
                  label="SYMPTOM"
                  value="Fever, Cough"
                  color="rose"
                />

                <EntityBadge
                  label="MEDICATION"
                  value="Paracetamol"
                  color="teal"
                />

                <EntityBadge
                  label="DATE"
                  value="12 Dec 2026"
                  color="purple"
                />

              </div>

            </div>

          </motion.div>

        )}

      </AnimatePresence>

      {/* ================= DEMO BUTTON ================= */}

      <button
        type="button"
        disabled={processing}
        onClick={handleExtraction}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-teal-300/20 bg-teal-400/10 px-4 py-3 text-xs font-semibold text-teal-200 transition-colors hover:bg-teal-400/20 disabled:opacity-60"
      >

        {processing ? (

          <>

            <Loader2 className="h-4 w-4 motion-safe:animate-spin" />

            Analyzing sample document...

          </>

        ) : extracted ? (

          <>

            <Layers className="h-4 w-4" />

            Reset demonstration

          </>

        ) : (

          <>

            <ScanLine className="h-4 w-4" />

            Try Entity Extraction

            <ArrowRight className="h-3.5 w-3.5" />

          </>

        )}

      </button>

      <p className="mt-3 text-center text-[10px] text-teal-100/50">

        Fictional sample data · Frontend demonstration only

      </p>

    </motion.div>
  );
}

/* ================= FEATURE ITEM ================= */

function FeatureItem({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3 transition-colors hover:bg-white/10 xl:flex-col xl:items-start">

      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-400/10 text-teal-300">

        {icon}

      </div>

      <div>

        <h3 className="text-xs font-semibold text-white">

          {title}

        </h3>

        <p className="mt-1 text-[10px] text-teal-100/50">

          {description}

        </p>

      </div>

    </div>
  );
}

/* ================= ENTITY BADGE ================= */

function EntityBadge({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: "blue" | "rose" | "teal" | "purple";
}) {
  const colors = {
    blue: "border-blue-400/20 bg-blue-400/10 text-blue-200",

    rose: "border-rose-400/20 bg-rose-400/10 text-rose-200",

    teal: "border-teal-400/20 bg-teal-400/10 text-teal-200",

    purple:
      "border-violet-400/20 bg-violet-400/10 text-violet-200",
  };

  return (
    <div
      className={`rounded-lg border p-2.5 ${colors[color]}`}
    >

      <p className="text-[9px] font-bold tracking-wider opacity-70">

        {label}

      </p>

      <p className="mt-1 text-xs font-medium">

        {value}

      </p>

    </div>
  );
}

/* ================= GOOGLE ICON ================= */

function GoogleIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      className="h-5 w-5 shrink-0"
      aria-hidden="true"
    >

      <path
        fill="#4285F4"
        d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5h6.6c3.9-3.6 6.1-8.9 6.1-14.9z"
      />

      <path
        fill="#34A853"
        d="M24 44c5.5 0 10.1-1.8 13.5-4.6l-6.6-5c-1.8 1.2-4.1 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8V33A20 20 0 0 0 24 44z"
      />

      <path
        fill="#FBBC05"
        d="M12.6 27.9a12 12 0 0 1 0-7.8V15H5.8a20 20 0 0 0 0 18z"
      />

      <path
        fill="#EA4335"
        d="M24 11.7c3 0 5.6 1 7.7 3l5.8-5.8C34 5.7 29.5 4 24 4A20 20 0 0 0 5.8 15l6.8 5.1c1.6-4.8 6.1-8.4 11.4-8.4z"
      />

    </svg>
  );
}
