
"use client";

import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import Link from "next/link";
import Image from "next/image";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import {
  Mail,
  MailCheck,
  Lock,
  KeyRound,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  Sun,
  Moon,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Activity,
  Info,
  ChevronRight,
} from "lucide-react";

/* ================= FORGOT PASSWORD PAGE ================= */

export default function ForgotPasswordPage() {
  const reduceMotion = useReducedMotion();

  const [email, setEmail] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [darkMode, setDarkMode] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [themeError, setThemeError] = useState("");

  const [cooldown, setCooldown] = useState(0);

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

  /* ================= RESEND COUNTDOWN ================= */

  useEffect(() => {
    if (cooldown <= 0) return;

    const timer = window.setTimeout(() => {
      setCooldown((previous) => Math.max(0, previous - 1));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [cooldown]);

  /* ================= PASSWORD RESET REQUEST ================= */

  const sendResetLink = async (targetEmail: string) => {
    if (loading || cooldown > 0) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/forgot-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: targetEmail,
          }),
        }
      );

      if (!res.ok) {
        setError(
          res.status === 429
            ? "Too many requests. Please try again later."
            : "Unable to process your request. Please try again."
        );

        return;
      }

      setSubmittedEmail(targetEmail);

      setMessage(
        "If an account exists for this email address, you should receive password reset instructions."
      );

      setSuccess(true);
      setCooldown(30);

    } catch {
      setError(
        "Something went wrong. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  /* ================= FORM SUBMISSION ================= */

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    await sendResetLink(email.trim());
  };

  /* ================= CHANGE EMAIL ================= */

  const changeEmail = () => {
    setSuccess(false);
    setMessage("");
    setError("");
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

        {/* ================= DESKTOP BRAND LOGO ================= */}

        <div className="relative z-10">
          <BrandLogo darkPanel />
        </div>

        {/* ================= BRAND CONTENT ================= */}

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

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-300/20 bg-teal-400/10 px-4 py-2 text-xs font-medium text-teal-200">

            <ShieldCheck className="h-4 w-4" />

            Account Recovery

          </div>

          <h2 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">

            Recover your

            <span className="mt-2 block bg-gradient-to-r from-teal-300 via-cyan-300 to-emerald-200 bg-clip-text text-transparent">

              Clinical Workspace.

            </span>

          </h2>

          <p className="mt-5 max-w-lg text-sm leading-relaxed text-teal-100/70 xl:text-base">

            Forgot your password? Follow a few simple steps
            to regain access to your account and continue
            exploring intelligent clinical insights with CliniQ.

          </p>

          {/* ================= SECURITY ILLUSTRATION ================= */}

          <RecoveryIllustration />

          {/* ================= INTERACTIVE RECOVERY GUIDE ================= */}

          <RecoveryGuide />

        </motion.div>

        {/* ================= BRAND FOOTER ================= */}

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5">

          <p className="text-xs text-teal-100/50">

            © {new Date().getFullYear()} CliniQ

          </p>

          <div className="flex items-center gap-2 text-xs text-teal-200/70">

            <Activity className="h-4 w-4" />

            Healthcare AI Platform

          </div>

        </div>

      </section>

      {/* ================= RIGHT RECOVERY PANEL ================= */}

      <section className="relative flex min-h-dvh flex-col overflow-hidden bg-white dark:bg-slate-950">

        {/* BACKGROUND DECORATION */}

        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-teal-100/70 blur-[100px] dark:bg-teal-900/20" />

        <div className="pointer-events-none absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-cyan-100/60 blur-[100px] dark:bg-cyan-950/30" />

        {/* ================= TOP NAVIGATION ================= */}

        <header className="relative z-10 flex items-center justify-between px-5 py-6 sm:px-10">

          <Link
            href="/login"
            className="group flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400"
          >

            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />

            Back to login

          </Link>

          {/* THEME SWITCHER */}

          <button
            type="button"
            onClick={toggleTheme}
            disabled={!mounted}
            title={darkMode ? "Light mode" : "Dark mode"}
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

        {/* ================= MAIN FORM CONTAINER ================= */}

        <div className="relative z-10 flex flex-1 items-center justify-center px-5 py-10 sm:px-10">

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

            {/* ================= MOBILE BRAND LOGO ================= */}

            <div className="mb-8 lg:hidden">

              <BrandLogo />

            </div>

            <AnimatePresence mode="wait" initial={false}>

              {!success ? (

                /* ================= FORGOT PASSWORD FORM ================= */

                <motion.div
                  key="recovery-form"
                  initial={{
                    opacity: 0,
                    y: reduceMotion ? 0 : 15,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  exit={{
                    opacity: 0,
                    y: reduceMotion ? 0 : -15,
                  }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.25,
                  }}
                >

                  {/* HEADING ICON */}

                  <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-teal-100 bg-teal-50 text-teal-600 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-400">

                    <KeyRound className="h-8 w-8" />

                  </div>

                  <div className="mb-3 flex items-center gap-2">

                    <span className="h-2 w-2 rounded-full bg-teal-500" />

                    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-teal-600 dark:text-teal-400">

                      Account Recovery

                    </p>

                  </div>

                  <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">

                    Forgot your password?

                  </h2>

                  <p className="mt-4 text-sm leading-relaxed text-slate-500 dark:text-slate-400">

                    No worries! Enter the email address
                    associated with your account to request
                    a password reset link.

                  </p>

                  {/* ================= EMAIL FORM ================= */}

                  <form
                    onSubmit={handleSubmit}
                    className="mt-8 space-y-5"
                  >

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
                          placeholder="Enter your registered email"
                          required
                          disabled={loading}
                          value={email}
                          onChange={(event) => {
                            setEmail(event.target.value);
                            setError("");
                          }}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-3.5 pl-12 pr-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10 disabled:opacity-60 dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:focus:border-teal-500 dark:focus:bg-slate-900"
                        />

                      </div>

                      <p className="text-xs text-slate-400">

                        Use the email address you registered with.

                      </p>

                    </div>

                    <ErrorMessage error={error} />

                    {/* ================= SUBMIT BUTTON ================= */}

                    <motion.button
                      type="submit"
                      disabled={loading || cooldown > 0}
                      whileHover={
                        reduceMotion || loading || cooldown > 0
                          ? undefined
                          : { y: -2 }
                      }
                      whileTap={
                        reduceMotion || loading || cooldown > 0
                          ? undefined
                          : { scale: 0.98 }
                      }
                      className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-teal-500/20 transition-all hover:shadow-xl hover:shadow-teal-500/30 disabled:cursor-not-allowed disabled:opacity-60"
                    >

                      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full motion-reduce:transition-none" />

                      {loading ? (

                        <>

                          <Loader2 className="h-5 w-5 motion-safe:animate-spin" />

                          Sending reset link...

                        </>

                      ) : cooldown > 0 ? (

                        `Please wait ${cooldown}s`

                      ) : (

                        <>

                          Send Reset Link

                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />

                        </>

                      )}

                    </motion.button>

                  </form>

                  {/* ================= BACK TO LOGIN ================= */}

                  <div className="mt-7 flex justify-center">

                    <Link
                      href="/login"
                      className="group inline-flex items-center gap-2 text-sm font-semibold text-teal-600 hover:underline dark:text-teal-400"
                    >

                      <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />

                      Back to Sign In

                    </Link>

                  </div>

                  {/* ================= RECOVERY INFORMATION ================= */}

                  <div className="mt-8 flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-600 dark:bg-teal-950 dark:text-teal-400">

                      <ShieldCheck className="h-5 w-5" />

                    </div>

                    <div>

                      <h3 className="text-xs font-semibold">

                        Password Recovery

                      </h3>

                      <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">

                        You can request a reset link without
                        signing in to your CliniQ workspace.

                      </p>

                    </div>

                  </div>

                </motion.div>

              ) : (

                /* ================= SUCCESS SCREEN ================= */

                <motion.div
                  key="success-screen"
                  initial={{
                    opacity: 0,
                    scale: reduceMotion ? 1 : 0.96,
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.3,
                  }}
                  className="text-center"
                >

                  {/* ================= ANIMATED SUCCESS ICON ================= */}

                  <div className="relative mx-auto mb-8 flex h-28 w-28 items-center justify-center">

                    <motion.div
                      className="absolute inset-0 rounded-full border border-teal-300/40"
                      animate={
                        reduceMotion
                          ? undefined
                          : {
                              scale: [1, 1.25, 1],
                              opacity: [0.6, 0.2, 0.6],
                            }
                      }
                      transition={{
                        duration: 2.5,
                        repeat: Infinity,
                      }}
                    />

                    <div className="absolute inset-3 rounded-full bg-teal-100/60 dark:bg-teal-950/60" />

                    <motion.div
                      initial={{
                        scale: reduceMotion ? 1 : 0.5,
                      }}
                      animate={{ scale: 1 }}
                      transition={{
                        type: "spring",
                        stiffness: 180,
                        damping: 15,
                      }}
                      className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-teal-500 to-cyan-600 text-white shadow-xl shadow-teal-500/20"
                    >

                      <MailCheck className="h-10 w-10" />

                      <div className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-emerald-500 dark:border-slate-950">

                        <CheckCircle2 className="h-4 w-4" />

                      </div>

                    </motion.div>

                  </div>

                  <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-600 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-400">

                    <CheckCircle2 className="h-4 w-4" />

                    Request submitted

                  </div>

                  <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">

                    Check your email

                  </h2>

                  <p
                    role="status"
                    className="mt-4 text-sm leading-relaxed text-slate-500 dark:text-slate-400"
                  >

                    {message}

                  </p>

                  {/* ================= SUBMITTED EMAIL ================= */}

                  <div className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 dark:border-teal-900 dark:bg-teal-950/50">

                    <Mail className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />

                    <span className="break-all text-sm font-semibold text-teal-700 dark:text-teal-300">

                      {submittedEmail}

                    </span>

                  </div>

                  {/* ================= EMAIL INSTRUCTIONS ================= */}

                  <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-left dark:border-slate-800 dark:bg-slate-900/60">

                    <div className="mb-3 flex items-center gap-2">

                      <Info className="h-4 w-4 text-teal-500" />

                      <h3 className="text-sm font-semibold">

                        What should you do next?

                      </h3>

                    </div>

                    <div className="space-y-3">

                      {[
                        "Check your email inbox.",
                        "Open the password reset email.",
                        "Follow the link to create a new password.",
                        "Check your spam or junk folder if needed.",
                      ].map((item, index) => (

                        <div
                          key={item}
                          className="flex items-start gap-3"
                        >

                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-100 text-[10px] font-bold text-teal-700 dark:bg-teal-950 dark:text-teal-400">

                            {index + 1}

                          </span>

                          <p className="pt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">

                            {item}

                          </p>

                        </div>

                      ))}

                    </div>

                  </div>

                  <div className="mt-4 text-left">

                    <ErrorMessage error={error} />

                  </div>

                  {/* ================= RESEND BUTTON ================= */}

                  <button
                    type="button"
                    disabled={loading || cooldown > 0}
                    onClick={() =>
                      sendResetLink(submittedEmail)
                    }
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-5 py-3.5 text-sm font-semibold text-teal-700 transition-colors hover:bg-teal-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-teal-900 dark:bg-teal-950/50 dark:text-teal-400 dark:hover:bg-teal-950"
                  >

                    {loading ? (

                      <Loader2 className="h-4 w-4 motion-safe:animate-spin" />

                    ) : (

                      <RefreshCw className="h-4 w-4" />

                    )}

                    {loading
                      ? "Sending..."
                      : cooldown > 0
                      ? `Resend link in ${cooldown}s`
                      : "Resend Reset Link"}

                  </button>

                  {/* ================= CHANGE EMAIL ================= */}

                  <button
                    type="button"
                    disabled={loading}
                    onClick={changeEmail}
                    className="mt-4 text-sm font-medium text-slate-500 transition-colors hover:text-teal-600 disabled:opacity-50 dark:text-slate-400 dark:hover:text-teal-400"
                  >

                    Try another email address

                  </button>

                  {/* ================= RETURN TO LOGIN ================= */}

                  <Link
                    href="/login"
                    className="group mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-teal-500/20 transition-all hover:shadow-xl"
                  >

                    <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />

                    Back to Sign In

                  </Link>

                </motion.div>

              )}

            </AnimatePresence>

          </motion.div>

        </div>

        {/* ================= FOOTER ================= */}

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

/* ================= REUSABLE CLINIQ BRAND LOGO ================= */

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

      {/* CLINIQ IMAGE */}

      <div
        className={`relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-white shadow-lg shadow-teal-500/10 transition-transform duration-300 group-hover:scale-105 ${
          darkPanel
            ? "border-white/20"
            : "border-teal-100 dark:border-slate-700"
        }`}
      >

        <Image
          src="/cliniq-logo.webp"
          alt=""
          width={112}
          height={112}
          priority
          className="pointer-events-none absolute left-1/2 top-1/2 h-[112px] w-[112px] max-w-none -translate-x-[52%] -translate-y-[38%] object-contain"
        />

      </div>

      {/* BRAND NAME */}

      <div>

        <p
          className={`text-2xl font-extrabold leading-none tracking-tight ${
            darkPanel
              ? "text-white"
              : "text-slate-900 dark:text-white"
          }`}
        >

          Clini<span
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

/* ================= ANIMATED RECOVERY ILLUSTRATION ================= */

function RecoveryIllustration() {
  const reduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto my-8 flex h-52 w-full max-w-sm items-center justify-center"
    >

      {/* OUTER RINGS */}

      <motion.div
        className="absolute h-48 w-48 rounded-full border border-dashed border-teal-300/25"
        animate={
          reduceMotion ? undefined : { rotate: 360 }
        }
        transition={{
          duration: 35,
          repeat: Infinity,
          ease: "linear",
        }}
      />

      <div className="absolute h-40 w-40 rounded-full border border-teal-300/15" />

      <motion.div
        className="absolute h-32 w-32 rounded-full bg-teal-400/10 blur-xl"
        animate={
          reduceMotion
            ? undefined
            : { scale: [1, 1.3, 1] }
        }
        transition={{
          duration: 4,
          repeat: Infinity,
        }}
      />

      {/* CONNECTING LINES */}

      <div className="absolute left-[15%] right-[15%] top-1/2 border-t border-dashed border-teal-300/30" />

      {/* CENTRAL SHIELD */}

      <motion.div
        className="relative z-10 flex h-28 w-28 items-center justify-center rounded-3xl border border-teal-300/30 bg-gradient-to-br from-teal-500/30 to-cyan-500/10 shadow-2xl backdrop-blur-xl"
        animate={
          reduceMotion
            ? undefined
            : { y: [0, -7, 0] }
        }
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >

        <ShieldCheck className="h-16 w-16 text-teal-200" />

        <div className="absolute -bottom-2 -right-2 flex h-10 w-10 items-center justify-center rounded-xl border border-teal-300/30 bg-teal-700 text-white shadow-lg">

          <Lock className="h-5 w-5" />

        </div>

      </motion.div>

      {/* EMAIL ICON */}

      <motion.div
        className="absolute left-[5%] top-[35%] flex h-14 w-14 items-center justify-center rounded-2xl border border-teal-300/25 bg-teal-950 text-teal-300 shadow-lg"
        animate={
          reduceMotion
            ? undefined
            : { y: [0, -8, 0] }
        }
        transition={{
          duration: 4,
          repeat: Infinity,
          delay: 0.5,
        }}
      >

        <Mail className="h-6 w-6" />

      </motion.div>

      {/* KEY ICON */}

      <motion.div
        className="absolute right-[5%] top-[35%] flex h-14 w-14 items-center justify-center rounded-2xl border border-teal-300/25 bg-teal-950 text-teal-300 shadow-lg"
        animate={
          reduceMotion
            ? undefined
            : { y: [0, 8, 0] }
        }
        transition={{
          duration: 4,
          repeat: Infinity,
          delay: 1,
        }}
      >

        <KeyRound className="h-6 w-6" />

      </motion.div>

      <Sparkles className="absolute right-[25%] top-2 h-5 w-5 text-teal-300/60" />

    </div>
  );
}

/* ================= INTERACTIVE RECOVERY GUIDE ================= */

function RecoveryGuide() {
  const reduceMotion = useReducedMotion();
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      icon: Mail,
      title: "Enter your email",
      short: "Email",
      description:
        "Provide the email address associated with your CliniQ account.",
    },
    {
      icon: MailCheck,
      title: "Check your inbox",
      short: "Verify",
      description:
        "Look for the password reset email and follow the instructions provided.",
    },
    {
      icon: KeyRound,
      title: "Create a new password",
      short: "Reset",
      description:
        "Choose a new password and return to your CliniQ workspace.",
    },
  ];

  const currentStep = steps[activeStep];
  const ActiveIcon = currentStep.icon;

  return (
    <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-5 shadow-2xl backdrop-blur-xl">

      {/* GUIDE HEADER */}

      <div className="mb-5 flex items-center justify-between gap-3">

        <div>

          <h3 className="text-sm font-semibold">

            Password Recovery Guide

          </h3>

          <p className="mt-1 text-[11px] text-teal-100/50">

            Explore the three recovery steps

          </p>

        </div>

        <span className="rounded-full border border-teal-300/15 bg-teal-400/10 px-3 py-1.5 text-[10px] font-medium text-teal-200">

          Step {activeStep + 1} of 3

        </span>

      </div>

      {/* ================= PROGRESS INDICATOR ================= */}

      <div className="mb-4 grid grid-cols-3 gap-2">

        {steps.map((step, index) => (

          <div
            key={step.title}
            className={`h-1 rounded-full transition-colors ${
              index <= activeStep
                ? "bg-teal-400"
                : "bg-white/10"
            }`}
          />

        ))}

      </div>

      {/* ================= INTERACTIVE STEP BUTTONS ================= */}

      <div className="grid grid-cols-3 gap-2">

        {steps.map((step, index) => {
          const Icon = step.icon;

          return (
            <button
              key={step.title}
              type="button"
              onClick={() => setActiveStep(index)}
              aria-pressed={activeStep === index}
              aria-label={step.title}
              className={`flex flex-col items-center gap-2 rounded-xl border p-3 transition-all ${
                activeStep === index
                  ? "border-teal-300/40 bg-teal-400/15 text-teal-200"
                  : "border-white/10 bg-white/5 text-teal-100/50 hover:bg-white/10"
              }`}
            >

              <Icon className="h-6 w-6" />

              <span className="text-[11px] font-medium">

                {step.short}

              </span>

            </button>
          );
        })}

      </div>

      {/* ================= ACTIVE STEP DESCRIPTION ================= */}

      <div className="mt-4 rounded-xl border border-white/10 bg-slate-950/30 p-4">

        <AnimatePresence mode="wait" initial={false}>

          <motion.div
            key={activeStep}
            initial={{
              opacity: 0,
              x: reduceMotion ? 0 : 10,
            }}
            animate={{
              opacity: 1,
              x: 0,
            }}
            exit={{
              opacity: 0,
              x: reduceMotion ? 0 : -10,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.2,
            }}
            className="flex items-center gap-3"
          >

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-400/15 text-teal-300">

              <ActiveIcon className="h-6 w-6" />

            </div>

            <div>

              <h4 className="text-sm font-semibold">

                {currentStep.title}

              </h4>

              <p className="mt-1 text-[11px] leading-relaxed text-teal-100/60">

                {currentStep.description}

              </p>

            </div>

          </motion.div>

        </AnimatePresence>

      </div>

      {/* ================= NEXT STEP BUTTON ================= */}

      <button
        type="button"
        onClick={() =>
          setActiveStep((previous) => (previous + 1) % 3)
        }
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-teal-300/20 bg-teal-400/10 px-4 py-3 text-xs font-semibold text-teal-200 transition-colors hover:bg-teal-400/20"
      >

        {activeStep === 2
          ? "Restart guide"
          : "Explore next step"}

        <ChevronRight className="h-4 w-4" />

      </button>

      <p className="mt-3 text-center text-[10px] text-teal-100/50">

        Interactive recovery overview

      </p>

    </div>
  );
}

/* ================= ERROR MESSAGE ================= */

function ErrorMessage({
  error,
}: {
  error: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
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

              Request unsuccessful

            </p>

            <p className="mt-1 text-xs leading-relaxed">

              {error}

            </p>

          </div>

        </motion.div>

      )}

    </AnimatePresence>
  );
}
