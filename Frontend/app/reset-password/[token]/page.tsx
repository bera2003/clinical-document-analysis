
"use client";

import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import {
  Lock,
  KeyRound,
  ShieldCheck,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  Sun,
  Moon,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  Activity,
  Circle,
  RefreshCw,
  Check,
} from "lucide-react";

/* ================= RESET PASSWORD PAGE ================= */

export default function ResetPasswordPage() {
  const { token } = useParams();
  const router = useRouter();
  const reduceMotion = useReducedMotion();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [darkMode, setDarkMode] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [themeError, setThemeError] = useState("");

  /* ================= PASSWORD STRENGTH ================= */

  const passwordRules = [
    {
      label: "At least 8 characters",
      valid: newPassword.length >= 8,
    },
    {
      label: "Uppercase and lowercase letters",
      valid:
        /[A-Z]/.test(newPassword) &&
        /[a-z]/.test(newPassword),
    },
    {
      label: "At least one number",
      valid: /[0-9]/.test(newPassword),
    },
    {
      label: "At least one special character",
      valid: /[^a-zA-Z0-9]/.test(newPassword),
    },
  ];

  const passwordStrength = passwordRules.filter(
    (rule) => rule.valid
  ).length;

  const strengthLabels = [
    "Very weak",
    "Weak",
    "Fair",
    "Good",
    "Strong",
  ];

  const strengthColors = [
    "bg-rose-500",
    "bg-rose-500",
    "bg-amber-500",
    "bg-lime-500",
    "bg-teal-500",
  ];

  const strengthTextColors = [
    "text-rose-500",
    "text-rose-500",
    "text-amber-500",
    "text-lime-600 dark:text-lime-400",
    "text-teal-600 dark:text-teal-400",
  ];

  const passwordsMatch =
    confirmPassword.length > 0 &&
    newPassword === confirmPassword;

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

  /* ================= AUTOMATIC LOGIN REDIRECT ================= */

  useEffect(() => {
    if (!success) return;

    const timer = window.setTimeout(() => {
      router.push("/login");
    }, 2000);

    return () => window.clearTimeout(timer);
  }, [success, router]);

  /* ================= RESET PASSWORD HANDLER ================= */

  const handleReset = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (loading || success) return;

    setError("");

    if (typeof token !== "string" || !token) {
      setError(
        "Invalid password reset link. Please request a new link."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/reset-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token,
            new_password: newPassword,
            confirm_password: confirmPassword,
          }),
        }
      );

      if (res.ok) {
        setSuccess(true);
        setNewPassword("");
        setConfirmPassword("");
      } else {
        const data = await res.json().catch(() => null);

        setError(
          typeof data?.detail === "string"
            ? data.detail
            : "Unable to reset your password. Please check your reset link and try again."
        );
      }
    } catch {
      setError(
        "Something went wrong. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  /* ================= SHARED INPUT STYLE ================= */

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50/80 py-3.5 pl-12 pr-12 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10 disabled:opacity-60 dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:focus:border-teal-500 dark:focus:bg-slate-900";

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

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-300/20 bg-teal-400/10 px-4 py-2 text-xs font-medium text-teal-200">

            <ShieldCheck className="h-4 w-4" />

            Account Protection

          </div>

          <h2 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">

            A fresh start for your

            <span className="mt-2 block bg-gradient-to-r from-teal-300 via-cyan-300 to-emerald-200 bg-clip-text text-transparent">

              Clinical Workspace.

            </span>

          </h2>

          <p className="mt-5 max-w-lg text-sm leading-relaxed text-teal-100/70 xl:text-base">

            Create a new password and regain access to
            your CliniQ workspace. Continue transforming
            clinical documents into meaningful,
            organized insights.

          </p>

          {/* ================= SECURITY ILLUSTRATION ================= */}

          <SecurityIllustration success={success} />

          {/* ================= INTERACTIVE RESET PROGRESS ================= */}

          <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-5 shadow-2xl backdrop-blur-xl">

            <div className="mb-5 flex items-center justify-between gap-3">

              <div>

                <h3 className="text-sm font-semibold">

                  Password Reset Progress

                </h3>

                <p className="mt-1 text-[11px] text-teal-100/50">

                  Complete your account recovery

                </p>

              </div>

              <Activity className="h-5 w-5 text-teal-300" />

            </div>

            {/* PROGRESS BARS */}

            <div className="mb-5 grid grid-cols-3 gap-2">

              {[
                newPassword.length > 0 || success,
                passwordsMatch || success,
                success,
              ].map((completed, index) => (

                <div
                  key={index}
                  className={`h-1.5 rounded-full transition-colors duration-300 ${
                    completed
                      ? "bg-teal-400"
                      : "bg-white/10"
                  }`}
                />

              ))}

            </div>

            <div className="space-y-3">

              <ProgressItem
                number={1}
                title="Create a new password"
                description="Choose a password for your account."
                completed={newPassword.length > 0 || success}
              />

              <ProgressItem
                number={2}
                title="Confirm your password"
                description="Make sure both passwords match."
                completed={passwordsMatch || success}
              />

              <ProgressItem
                number={3}
                title="Complete password reset"
                description="Return to your CliniQ workspace."
                completed={success}
              />

            </div>

          </div>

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

      {/* ================= RIGHT RESET PANEL ================= */}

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

                /* ================= RESET PASSWORD FORM ================= */

                <motion.div
                  key="reset-form"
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

                      Password Recovery

                    </p>

                  </div>

                  <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">

                    Create a new password

                  </h2>

                  <p className="mt-4 text-sm leading-relaxed text-slate-500 dark:text-slate-400">

                    Choose a strong password to regain access
                    to your CliniQ account.

                  </p>

                  {/* ================= PASSWORD FORM ================= */}

                  <form
                    onSubmit={handleReset}
                    className="mt-8 space-y-5"
                  >

                    {/* ================= NEW PASSWORD ================= */}

                    <div className="space-y-2">

                      <label
                        htmlFor="newPassword"
                        className="text-sm font-semibold text-slate-700 dark:text-slate-200"
                      >

                        New password

                      </label>

                      <div className="group relative">

                        <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-teal-500" />

                        <input
                          id="newPassword"
                          name="newPassword"
                          type={showPassword ? "text" : "password"}
                          autoComplete="new-password"
                          placeholder="Create a new password"
                          required
                          disabled={loading}
                          value={newPassword}
                          onChange={(event) => {
                            setNewPassword(event.target.value);
                            setError("");
                          }}
                          className={inputClass}
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setShowPassword((previous) => !previous)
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

                      {/* ================= PASSWORD STRENGTH ================= */}

                      <AnimatePresence initial={false}>

                        {newPassword.length > 0 && (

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
                              duration: reduceMotion ? 0 : 0.25,
                            }}
                            className="overflow-hidden"
                          >

                            <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">

                              <div className="mb-2 flex items-center justify-between">

                                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">

                                  Password strength

                                </span>

                                <span
                                  className={`text-xs font-semibold ${strengthTextColors[passwordStrength]}`}
                                >

                                  {strengthLabels[passwordStrength]}

                                </span>

                              </div>

                              {/* STRENGTH BARS */}

                              <div className="grid grid-cols-4 gap-1.5">

                                {[1, 2, 3, 4].map((level) => (

                                  <div
                                    key={level}
                                    className={`h-1.5 rounded-full transition-colors duration-300 ${
                                      passwordStrength >= level
                                        ? strengthColors[passwordStrength]
                                        : "bg-slate-200 dark:bg-slate-800"
                                    }`}
                                  />

                                ))}

                              </div>

                              {/* PASSWORD RECOMMENDATIONS */}

                              <div className="mt-3 grid gap-2">

                                {passwordRules.map((rule) => (

                                  <div
                                    key={rule.label}
                                    className={`flex items-center gap-2 text-[11px] transition-colors ${
                                      rule.valid
                                        ? "text-teal-600 dark:text-teal-400"
                                        : "text-slate-500 dark:text-slate-400"
                                    }`}
                                  >

                                    {rule.valid ? (
                                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                                    ) : (
                                      <Circle className="h-3.5 w-3.5 shrink-0" />
                                    )}

                                    {rule.label}

                                  </div>

                                ))}

                              </div>

                              <p className="mt-3 text-[10px] text-slate-400">

                                Recommendations for a stronger password.

                              </p>

                            </div>

                          </motion.div>

                        )}

                      </AnimatePresence>

                    </div>

                    {/* ================= CONFIRM PASSWORD ================= */}

                    <div className="space-y-2">

                      <label
                        htmlFor="confirmPassword"
                        className="text-sm font-semibold text-slate-700 dark:text-slate-200"
                      >

                        Confirm new password

                      </label>

                      <div className="group relative">

                        <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-teal-500" />

                        <input
                          id="confirmPassword"
                          name="confirmPassword"
                          type={
                            showConfirmPassword
                              ? "text"
                              : "password"
                          }
                          autoComplete="new-password"
                          placeholder="Confirm your new password"
                          required
                          disabled={loading}
                          value={confirmPassword}
                          onChange={(event) => {
                            setConfirmPassword(event.target.value);
                            setError("");
                          }}
                          aria-invalid={
                            confirmPassword.length > 0 &&
                            !passwordsMatch
                          }
                          className={`${inputClass} ${
                            confirmPassword.length > 0
                              ? passwordsMatch
                                ? "border-teal-500 dark:border-teal-600"
                                : "border-rose-400 dark:border-rose-700"
                              : ""
                          }`}
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setShowConfirmPassword(
                              (previous) => !previous
                            )
                          }
                          aria-label={
                            showConfirmPassword
                              ? "Hide confirmed password"
                              : "Show confirmed password"
                          }
                          aria-pressed={showConfirmPassword}
                          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-teal-600 dark:hover:bg-slate-800 dark:hover:text-teal-400"
                        >

                          {showConfirmPassword ? (
                            <EyeOff className="h-5 w-5" />
                          ) : (
                            <Eye className="h-5 w-5" />
                          )}

                        </button>

                      </div>

                      {/* PASSWORD MATCHING FEEDBACK */}

                      <AnimatePresence initial={false}>

                        {confirmPassword.length > 0 && (

                          <motion.div
                            role="status"
                            initial={{
                              opacity: 0,
                              y: reduceMotion ? 0 : -5,
                            }}
                            animate={{
                              opacity: 1,
                              y: 0,
                            }}
                            exit={{ opacity: 0 }}
                            className={`flex items-center gap-1.5 text-xs font-medium ${
                              passwordsMatch
                                ? "text-teal-600 dark:text-teal-400"
                                : "text-rose-600 dark:text-rose-400"
                            }`}
                          >

                            {passwordsMatch ? (
                              <CheckCircle2 className="h-4 w-4" />
                            ) : (
                              <AlertCircle className="h-4 w-4" />
                            )}

                            {passwordsMatch
                              ? "Passwords match"
                              : "Passwords do not match"}

                          </motion.div>

                        )}

                      </AnimatePresence>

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
                          exit={{ opacity: 0 }}
                          className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-400"
                        >

                          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

                          <div>

                            <p className="font-semibold">

                              Password reset unsuccessful

                            </p>

                            <p className="mt-1 text-xs leading-relaxed">

                              {error}

                            </p>

                            <Link
                              href="/forgot-password"
                              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold underline"
                            >

                              Request a new reset link

                              <ArrowRight className="h-3 w-3" />

                            </Link>

                          </div>

                        </motion.div>

                      )}

                    </AnimatePresence>

                    {/* ================= RESET PASSWORD BUTTON ================= */}

                    <motion.button
                      type="submit"
                      disabled={loading || success}
                      whileHover={
                        reduceMotion || loading
                          ? undefined
                          : { y: -2 }
                      }
                      whileTap={
                        reduceMotion || loading
                          ? undefined
                          : { scale: 0.98 }
                      }
                      className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-teal-500/20 transition-all hover:shadow-xl hover:shadow-teal-500/30 disabled:cursor-not-allowed disabled:opacity-60"
                    >

                      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full motion-reduce:transition-none" />

                      {loading ? (

                        <>

                          <Loader2 className="h-5 w-5 motion-safe:animate-spin" />

                          Resetting password...

                        </>

                      ) : (

                        <>

                          Reset Password

                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />

                        </>

                      )}

                    </motion.button>

                  </form>

                  {/* ================= REQUEST NEW LINK ================= */}

                  <div className="mt-7 text-center">

                    <p className="text-sm text-slate-500 dark:text-slate-400">

                      Reset link expired?

                    </p>

                    <Link
                      href="/forgot-password"
                      className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-teal-600 hover:underline dark:text-teal-400"
                    >

                      <RefreshCw className="h-4 w-4" />

                      Request a new reset link

                    </Link>

                  </div>

                  {/* ================= SECURITY INFORMATION ================= */}

                  <div className="mt-8 flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-600 dark:bg-teal-950 dark:text-teal-400">

                      <ShieldCheck className="h-5 w-5" />

                    </div>

                    <div>

                      <h3 className="text-xs font-semibold">

                        Protect your account

                      </h3>

                      <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">

                        Use a unique password that you do not
                        use for other accounts. Never share
                        your password or reset link with anyone.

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

                  {/* ANIMATED SUCCESS ICON */}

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

                      <ShieldCheck className="h-10 w-10" />

                      <div className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-emerald-500 dark:border-slate-950">

                        <Check className="h-4 w-4" />

                      </div>

                    </motion.div>

                  </div>

                  <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-600 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-400">

                    <CheckCircle2 className="h-4 w-4" />

                    Password Updated

                  </div>

                  <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">

                    Password reset successful!

                  </h2>

                  <p
                    role="status"
                    className="mt-4 text-sm leading-relaxed text-slate-500 dark:text-slate-400"
                  >

                    Your password has been updated successfully.
                    You can now sign in to your CliniQ workspace
                    using your new password.

                  </p>

                  {/* ================= REDIRECT PROGRESS ================= */}

                  <div className="mt-7 rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900/60">

                    <div className="flex items-center justify-center gap-2 text-sm font-medium text-teal-600 dark:text-teal-400">

                      <Loader2 className="h-4 w-4 motion-safe:animate-spin" />

                      Redirecting to login...

                    </div>

                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">

                      <motion.div
                        initial={{
                          width: reduceMotion ? "100%" : "0%",
                        }}
                        animate={{ width: "100%" }}
                        transition={{
                          duration: reduceMotion ? 0 : 1.7,
                          ease: "linear",
                        }}
                        className="h-full rounded-full bg-gradient-to-r from-teal-500 to-cyan-500"
                      />

                    </div>

                    <p className="mt-3 text-xs text-slate-400">

                      You will be redirected automatically.

                    </p>

                  </div>

                  {/* ================= MANUAL LOGIN BUTTON ================= */}

                  <Link
                    href="/login"
                    className="group mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-teal-500/20 transition-all hover:shadow-xl"
                  >

                    Continue to Sign In

                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />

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

      {/* CLINIQ LOGO IMAGE */}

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

