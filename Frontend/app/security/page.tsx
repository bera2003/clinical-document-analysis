
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import {
  ShieldCheck,
  Shield,
  Lock,
  KeyRound,
  Server,
  Database,
  Activity,
  Fingerprint,
  UserRound,
  FileText,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Eye,
  Mail,
  RefreshCw,
  Info,
} from "lucide-react";

/* ================= CLINIQ BRAND ICON ================= */

function BrandIcon({
  size = "medium",
  priority = false,
}: {
  size?: "small" | "medium" | "large";
  priority?: boolean;
}) {
  const sizes = {
    small: {
      container: "h-9 w-9 rounded-lg",
      image: "h-[84px] w-[84px]",
      dimension: 84,
    },
    medium: {
      container: "h-12 w-12 rounded-xl",
      image: "h-[112px] w-[112px]",
      dimension: 112,
    },
    large: {
      container: "h-20 w-20 rounded-2xl",
      image: "h-[186px] w-[186px]",
      dimension: 186,
    },
  };

  const currentSize = sizes[size];

  return (
    <div
      aria-hidden="true"
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-teal-100 bg-white shadow-lg shadow-teal-500/10 dark:border-slate-700 ${currentSize.container}`}
    >
      <Image
        src="/cliniq-logo.webp"
        alt=""
        width={currentSize.dimension}
        height={currentSize.dimension}
        priority={priority}
        className={`pointer-events-none absolute left-1/2 top-1/2 max-w-none -translate-x-[52%] -translate-y-[38%] object-contain ${currentSize.image}`}
      />
    </div>
  );
}

/* ================= SECURITY DATA ================= */

const securityFeatures = [
  {
    icon: Lock,
    title: "Account Authentication",
    category: "Account",
    description:
      "Access your CliniQ workspace using registered account credentials or the available Google sign-in option.",
    points: [
      "Account-based authentication",
      "Google sign-in support",
      "Authenticated workspace navigation",
    ],
    detail:
      "CliniQ includes account authentication workflows. Authentication and authorization controls require security verification before production use.",
  },
  {
    icon: KeyRound,
    title: "Password Recovery",
    category: "Account",
    description:
      "Recover access to your CliniQ account through a dedicated email-based password reset workflow.",
    points: [
      "Email-based recovery",
      "Time-limited reset tokens",
      "Password reset confirmation",
    ],
    detail:
      "Users can request a password reset link through their registered email address and create a new password using the recovery page.",
  },
  {
    icon: Fingerprint,
    title: "Workspace Access",
    category: "Account",
    description:
      "Account-based access helps separate authenticated clinical workspaces from public website pages.",
    points: [
      "Protected dashboard navigation",
      "Authenticated API requests",
      "User-specific workspace",
    ],
    detail:
      "Authentication tokens are used by the frontend when requesting protected clinical workspace information.",
  },
  {
    icon: Server,
    title: "Infrastructure Security",
    category: "Infrastructure",
    description:
      "Responsible deployment requires secure infrastructure, protected connections and careful configuration.",
    points: [
      "Secure deployment practices",
      "Environment configuration",
      "Infrastructure protection",
    ],
    detail:
      "Infrastructure security depends on hosting configuration, network protection and deployment practices. These controls require independent verification.",
  },
  {
    icon: Activity,
    title: "Monitoring & Reliability",
    category: "Infrastructure",
    description:
      "Operational monitoring and error handling are important considerations for reliable healthcare applications.",
    points: [
      "Processing activity visibility",
      "Application error handling",
      "Operational monitoring goals",
    ],
    detail:
      "The CliniQ dashboard provides document processing activity. Dedicated security threat monitoring requires additional implementation and verification.",
  },
  {
    icon: Database,
    title: "Data Protection",
    category: "Privacy",
    description:
      "Responsible clinical data handling requires confidentiality, appropriate storage and recovery planning.",
    points: [
      "Responsible data handling",
      "Data integrity considerations",
      "Backup and recovery planning",
    ],
    detail:
      "Encryption at rest, automated backups and disaster recovery procedures must be verified before handling sensitive production healthcare data.",
  },
  {
    icon: Eye,
    title: "Privacy by Design",
    category: "Privacy",
    description:
      "Privacy-conscious workflows encourage responsible collection and use of clinical information.",
    points: [
      "Data minimization principles",
      "Responsible information access",
      "Privacy awareness",
    ],
    detail:
      "CliniQ is an academic application. Users should prefer fictional or appropriately de-identified clinical documents.",
  },
  {
    icon: ShieldCheck,
    title: "Compliance Awareness",
    category: "Privacy",
    description:
      "Healthcare applications must consider applicable privacy regulations and information security requirements.",
    points: [
      "Healthcare privacy awareness",
      "Responsible AI principles",
      "Compliance considerations",
    ],
    detail:
      "CliniQ does not claim HIPAA certification or independently verified regulatory compliance. Production use requires an appropriate compliance assessment.",
  },
];

const categories = [
  "All",
  "Account",
  "Infrastructure",
  "Privacy",
];

/* ================= PROTECTION WORKFLOW DATA ================= */

const protectionSteps = [
  {
    icon: UserRound,
    title: "User Sign In",
    description:
      "Users enter their CliniQ account credentials or use the available Google sign-in option.",
  },
  {
    icon: Lock,
    title: "Authentication",
    description:
      "The authentication workflow is intended to verify account access and establish an authenticated session.",
  },
  {
    icon: ShieldCheck,
    title: "Workspace Access",
    description:
      "Authenticated users can navigate to their clinical dashboard and available workspace features.",
  },
  {
    icon: FileText,
    title: "Clinical Documents",
    description:
      "Users can access document analysis features through the existing authenticated application workflow.",
  },
];

/* ================= FAQ DATA ================= */

const faqs = [
  {
    question: "How is access to my CliniQ workspace controlled?",
    answer:
      "CliniQ includes account authentication and protected workspace navigation. Authenticated API requests use the existing access token workflow.",
  },
  {
    question: "What happens if I forget my password?",
    answer:
      "You can request a password reset link from the Forgot Password page. The recovery workflow allows you to create a new password using a valid reset token.",
  },
  {
    question: "Is CliniQ HIPAA compliant?",
    answer:
      "CliniQ does not currently claim independently verified HIPAA compliance. Healthcare production use requires a formal assessment of technical, administrative and physical safeguards.",
  },
  {
    question: "Is all stored clinical information encrypted?",
    answer:
      "Encryption during transmission and storage depends on the deployed infrastructure and database configuration. These protections have not been independently verified for sensitive patient information.",
  },
  {
    question: "Can I upload real patient information?",
    answer:
      "CliniQ is intended for academic research and demonstration. Use fictional or appropriately de-identified clinical documents rather than identifiable patient information.",
  },
  {
    question: "How can I report a security concern?",
    answer:
      "Use the Contact page to report a potential security issue. Avoid including passwords, authentication tokens or identifiable patient information in your message.",
  },
];

/* ================= MAIN SECURITY PAGE ================= */

export default function Security() {
  const reduceMotion = useReducedMotion();

  const [category, setCategory] = useState("All");

  const filteredFeatures = securityFeatures.filter(
    (feature) =>
      category === "All" || feature.category === category
  );

  return (
    <main className="min-h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">

      {/* ================= HERO ================= */}

      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 px-6 py-20 text-white lg:py-28">

        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <motion.div
          className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-teal-500/20 blur-[120px]"
          animate={
            reduceMotion
              ? undefined
              : { x: [0, 60, 0], y: [0, 40, 0] }
          }
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-cyan-500/15 blur-[120px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">

          <motion.div
            initial={{
              opacity: reduceMotion ? 1 : 0,
              y: reduceMotion ? 0 : 25,
            }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.6 }}
          >

            {/* CLINIQ BRANDING */}

            <Link
              href="/"
              aria-label="CliniQ homepage"
              className="group mb-8 flex w-fit items-center gap-4"
            >

              <div className="transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none">

                <BrandIcon size="large" priority />

              </div>

              <div>

                <p className="text-4xl font-extrabold leading-none tracking-tight text-white">
                  Clini<span className="text-teal-300">Q</span>
                </p>

                <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-teal-100/70">
                  Clinical NLP
                </p>

              </div>

            </Link>

            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-300/20 bg-teal-400/10 px-4 py-2 text-xs font-semibold tracking-wide text-teal-200">

              <ShieldCheck className="h-4 w-4" />

              SECURITY & PRIVACY

            </div>

            <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-6xl lg:text-7xl">

              Security comes first.

              <span className="mt-3 block bg-gradient-to-r from-teal-300 via-cyan-300 to-emerald-200 bg-clip-text text-transparent">

                Trust by design.

              </span>

            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-teal-100/70 sm:text-lg">

              CliniQ brings together intelligent clinical
              document analysis, account-based access and
              privacy-conscious workflows to explore responsible
              clinical information management.

            </p>

            <div className="mt-8 flex flex-wrap gap-4">

              <a
                href="#security-features"
                className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 px-6 py-4 text-sm font-semibold text-white shadow-xl shadow-teal-500/20 transition-all hover:-translate-y-1 motion-reduce:transform-none"
              >

                Explore Security

                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />

              </a>

              <Link
                href="/privacy"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-4 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >

                <Shield className="h-4 w-4" />

                Privacy Policy

              </Link>

            </div>

            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-xs text-teal-100/70">

              {[
                "Account Authentication",
                "Privacy Awareness",
                "Account Recovery",
              ].map((item) => (

                <div
                  key={item}
                  className="flex items-center gap-2"
                >

                  <CheckCircle2 className="h-4 w-4 text-teal-300" />

                  {item}

                </div>

              ))}

            </div>

          </motion.div>

          <SecurityIllustration />

        </div>
      </section>

      {/* ================= SECURITY PRINCIPLES ================= */}

      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">

        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-8 lg:grid-cols-4">

          {[
            {
              icon: Lock,
              title: "Confidentiality",
              text: "Privacy awareness",
            },
            {
              icon: ShieldCheck,
              title: "Integrity",
              text: "Responsible data handling",
            },
            {
              icon: Activity,
              title: "Availability",
              text: "Reliable workflow goals",
            },
            {
              icon: Fingerprint,
              title: "Authentication",
              text: "Account-based access",
            },
          ].map((item) => (

            <div
              key={item.title}
              className="flex items-center gap-3"
            >

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400">

                <item.icon className="h-5 w-5" />

              </div>

              <div>

                <h3 className="text-sm font-semibold">
                  {item.title}
                </h3>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {item.text}
                </p>

              </div>

            </div>

          ))}

        </div>
      </section>

      {/* ================= SECURITY CARDS ================= */}

      <section
        id="security-features"
        className="mx-auto max-w-7xl scroll-mt-24 px-6 py-20 lg:py-24"
      >

        <SectionHeading
          label="Security Architecture"
          title="CliniQ's approach to security"
          description="Explore existing account protection features and important infrastructure and privacy considerations."
        />

        {/* CATEGORY FILTERS */}

        <div className="mb-8 flex flex-wrap justify-center gap-2">

          {categories.map((item) => (

            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
              className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors ${
                category === item
                  ? "border-teal-600 bg-teal-600 text-white shadow-md shadow-teal-500/15"
                  : "border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:text-teal-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
              }`}
            >

              {item === "All"
                ? "All Security Features"
                : item}

            </button>

          ))}

        </div>

        <p
          role="status"
          className="mb-5 text-sm text-slate-500 dark:text-slate-400"
        >

          Showing {filteredFeatures.length} of{" "}
          {securityFeatures.length} security areas

        </p>

        <motion.div
          layout={!reduceMotion}
          className="relative grid items-start gap-6 md:grid-cols-2 lg:grid-cols-3"
        >

          <AnimatePresence>

            {filteredFeatures.map((feature) => (

              <SecurityCard
                key={feature.title}
                feature={feature}
              />

            ))}

          </AnimatePresence>

        </motion.div>

      </section>

      {/* ================= PROTECTION WORKFLOW ================= */}

      <section className="border-y border-slate-200 bg-white px-6 py-20 dark:border-slate-800 dark:bg-slate-900/50">

        <div className="mx-auto max-w-7xl">

          <SectionHeading
            label="Account Protection"
            title="How authenticated access works"
            description="Explore the stages of the CliniQ account and clinical workspace access workflow."
          />

          <ProtectionWorkflow />

        </div>
      </section>

      {/* ================= PRIVACY SECTION ================= */}

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:py-24">

        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-800 p-8 text-white sm:p-10">

          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-cyan-400/15 blur-[90px]" />

          {/* CLINIQ PRIVACY BRAND */}

          <div className="relative mb-7 flex items-center gap-3 border-b border-white/10 pb-6">

            <BrandIcon size="medium" />

            <div>

              <p className="text-xl font-extrabold tracking-tight">
                Clini<span className="text-teal-300">Q</span>
              </p>

              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-teal-100/60">
                Privacy & Data Protection
              </p>

            </div>

          </div>

          <div className="relative mb-8 flex items-center gap-4">

            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-teal-300/20 bg-teal-400/15">

              <ShieldCheck className="h-9 w-9 text-teal-200" />

            </div>

            <div>

              <h3 className="text-xl font-bold">
                Responsible Data Handling
              </h3>

              <p className="mt-1 text-xs text-teal-100/60">
                Privacy-conscious principles
              </p>

            </div>

          </div>

          <div className="relative space-y-3">

            {[
              {
                icon: Eye,
                title: "Confidentiality",
                text: "Limit unnecessary exposure of clinical information.",
              },
              {
                icon: Database,
                title: "Data Minimization",
                text: "Use only the information needed for analysis.",
              },
              {
                icon: UserRound,
                title: "Responsible Access",
                text: "Access information only with appropriate authorization.",
              },
              {
                icon: FileText,
                title: "De-identified Documents",
                text: "Prefer fictional or de-identified sample documents.",
              },
            ].map((item) => (

              <div
                key={item.title}
                className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/5 p-4"
              >

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-400/15 text-teal-300">

                  <item.icon className="h-5 w-5" />

                </div>

                <div>

                  <h4 className="text-sm font-semibold">
                    {item.title}
                  </h4>

                  <p className="mt-1 text-xs leading-relaxed text-teal-100/60">
                    {item.text}
                  </p>

                </div>

              </div>

            ))}

          </div>
        </div>

        <motion.div
          initial={{
            opacity: reduceMotion ? 1 : 0,
            y: reduceMotion ? 0 : 20,
          }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reduceMotion ? 0 : 0.5 }}
        >

          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-600 dark:bg-teal-950 dark:text-teal-400">

            <Eye className="h-4 w-4" />

            Privacy & Confidentiality

          </div>

          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">

            Clinical information deserves

            <span className="mt-2 block text-teal-600 dark:text-teal-400">

              responsible protection.

            </span>

          </h2>

          <p className="mt-5 text-base leading-relaxed text-slate-500 dark:text-slate-400">

            Healthcare documents may contain sensitive personal
            information. Responsible use of CliniQ requires
            appropriate authorization, careful data handling
            and verified security safeguards.

          </p>

          <div className="mt-6 space-y-4">

            {[
              "Use fictional or appropriately de-identified documents.",
              "Keep account credentials and access tokens private.",
              "Follow applicable healthcare privacy requirements.",
              "Review extracted information before relying on it.",
            ].map((item) => (

              <div
                key={item}
                className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300"
              >

                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-500" />

                {item}

              </div>

            ))}

          </div>

          <Link
            href="/privacy"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
          >

            Read Privacy Policy

            <ArrowUpRight className="h-4 w-4" />

          </Link>

        </motion.div>

      </section>

      {/* ================= SECURITY CHECKLIST ================= */}

      <section className="border-y border-slate-200 bg-white px-6 py-20 dark:border-slate-800 dark:bg-slate-900/50">

        <div className="mx-auto max-w-7xl">

          <SectionHeading
            label="Account Safety"
            title="Take control of your account security"
            description="Use this interactive checklist to review recommended account safety practices."
          />

          <SecurityChecklist />

        </div>
      </section>

      {/* ================= COMPLIANCE INFORMATION ================= */}

      <section className="mx-auto max-w-7xl px-6 py-20">

        <SectionHeading
          label="Healthcare Responsibility"
          title="Security, privacy and compliance awareness"
          description="Understand the principles behind responsible healthcare technology."
        />

        <div className="grid gap-6 md:grid-cols-3">

          {[
            {
              icon: ShieldCheck,
              title: "HIPAA Information",
              description:
                "Explore healthcare information privacy requirements and compliance considerations.",
              href: "/hipaa",
            },
            {
              icon: Lock,
              title: "Privacy Policy",
              description:
                "Learn more about privacy principles and information handling within CliniQ.",
              href: "/privacy",
            },
            {
              icon: FileText,
              title: "Terms of Service",
              description:
                "Review the conditions and responsibilities associated with using CliniQ.",
              href: "/terms",
            },
          ].map((item) => (

            <motion.div
              key={item.title}
              whileHover={
                reduceMotion ? undefined : { y: -5 }
              }
              className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-shadow hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
            >

              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400">

                <item.icon className="h-7 w-7" />

              </div>

              <h3 className="text-lg font-bold">
                {item.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                {item.description}
              </p>

              <Link
                href={item.href}
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-teal-600 hover:text-teal-700 dark:text-teal-400"
              >

                Learn More

                <ArrowRight className="h-4 w-4" />

              </Link>

            </motion.div>

          ))}

        </div>

        {/* COMPLIANCE DISCLAIMER */}

        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-900/60 dark:bg-amber-950/20">

          <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />

          <div>

            <h3 className="text-sm font-semibold text-amber-800 dark:text-amber-300">
              Important compliance information
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-amber-700 dark:text-amber-400">

              CliniQ is an academic research and demonstration
              application. It does not claim independently
              verified HIPAA compliance, security certification
              or production-grade healthcare data protection.

              Use fictional or appropriately de-identified
              clinical documents.

            </p>

          </div>

        </div>

      </section>

      {/* ================= FAQ ================= */}

      <section className="border-t border-slate-200 bg-white px-6 py-20 dark:border-slate-800 dark:bg-slate-900/50">

        <div className="mx-auto max-w-3xl">

          <SectionHeading
            label="Security FAQ"
            title="Your security questions, answered"
            description="Learn more about CliniQ account protection, privacy and responsible platform usage."
          />

          <SecurityFAQ />

        </div>
      </section>

      {/* ================= CTA ================= */}

      <section className="px-6 py-16 lg:py-20">

        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-700 px-6 py-16 text-center text-white sm:px-12">

          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-cyan-400/15 blur-[80px]" />

          <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-teal-400/15 blur-[80px]" />

          <div className="relative">

            {/* ANIMATED CLINIQ BRAND */}

            <div className="mb-8 flex flex-col items-center">

              <motion.div
                animate={
                  reduceMotion
                    ? undefined
                    : { y: [0, -5, 0] }
                }
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >

                <BrandIcon size="large" />

              </motion.div>

              <p className="mt-4 text-3xl font-extrabold tracking-tight">
                Clini<span className="text-teal-300">Q</span>
              </p>

              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-teal-100/70">
                Clinical NLP
              </p>

            </div>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">

              Building trust in Healthcare AI.

            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-teal-100/70 sm:text-base">

              Explore CliniQ's approach to responsible clinical
              intelligence, privacy and account protection.
              Have a security concern? Get in touch.

            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-4">

              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 text-sm font-bold text-teal-800 transition-colors hover:bg-teal-50"
              >

                <Mail className="h-4 w-4" />

                Contact Us

              </Link>

              <Link
                href="/features"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-7 py-4 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >

                Explore Features

                <ArrowRight className="h-4 w-4" />

              </Link>

            </div>

          </div>
        </div>
      </section>

      <PageFooter />

    </main>
  );
}

