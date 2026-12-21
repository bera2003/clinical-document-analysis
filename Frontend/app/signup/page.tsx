
"use client";

import {
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import {
  Mail,
  Lock,
  User,
  UserPlus,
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
  BarChart3,
  UploadCloud,
  Circle,
  Check,
  ChevronRight,
} from "lucide-react";

/* ================= SIGNUP PAGE ================= */

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useAuth();
  const reduceMotion = useReducedMotion();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [darkMode, setDarkMode] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [themeError, setThemeError] = useState("");

  /* ================= PASSWORD STRENGTH ================= */

  const passwordRules = [
    {
      label: "At least 8 characters",
      valid: password.length >= 8,
    },
    {
      label: "Uppercase and lowercase letters",
      valid:
        /[A-Z]/.test(password) &&
        /[a-z]/.test(password),
    },
    {
      label: "At least one number",
      valid: /[0-9]/.test(password),
    },
    {
      label: "At least one special character",
      valid: /[^a-zA-Z0-9]/.test(password),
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
    password === confirmPassword;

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

  /* ================= SIGNUP HANDLER ================= */

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (loading) return;

    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const success = await signup(
        name,
        email,
        password
      );

      if (success) {
        router.push("/dashboard");
      } else {
        setError(
          "Signup failed. Email may already exist."
        );

        setLoading(false);
      }
    } catch {
      setError(
        "Unable to create your account. Please try again."
      );

      setLoading(false);
    }
  };

  /* ================= SHARED INPUT STYLE ================= */

  const inputClass =
    "h-[52px] w-full rounded-xl border border-slate-200 bg-slate-50/80 py-3.5 pl-12 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10 disabled:opacity-60 dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:focus:border-teal-500 dark:focus:bg-slate-900";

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

          {/* BRAND HEADING */}

          <h2 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">

            Better documentation.

            <span className="mt-2 block bg-gradient-to-r from-teal-300 via-cyan-300 to-emerald-200 bg-clip-text text-transparent">

              Smarter clinical insights.

            </span>

          </h2>

          <p className="mt-5 max-w-lg text-sm leading-relaxed text-teal-100/70 xl:text-base">

            Create your CliniQ workspace to organize clinical
            documents, extract meaningful medical information,
            generate summaries and explore healthcare analytics.

          </p>

          {/* ================= INTERACTIVE WORKFLOW ================= */}

          <WorkflowPreview />

          {/* ================= FEATURE CARDS ================= */}

          <div className="mt-7 grid grid-cols-1 gap-3 xl:grid-cols-3">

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

      {/* ================= RIGHT SIGNUP PANEL ================= */}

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

          {/* THEME SWITCHER */}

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

        {/* ================= SIGNUP FORM CONTAINER ================= */}

        <div className="relative z-10 flex flex-1 items-center justify-center px-5 py-6 sm:px-10">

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

            <div className="mb-7 lg:hidden">

              <BrandLogo />

            </div>

            {/* ================= SIGNUP HEADING ================= */}

            <div className="mb-7">

              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-teal-100 bg-teal-50 text-teal-600 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-400">

                <UserPlus className="h-7 w-7" />

              </div>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">

                Create your account

              </h1>

              <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">

                Get started with{" "}

                <span className="font-semibold text-teal-600 dark:text-teal-400">

                  CliniQ

                </span>

                {" "}and create your personal clinical
                intelligence workspace.

              </p>

            </div>

            {/* ================= SIGNUP FORM ================= */}

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
              aria-busy={loading}
            >

              {/* ================= FULL NAME ================= */}

              <div className="space-y-2">

                <label
                  htmlFor="name"
                  className="text-sm font-semibold text-slate-700 dark:text-slate-200"
                >

                  Full name

                </label>

                <div className="group relative">

                  <User className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-teal-500" />

                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Enter your full name"
                    value={name}
                    disabled={loading}
                    onChange={(event) => {
                      setName(event.target.value);
                      setError("");
                    }}
                    required
                    className={`${inputClass} pr-4`}
                  />

                </div>

              </div>

              {/* ================= EMAIL ADDRESS ================= */}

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
                    placeholder="Enter your email address"
                    value={email}
                    disabled={loading}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setError("");
                    }}
                    required
                    className={`${inputClass} pr-4`}
                  />

                </div>

              </div>

              {/* ================= PASSWORD ================= */}

              <div className="space-y-2">

                <label
                  htmlFor="password"
                  className="text-sm font-semibold text-slate-700 dark:text-slate-200"
                >

                  Password

                </label>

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
                    autoComplete="new-password"
                    placeholder="Create a password"
                    value={password}
                    disabled={loading}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setError("");
                    }}
                    required
                    className={`${inputClass} pr-12`}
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

                {/* ================= PASSWORD STRENGTH ================= */}

                <AnimatePresence initial={false}>

                  {password.length > 0 && (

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

                          <span className={`text-xs font-semibold ${strengthTextColors[passwordStrength]}`}>

                            {strengthLabels[passwordStrength]}

                          </span>

                        </div>

                        {/* STRENGTH BARS */}

                        <div
                          role="meter"
                          aria-label="Password recommendation score"
                          aria-valuemin={0}
                          aria-valuemax={4}
                          aria-valuenow={passwordStrength}
                          aria-valuetext={strengthLabels[passwordStrength]}
                          className="grid grid-cols-4 gap-1.5"
                        >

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

                          Recommendations for a stronger
                          password. Choose a unique password
                          for your account.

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

                  Confirm password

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
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    disabled={loading}
                    onChange={(event) => {
                      setConfirmPassword(event.target.value);
                      setError("");
                    }}
                    aria-invalid={
                      confirmPassword.length > 0 &&
                      !passwordsMatch
                    }
                    required
                    className={`${inputClass} pr-12 ${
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
                      exit={{
                        opacity: 0,
                      }}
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
                    exit={{
                      opacity: 0,
                    }}
                    className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-400"
                  >

                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

                    <div>

                      <p className="font-semibold">

                        Account creation unsuccessful

                      </p>

                      <p className="mt-1 text-xs leading-relaxed">

                        {error}

                      </p>

                    </div>

                  </motion.div>

                )}

              </AnimatePresence>

              {/* ================= CREATE ACCOUNT BUTTON ================= */}

              <motion.button
                type="submit"
                disabled={loading}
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

                    Creating account...

                  </>

                ) : (

                  <>

                    Create CliniQ Account

                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />

                  </>

                )}

              </motion.button>

            </form>

            {/* ================= LOGIN LINK ================= */}

            <p className="mt-7 text-center text-sm text-slate-500 dark:text-slate-400">

              Already have an account?{" "}

              <Link
                href="/login"
                className="font-semibold text-teal-600 hover:underline dark:text-teal-400"
              >

                Sign in

              </Link>

            </p>

            {/* ================= WORKSPACE INFORMATION ================= */}

            <div className="mt-7 flex items-center justify-center gap-2 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/60">

              <ShieldCheck className="h-4 w-4 shrink-0 text-teal-500" />

              <p className="text-center text-[11px] text-slate-500 dark:text-slate-400">

                Your personal clinical document workspace.

              </p>

            </div>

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

      {/* CLINIQ LOGO SYMBOL */}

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

/* ================= WORKFLOW PREVIEW ================= */

function WorkflowPreview() {
  const reduceMotion = useReducedMotion();

  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      icon: UploadCloud,
      title: "Upload Document",
      description:
        "Add clinical documents to your personal CliniQ workspace.",
      detail: "Clinical document input",
      shortLabel: "Upload",
    },
    {
      icon: Brain,
      title: "NLP Processing",
      description:
        "Analyze clinical text using the natural language processing engine.",
      detail: "Intelligent text analysis",
      shortLabel: "Process",
    },
    {
      icon: FileText,
      title: "Entity Extraction & Summary",
      description:
        "Identify clinical entities and organize them into structured summaries.",
      detail: "Structured clinical information",
      shortLabel: "Extract",
    },
    {
      icon: BarChart3,
      title: "Explore Insights",
      description:
        "Explore extracted information through interactive clinical analytics.",
      detail: "Interactive clinical analytics",
      shortLabel: "Analyze",
    },
  ];

  const currentStep = steps[activeStep];

  const ActiveIcon = currentStep.icon;

  return (
    <div className="mt-8 rounded-2xl border border-white/15 bg-white/[0.07] p-4 shadow-2xl backdrop-blur-xl xl:p-5">

      {/* WORKFLOW HEADER */}

      <div className="mb-5 flex items-center justify-between gap-3">

        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-400/15 text-teal-300">

            <Activity className="h-5 w-5" />

          </div>

          <div>

            <h3 className="text-sm font-semibold">

              CliniQ Clinical Workflow

            </h3>

            <p className="mt-1 text-[10px] text-teal-100/50">

              Explore how CliniQ works

            </p>

          </div>

        </div>

        <span className="shrink-0 rounded-full border border-teal-300/15 bg-teal-400/10 px-3 py-1.5 text-[10px] font-medium text-teal-200">

          Step {activeStep + 1} of {steps.length}

        </span>

      </div>

      {/* WORKFLOW PROGRESS */}

      <div className="mb-5 grid grid-cols-4 gap-2">

        {steps.map((step, index) => (

          <div
            key={step.title}
            aria-hidden="true"
            className={`h-1 rounded-full transition-colors ${
              index <= activeStep
                ? "bg-teal-400"
                : "bg-white/10"
            }`}
          />

        ))}

      </div>

      {/* WORKFLOW BUTTONS */}

      <div className="grid grid-cols-4 gap-2">

        {steps.map((step, index) => {
          const Icon = step.icon;

          return (
            <button
              key={step.title}
              type="button"
              onClick={() => setActiveStep(index)}
              aria-label={step.title}
              aria-pressed={activeStep === index}
              className={`flex flex-col items-center gap-2 rounded-xl border p-3 transition-all ${
                activeStep === index
                  ? "border-teal-300/40 bg-teal-400/15 text-teal-200"
                  : "border-white/10 bg-white/5 text-teal-100/50 hover:bg-white/10"
              }`}
            >

              <Icon className="h-6 w-6" />

              <span className="text-[9px] font-medium">

                {step.shortLabel}

              </span>

            </button>
          );
        })}

      </div>

      {/* ACTIVE WORKFLOW STEP */}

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
          >

            <div className="flex items-center gap-3">

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-400/15 text-teal-300">

                <ActiveIcon className="h-6 w-6" />

              </div>

              <div>

                <h4 className="text-sm font-semibold text-white">

                  {currentStep.title}

                </h4>

                <p className="mt-1 text-[11px] leading-relaxed text-teal-100/60">

                  {currentStep.description}

                </p>

              </div>

            </div>

            <div className="mt-4 flex items-center gap-2 rounded-lg border border-teal-300/10 bg-teal-400/5 px-3 py-2.5">

              <Check className="h-4 w-4 shrink-0 text-teal-300" />

              <span className="text-[11px] text-teal-200">

                {currentStep.detail}

              </span>

            </div>

          </motion.div>

        </AnimatePresence>

      </div>

      {/* NEXT STEP BUTTON */}

      <button
        type="button"
        onClick={() =>
          setActiveStep(
            (previous) =>
              (previous + 1) % steps.length
          )
        }
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-teal-300/20 bg-teal-400/10 px-4 py-3 text-xs font-semibold text-teal-200 transition-colors hover:bg-teal-400/20"
      >

        {activeStep === steps.length - 1
          ? "Restart workflow"
          : "Explore next step"}

        <ChevronRight className="h-4 w-4" />

      </button>

      <p className="mt-3 text-center text-[10px] text-teal-100/50">

        Interactive platform overview

      </p>

    </div>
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