/* ================= SECURITY ILLUSTRATION ================= */

function SecurityIllustration({
  success,
}: {
  success: boolean;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto my-8 flex h-52 w-full max-w-sm items-center justify-center"
    >

      {/* ANIMATED OUTER RINGS */}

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
        className="absolute h-32 w-32 rounded-full bg-teal-400/15 blur-xl"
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

      {/* CONNECTING LINE */}

      <div className="absolute left-[15%] right-[15%] top-1/2 border-t border-dashed border-teal-300/30" />

      {/* CENTRAL LOCK */}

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

        <AnimatePresence mode="wait">

          <motion.div
            key={success ? "success" : "lock"}
            initial={{
              opacity: 0,
              scale: reduceMotion ? 1 : 0.8,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            exit={{ opacity: 0 }}
          >

            {success ? (

              <ShieldCheck className="h-16 w-16 text-teal-200" />

            ) : (

              <Lock className="h-16 w-16 text-teal-200" />

            )}

          </motion.div>

        </AnimatePresence>

        <div className="absolute -bottom-2 -right-2 flex h-10 w-10 items-center justify-center rounded-xl border border-teal-300/30 bg-teal-700 text-white shadow-lg">

          {success ? (

            <CheckCircle2 className="h-5 w-5" />

          ) : (

            <KeyRound className="h-5 w-5" />

          )}

        </div>

      </motion.div>

      {/* FLOATING SHIELD */}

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

        <ShieldCheck className="h-6 w-6" />

      </motion.div>

      {/* FLOATING KEY */}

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

/* ================= PROGRESS ITEM ================= */

function ProgressItem({
  number,
  title,
  description,
  completed,
}: {
  number: number;
  title: string;
  description: string;
  completed: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-3 rounded-xl border p-3 transition-colors duration-300 ${
        completed
          ? "border-teal-300/25 bg-teal-400/10"
          : "border-white/10 bg-white/5"
      }`}
    >

      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
          completed
            ? "bg-teal-400/20 text-teal-200"
            : "bg-white/10 text-teal-100/50"
        }`}
      >

        {completed ? (

          <CheckCircle2 className="h-5 w-5" />

        ) : (

          <span className="text-sm font-semibold">

            {number}

          </span>

        )}

      </div>

      <div className="flex-1">

        <h4 className="text-xs font-semibold text-white">

          {title}

        </h4>

        <p className="mt-1 text-[10px] leading-relaxed text-teal-100/50">

          {description}

        </p>

      </div>

      {completed && (

        <Check className="h-4 w-4 shrink-0 text-teal-300" />

      )}

    </div>
  );
}