/* ================= SECTION HEADING ================= */

function SectionHeading({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={{
        opacity: reduceMotion ? 1 : 0,
        y: reduceMotion ? 0 : 15,
      }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: reduceMotion ? 0 : 0.5 }}
      className="mx-auto mb-12 max-w-3xl text-center"
    >

      <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-600 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-400">

        <ShieldCheck className="h-3.5 w-3.5" />

        {label}

      </div>

      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
        {title}
      </h2>

      <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-500 dark:text-slate-400 sm:text-base">
        {description}
      </p>

    </motion.div>
  );
}

/* ================= ANIMATED SECURITY ILLUSTRATION ================= */

function SecurityIllustration() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative mx-auto flex w-full max-w-[500px] flex-col items-center">

      <div
        aria-hidden="true"
        className="relative flex h-[310px] w-full items-center justify-center sm:h-[400px]"
      >

        <div className="absolute h-60 w-60 rounded-full bg-teal-500/15 blur-[80px]" />

        {/* OUTER ANIMATED RING */}

        <motion.div
          className="absolute h-[280px] w-[280px] rounded-full border border-dashed border-teal-300/25 sm:h-[360px] sm:w-[360px]"
          animate={
            reduceMotion ? undefined : { rotate: 360 }
          }
          transition={{
            duration: 40,
            repeat: Infinity,
            ease: "linear",
          }}
        >

          <span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 rounded-full bg-teal-300 shadow-[0_0_15px_#5eead4]" />

          <span className="absolute bottom-0 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-cyan-300" />

        </motion.div>

        {/* INNER ANIMATED RING */}

        <motion.div
          className="absolute h-56 w-56 rounded-full border border-teal-300/20 sm:h-72 sm:w-72"
          animate={
            reduceMotion ? undefined : { rotate: -360 }
          }
          transition={{
            duration: 30,
            repeat: Infinity,
            ease: "linear",
          }}
        >

          <span className="absolute left-0 top-1/2 h-2.5 w-2.5 rounded-full bg-teal-400" />

          <span className="absolute right-0 top-1/2 h-2.5 w-2.5 rounded-full bg-cyan-400" />

        </motion.div>

        <div className="absolute h-44 w-44 rounded-full border border-teal-300/10 sm:h-60 sm:w-60" />

        {/* CENTRAL CLINIQ SECURITY LOGO */}

        <motion.div
          animate={
            reduceMotion ? undefined : { y: [0, -9, 0] }
          }
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="relative z-10 flex h-36 w-36 flex-col items-center justify-center rounded-[32px] border border-teal-300/30 bg-gradient-to-br from-teal-500/20 to-cyan-500/10 shadow-2xl shadow-teal-500/10 backdrop-blur-xl sm:h-44 sm:w-44"
        >

          <BrandIcon size="large" />

          <span className="mt-2 text-xl font-extrabold tracking-tight">
            Clini<span className="text-teal-300">Q</span>
          </span>

          <span className="mt-1 text-[9px] font-medium uppercase tracking-wider text-teal-100/60">
            Account Protection
          </span>

          <div className="absolute -bottom-3 -right-3 flex h-11 w-11 items-center justify-center rounded-xl border border-teal-300/30 bg-teal-600 shadow-xl sm:h-12 sm:w-12">

            <ShieldCheck className="h-6 w-6 text-white" />

          </div>

        </motion.div>

        {/* FLOATING SECURITY ICONS */}

        {[
          {
            icon: Fingerprint,
            position: "left-2 top-8 sm:left-4 sm:top-14",
            label: "Authentication",
          },
          {
            icon: Database,
            position: "right-2 top-8 sm:right-4 sm:top-14",
            label: "Data",
          },
          {
            icon: KeyRound,
            position: "bottom-8 left-2 sm:bottom-14 sm:left-4",
            label: "Recovery",
          },
          {
            icon: FileText,
            position: "bottom-8 right-2 sm:bottom-14 sm:right-4",
            label: "Documents",
          },
        ].map((item, index) => (

          <motion.div
            key={item.label}
            animate={
              reduceMotion ? undefined : { y: [0, -5, 0] }
            }
            transition={{
              duration: 3 + index * 0.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className={`absolute ${item.position} flex h-12 w-12 items-center justify-center rounded-xl border border-teal-300/20 bg-slate-900/80 text-teal-300 shadow-lg backdrop-blur-xl sm:h-14 sm:w-14`}
          >

            <item.icon className="h-6 w-6" />

          </motion.div>

        ))}

      </div>

      {/* SECURITY PRINCIPLES */}

      <div className="relative grid w-full max-w-sm grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">

        {[
          { icon: Lock, label: "Account" },
          { icon: ShieldCheck, label: "Access" },
          { icon: Eye, label: "Privacy" },
        ].map((item) => (

          <div
            key={item.label}
            className="flex flex-col items-center gap-2"
          >

            <item.icon className="h-5 w-5 text-teal-300" />

            <span className="text-xs text-teal-100/70">
              {item.label}
            </span>

          </div>

        ))}

      </div>

      <p className="mt-4 text-center text-[11px] text-teal-100/50">
        CliniQ conceptual security illustration
      </p>

    </div>
  );
}

/* ================= INTERACTIVE SECURITY CARD ================= */

function SecurityCard({
  feature,
}: {
  feature: (typeof securityFeatures)[number];
}) {
  const reduceMotion = useReducedMotion();

  const [expanded, setExpanded] = useState(false);

  const Icon = feature.icon;

  return (
    <motion.article
      layout={!reduceMotion}
      initial={{
        opacity: reduceMotion ? 1 : 0,
        y: reduceMotion ? 0 : 15,
      }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.25 }}
      className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-shadow hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
    >

      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-teal-500 to-cyan-500 opacity-0 transition-opacity group-hover:opacity-100" />

      <div className="mb-5 flex items-center justify-between gap-3">

        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-teal-100 bg-teal-50 text-teal-600 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-400">

          <Icon className="h-7 w-7" />

        </div>

        <span className="rounded-full bg-slate-100 px-3 py-1.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">

          {feature.category}

        </span>

      </div>

      <h3 className="text-xl font-bold tracking-tight">

        {feature.title}

      </h3>

      <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">

        {feature.description}

      </p>

      <div className="mt-5 space-y-3">

        {feature.points.map((point) => (

          <div
            key={point}
            className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300"
          >

            <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-500" />

            {point}

          </div>

        ))}

      </div>

      <button
        type="button"
        aria-expanded={expanded}
        onClick={() =>
          setExpanded((previous) => !previous)
        }
        className="mt-6 flex w-full items-center justify-between border-t border-slate-100 pt-4 text-sm font-semibold text-teal-600 dark:border-slate-800 dark:text-teal-400"
      >

        {expanded ? "Show Less" : "Learn More"}

        <ChevronDown
          className={`h-4 w-4 transition-transform ${
            expanded ? "rotate-180" : ""
          }`}
        />

      </button>

      <AnimatePresence initial={false}>

        {expanded && (

          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.25,
            }}
            className="overflow-hidden"
          >

            <p className="mt-4 rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-600 dark:bg-slate-950 dark:text-slate-400">
              {feature.detail}
            </p>

          </motion.div>

        )}

      </AnimatePresence>

    </motion.article>
  );
}

/* ================= PROTECTION WORKFLOW ================= */

function ProtectionWorkflow() {
  const reduceMotion = useReducedMotion();

  const [activeStep, setActiveStep] = useState(0);

  const current = protectionSteps[activeStep];

  const ActiveIcon = current.icon;

  return (
    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950 sm:p-8">

      {/* WORKFLOW HEADER */}

      <div className="mb-7 flex items-center gap-3">

        <BrandIcon size="medium" />

        <div>

          <h3 className="text-base font-bold">

            Clini
            <span className="text-teal-600 dark:text-teal-400">
              Q
            </span>
            {" "}Access Workflow

          </h3>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Interactive account protection demonstration
          </p>

        </div>

      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

        {protectionSteps.map((step, index) => {
          const Icon = step.icon;

          return (
            <button
              key={step.title}
              type="button"
              onClick={() => setActiveStep(index)}
              aria-pressed={activeStep === index}
              className={`relative rounded-2xl border p-5 text-left transition-all ${
                activeStep === index
                  ? "border-teal-400 bg-teal-50 shadow-md dark:border-teal-700 dark:bg-teal-950/50"
                  : "border-slate-200 bg-white hover:border-teal-300 dark:border-slate-800 dark:bg-slate-900"
              }`}
            >

              <span className="absolute right-3 top-3 text-xs font-bold text-slate-400">

                0{index + 1}

              </span>

              <div
                className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${
                  activeStep === index
                    ? "bg-teal-600 text-white"
                    : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                }`}
              >

                <Icon className="h-6 w-6" />

              </div>

              <h3 className="text-sm font-bold">
                {step.title}
              </h3>

            </button>
          );
        })}

      </div>

      <div className="my-6 grid grid-cols-4 gap-2">

        {protectionSteps.map((step, index) => (

          <div
            key={step.title}
            className={`h-1.5 rounded-full transition-colors ${
              index <= activeStep
                ? "bg-teal-500"
                : "bg-slate-200 dark:bg-slate-800"
            }`}
          />

        ))}

      </div>

      <AnimatePresence mode="wait">

        <motion.div
          key={activeStep}
          initial={{
            opacity: reduceMotion ? 1 : 0,
            x: reduceMotion ? 0 : 10,
          }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
          className="flex flex-wrap items-center gap-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-7"
        >

          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400">

            <ActiveIcon className="h-8 w-8" />

          </div>

          <div className="min-w-[160px] flex-1">

            <p className="mb-1 text-xs font-semibold text-teal-600 dark:text-teal-400">

              STEP {activeStep + 1} OF {protectionSteps.length}

            </p>

            <h3 className="text-xl font-bold">
              {current.title}
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              {current.description}
            </p>

          </div>

          <button
            type="button"
            onClick={() =>
              setActiveStep(
                (previous) =>
                  (previous + 1) % protectionSteps.length
              )
            }
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-teal-700"
          >

            {activeStep === protectionSteps.length - 1
              ? "Restart Workflow"
              : "Next Step"}

            <ArrowRight className="h-4 w-4" />

          </button>

        </motion.div>

      </AnimatePresence>

      <p className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">

        Illustrative account workflow — no authentication
        requests are made by this demonstration.

      </p>

    </div>
  );
}

/* ================= SECURITY CHECKLIST DATA ================= */

const checklistItems = [
  {
    title: "Use a strong, unique password",
    description:
      "Avoid reusing passwords from other websites.",
  },
  {
    title: "Keep your recovery email accessible",
    description:
      "Maintain access to your registered email account.",
  },
  {
    title: "Protect your account credentials",
    description:
      "Never share passwords or authentication tokens.",
  },
  {
    title: "Use de-identified clinical documents",
    description:
      "Avoid unnecessary exposure of patient information.",
  },
  {
    title: "Review privacy and usage policies",
    description:
      "Understand your responsibilities when using CliniQ.",
  },
];

/* ================= INTERACTIVE SECURITY CHECKLIST ================= */

function SecurityChecklist() {

  const [checked, setChecked] = useState<number[]>([]);

  const progress = Math.round(
    (checked.length / checklistItems.length) * 100
  );

  const toggleItem = (index: number) => {
    setChecked((previous) =>
      previous.includes(index)
        ? previous.filter((item) => item !== index)
        : [...previous, index]
    );
  };

  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1fr_300px]">

      <div className="space-y-3">

        {checklistItems.map((item, index) => (

          <label
            key={item.title}
            className={`flex cursor-pointer items-center gap-4 rounded-2xl border p-5 transition-colors ${
              checked.includes(index)
                ? "border-teal-300 bg-teal-50 dark:border-teal-800 dark:bg-teal-950/40"
                : "border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950"
            }`}
          >

            <input
              type="checkbox"
              checked={checked.includes(index)}
              onChange={() => toggleItem(index)}
              className="h-5 w-5 shrink-0 cursor-pointer accent-teal-600"
            />

            <div>

              <span className="block text-sm font-semibold">
                {item.title}
              </span>

              <span className="mt-1 block text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {item.description}
              </span>

            </div>

          </label>

        ))}

      </div>

      {/* CHECKLIST PROGRESS CARD */}

      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center dark:border-slate-800 dark:bg-slate-950">

        <div className="relative flex h-36 w-36 items-center justify-center">

          <svg
            viewBox="0 0 120 120"
            className="absolute inset-0 h-full w-full -rotate-90"
            aria-hidden="true"
          >

            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke="currentColor"
              strokeWidth="9"
              className="text-slate-200 dark:text-slate-800"
            />

            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke="#14b8a6"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 50}
              strokeDashoffset={
                2 * Math.PI * 50 * (1 - progress / 100)
              }
              className="transition-all duration-500 motion-reduce:transition-none"
            />

          </svg>

          <div className="flex flex-col items-center">

            <p className="text-3xl font-bold text-teal-600 dark:text-teal-400">

              {progress}%

            </p>

            <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">

              Checklist complete

            </p>

          </div>

        </div>

        <h3 className="mt-5 text-lg font-bold">

          {progress === 100
            ? "Checklist Completed!"
            : "Your Safety Checklist"}

        </h3>

        <p
          role="status"
          className="mt-2 text-sm text-slate-500 dark:text-slate-400"
        >

          {checked.length} of {checklistItems.length} practices reviewed

        </p>

        <button
          type="button"
          disabled={checked.length === 0}
          onClick={() => setChecked([])}
          className="mt-5 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 transition-colors hover:border-teal-300 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
        >

          <RefreshCw className="h-3.5 w-3.5" />

          Reset Checklist

        </button>

        <p className="mt-4 text-[10px] leading-relaxed text-slate-400">

          Educational checklist only. This is not a security
          audit or account security score.

        </p>

      </div>
    </div>
  );
}

/* ================= FAQ ACCORDION ================= */

function SecurityFAQ() {
  const reduceMotion = useReducedMotion();

  const [openIndex, setOpenIndex] =
    useState<number | null>(0);

  return (
    <div className="space-y-3">

      {faqs.map((faq, index) => (

        <div
          key={faq.question}
          className={`overflow-hidden rounded-2xl border transition-colors ${
            openIndex === index
              ? "border-teal-300 bg-teal-50/30 dark:border-teal-800 dark:bg-teal-950/20"
              : "border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950"
          }`}
        >

          <button
            type="button"
            aria-expanded={openIndex === index}
            aria-controls={`security-faq-${index}`}
            onClick={() =>
              setOpenIndex((previous) =>
                previous === index ? null : index
              )
            }
            className="flex w-full items-center justify-between gap-4 p-5 text-left text-sm font-semibold sm:text-base"
          >

            {faq.question}

            <ChevronDown
              className={`h-5 w-5 shrink-0 text-teal-500 transition-transform ${
                openIndex === index ? "rotate-180" : ""
              }`}
            />

          </button>

          <div id={`security-faq-${index}`}>

            <AnimatePresence initial={false}>

              {openIndex === index && (

                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.25,
                  }}
                  className="overflow-hidden"
                >

                  <p className="px-5 pb-5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">

                    {faq.answer}

                  </p>

                </motion.div>

              )}

            </AnimatePresence>

          </div>

        </div>

      ))}

    </div>
  );
}

/* ================= PAGE FOOTER ================= */

function PageFooter() {

  const footerGroups = [
    {
      title: "Product",
      links: [
        { label: "Features", href: "/features" },
        { label: "Security", href: "/security" },
        { label: "Documentation", href: "/docs" },
        { label: "Integrations", href: "/integrations" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About Us", href: "/about" },
        { label: "Contact", href: "/contact" },
        { label: "Blog", href: "/blog" },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Terms of Service", href: "/terms" },
        { label: "HIPAA Information", href: "/hipaa" },
      ],
    },
  ];

  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">

      <div className="mx-auto max-w-7xl px-6 py-12">

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">

          {/* CLINIQ FOOTER BRAND */}

          <div className="lg:col-span-2">

            <Link
              href="/"
              aria-label="CliniQ homepage"
              className="group flex w-fit items-center gap-3"
            >

              <div className="transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none">

                <BrandIcon size="medium" />

              </div>

              <div>

                <h3 className="text-xl font-extrabold leading-none tracking-tight text-slate-900 dark:text-white">

                  Clini
                  <span className="text-teal-600 dark:text-teal-400">
                    Q
                  </span>

                </h3>

                <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">

                  Clinical NLP

                </p>

              </div>

            </Link>

            <p className="mt-5 max-w-xs text-sm leading-relaxed text-slate-500 dark:text-slate-400">

              Transforming clinical documentation into
              structured information through natural
              language processing and intelligent analytics.

            </p>

          </div>

          {/* FOOTER NAVIGATION */}

          {footerGroups.map((group) => (

            <div key={group.title}>

              <h4 className="mb-4 text-sm font-bold">

                {group.title}

              </h4>

              <div className="space-y-3">

                {group.links.map((link) => (

                  <Link
                    key={link.href}
                    href={link.href}
                    className="block text-sm text-slate-500 transition-colors hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400"
                  >

                    {link.label}

                  </Link>

                ))}

              </div>
            </div>

          ))}

        </div>

        {/* FOOTER BOTTOM */}

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">

          <p>

            © {new Date().getFullYear()} CliniQ.
            All rights reserved.

          </p>

          <div className="flex items-center gap-2">

            <Activity className="h-4 w-4 text-teal-500" />

            Healthcare Intelligence Platform

          </div>

        </div>

      </div>
    </footer>
  );
}
