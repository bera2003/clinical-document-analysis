
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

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
  Fingerprint,
  Database,
  Server,
  Activity,
  FileText,
  Eye,
  Users,
  Building2,
  CheckCircle2,
  ChevronDown,
  ArrowRight,
  ArrowUpRight,
  AlertCircle,
  Info,
  RefreshCw,
  Mail,
  Scale,
  ChevronRight,
  Check,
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

/* ================= SAFEGUARD DATA ================= */

const safeguards = [
  {
    title: "Data Encryption",
    icon: Lock,
    category: "Technical Safeguards",
    description:
      "Protecting sensitive information through appropriate encryption mechanisms.",
    points: [
      "Encryption of data in transit",
      "Encryption of stored information",
      "Secure management of encryption keys",
    ],
    detail:
      "Encryption configurations must be evaluated across the application, database, hosting environment and communication channels before processing sensitive healthcare information.",
    color:
      "bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400",
  },
  {
    title: "Access Control",
    icon: Fingerprint,
    category: "Technical Safeguards",
    description:
      "Managing access to clinical information through authentication and appropriate permissions.",
    points: [
      "Authenticated account access",
      "User identity management",
      "Appropriate access permissions",
    ],
    detail:
      "CliniQ includes account authentication. Role-based permissions and additional access restrictions should be independently evaluated before regulated use.",
    color:
      "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400",
  },
  {
    title: "Audit Readiness",
    icon: Activity,
    category: "Administrative Safeguards",
    description:
      "Supporting accountability through appropriate activity records and monitoring.",
    points: [
      "System activity records",
      "Access monitoring considerations",
      "Incident investigation procedures",
    ],
    detail:
      "Application activity logs are not necessarily equivalent to comprehensive regulatory audit trails. Logging coverage, retention and monitoring should be assessed.",
    color:
      "bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-400",
  },
  {
    title: "Secure Infrastructure",
    icon: Server,
    category: "Infrastructure",
    description:
      "Evaluating the environments responsible for hosting and processing clinical information.",
    points: [
      "Secure hosting configurations",
      "Database protection",
      "Backup and recovery planning",
    ],
    detail:
      "Infrastructure security depends on deployment configurations, hosting providers, database settings and operational practices. These controls require independent verification.",
    color:
      "bg-cyan-50 text-cyan-600 dark:bg-cyan-950 dark:text-cyan-400",
  },
  {
    title: "Data Minimization",
    icon: Database,
    category: "Privacy",
    description:
      "Encouraging the collection and processing of only necessary information.",
    points: [
      "Purpose-specific data collection",
      "Appropriate de-identification",
      "Data retention considerations",
    ],
    detail:
      "Users should avoid submitting unnecessary personal information. Fictional or appropriately de-identified documents are recommended for academic demonstrations.",
    color:
      "bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400",
  },
  {
    title: "Ongoing Safeguards",
    icon: RefreshCw,
    category: "Administrative Safeguards",
    description:
      "Recognizing the importance of continuous security evaluation and improvement.",
    points: [
      "Periodic security assessments",
      "Software and dependency updates",
      "Incident response planning",
    ],
    detail:
      "Healthcare information protection requires ongoing risk management, documented procedures and regular evaluation of technical and organizational safeguards.",
    color:
      "bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400",
  },
];

const categories = [
  "All Safeguards",
  "Technical Safeguards",
  "Administrative Safeguards",
  "Infrastructure",
  "Privacy",
];

/* ================= CHECKLIST DATA ================= */

const checklist = [
  {
    title: "Evaluate regulatory applicability",
    description:
      "Determine whether HIPAA applies to your organization and intended use.",
  },
  {
    title: "Complete a security risk assessment",
    description:
      "Identify risks associated with storing and processing healthcare information.",
  },
  {
    title: "Verify encryption and access controls",
    description:
      "Review application, database and infrastructure security configurations.",
  },
  {
    title: "Review audit and monitoring capabilities",
    description:
      "Evaluate activity logging, access records and incident response procedures.",
  },
  {
    title: "Establish appropriate agreements",
    description:
      "Determine whether business associate agreements or other contracts are required.",
  },
  {
    title: "Define data handling procedures",
    description:
      "Establish appropriate retention, deletion and de-identification practices.",
  },
  {
    title: "Obtain professional compliance review",
    description:
      "Seek qualified legal and security guidance before regulated deployment.",
  },
];

/* ================= FAQ DATA ================= */

const faqs = [
  {
    question: "What is HIPAA?",
    answer:
      "The Health Insurance Portability and Accountability Act is a United States federal law. Its associated rules establish requirements for protecting certain health information handled by covered entities and their business associates.",
  },
  {
    question: "Is CliniQ HIPAA compliant?",
    answer:
      "CliniQ (Clinical NLP) has not been independently verified as HIPAA compliant. This page provides educational information about healthcare privacy and security considerations rather than a compliance certification.",
  },
  {
    question: "Can I upload real patient documents?",
    answer:
      "Use fictional or appropriately de-identified documents unless the necessary security, privacy, contractual and regulatory safeguards have been verified for your intended use.",
  },
  {
    question: "What is a Business Associate Agreement?",
    answer:
      "A Business Associate Agreement, commonly called a BAA, establishes required protections and responsibilities when a business associate handles protected health information on behalf of a covered entity. No BAA availability is represented by this page.",
  },
  {
    question: "Does completing the checklist establish compliance?",
    answer:
      "No. The checklist is an educational planning tool. Completing it does not verify safeguards, establish regulatory compliance or replace a professional assessment.",
  },
  {
    question: "Does HIPAA apply to every healthcare application?",
    answer:
      "No. Applicability depends on the organization, its activities and the information involved. Other privacy and data protection laws may also apply depending on the jurisdiction.",
  },
  {
    question: "Where can I learn more about platform security?",
    answer:
      "Visit the CliniQ Security and Privacy Policy pages for additional information. Official HIPAA guidance is also available from the United States Department of Health and Human Services.",
  },
];

/* ================= MAIN HIPAA PAGE ================= */

export default function HIPAA() {
  const reduceMotion = useReducedMotion();

  const [category, setCategory] =
    useState("All Safeguards");

  const [expanded, setExpanded] =
    useState<string | null>(null);

  const [openFaq, setOpenFaq] =
    useState<number | null>(0);

  const filteredSafeguards = safeguards.filter(
    (item) =>
      category === "All Safeguards" ||
      item.category === category
  );

  return (
    <main className="min-h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">

      {/* ================= HERO SECTION ================= */}

      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 px-6 py-20 text-white lg:py-28">

        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <motion.div
          animate={
            reduceMotion
              ? undefined
              : {
                  x: [0, 40, 0],
                  y: [0, 25, 0],
                }
          }
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="pointer-events-none absolute -left-24 top-0 h-96 w-96 rounded-full bg-teal-500/20 blur-[120px]"
        />

        <div className="pointer-events-none absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-cyan-500/15 blur-[120px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">

          <motion.div
            initial={{
              opacity: 0,
              y: reduceMotion ? 0 : 20,
            }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.6,
            }}
          >

            {/* BREADCRUMB */}

            <div className="mb-7 flex flex-wrap items-center gap-2 text-xs text-teal-100/60">

              <Link
                href="/"
                className="transition-colors hover:text-white"
              >
                Home
              </Link>

              <ChevronRight className="h-3.5 w-3.5" />

              <span>Trust Center</span>

              <ChevronRight className="h-3.5 w-3.5" />

              <span className="text-teal-300">
                HIPAA
              </span>

            </div>

            {/* CLINIQ BRAND */}

            <Link
              href="/"
              aria-label="CliniQ homepage"
              className="mb-8 inline-flex items-center gap-4"
            >

              <BrandIcon size="large" priority />

              <div>

                <p className="text-3xl font-bold tracking-tight">
                  Clini<span className="text-teal-300">Q</span>
                </p>

                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-teal-100/70">
                  Clinical NLP
                </p>

              </div>

            </Link>

            <div className="mb-6 flex w-fit items-center gap-2 rounded-full border border-teal-300/20 bg-teal-400/10 px-4 py-2 text-xs font-semibold tracking-wide text-teal-200">

              <ShieldCheck className="h-4 w-4" />

              CLINIQ HEALTHCARE TRUST CENTER

            </div>

            <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-6xl lg:text-7xl">

              Healthcare privacy.

              <span className="mt-3 block bg-gradient-to-r from-teal-300 via-cyan-300 to-emerald-200 bg-clip-text text-transparent">
                Responsible innovation.
              </span>

            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-teal-100/70 sm:text-lg">
              Explore HIPAA considerations, healthcare information
              protection and the safeguards that support responsible
              clinical technology development with CliniQ.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">

              <a
                href="#safeguards"
                className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 px-6 py-4 text-sm font-semibold shadow-xl shadow-teal-500/20 transition-all hover:brightness-110"
              >
                Explore Safeguards

                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />

              </a>

              <Link
                href="/security"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-4 text-sm font-semibold transition-colors hover:bg-white/10"
              >

                <Shield className="h-4 w-4" />

                Security Information

              </Link>

            </div>

            <div className="mt-8 flex items-start gap-3 rounded-xl border border-amber-300/20 bg-amber-400/5 p-4">

              <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />

              <p className="text-xs leading-relaxed text-amber-100/80">
                CliniQ has not been independently verified as
                HIPAA compliant. This page provides educational
                and compliance-readiness information.
              </p>

            </div>

          </motion.div>

          <TrustIllustration />

        </div>

      </section>

      {/* ================= TRUST PRINCIPLES ================= */}

      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">

        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-6 py-8 sm:grid-cols-2 lg:grid-cols-4">

          {[
            {
              icon: Lock,
              title: "Confidentiality",
              desc: "Information protection",
            },
            {
              icon: ShieldCheck,
              title: "Integrity",
              desc: "Responsible data handling",
            },
            {
              icon: Server,
              title: "Availability",
              desc: "Reliable infrastructure goals",
            },
            {
              icon: Eye,
              title: "Accountability",
              desc: "Transparent practices",
            },
          ].map((item) => (

            <div
              key={item.title}
              className="flex items-center gap-3"
            >

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400">

                <item.icon className="h-6 w-6" />

              </div>

              <div>

                <h3 className="text-sm font-bold">
                  {item.title}
                </h3>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {item.desc}
                </p>

              </div>

            </div>

          ))}

        </div>

      </section>

      {/* ================= UNDERSTANDING HIPAA ================= */}

      <section className="mx-auto max-w-7xl px-6 py-20 lg:py-24">

        <div className="grid items-center gap-12 lg:grid-cols-2">

          <div>

            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-400">
              Regulatory Awareness
            </p>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Understanding HIPAA and healthcare privacy
            </h2>

            <p className="mt-5 leading-relaxed text-slate-500 dark:text-slate-400">
              The Health Insurance Portability and Accountability Act
              (HIPAA) is a United States federal law. Its associated
              rules establish requirements for protecting certain
              sensitive health information.
            </p>

            <p className="mt-4 leading-relaxed text-slate-500 dark:text-slate-400">
              Organizations must evaluate their technical,
              administrative and physical safeguards according to
              their activities and applicable regulatory obligations.
            </p>

            <a
              href="https://www.hhs.gov/hipaa/index.html"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
            >

              Official HIPAA Resources

              <ArrowUpRight className="h-4 w-4" />

            </a>

          </div>

          <div className="space-y-4">

            {[
              {
                icon: Eye,
                title: "Privacy Rule",
                desc: "Addresses the use and disclosure of protected health information.",
              },
              {
                icon: ShieldCheck,
                title: "Security Rule",
                desc: "Establishes safeguards for electronic protected health information.",
              },
              {
                icon: AlertCircle,
                title: "Breach Notification Rule",
                desc: "Establishes notification requirements for certain breaches of unsecured protected health information.",
              },
            ].map((item) => (

              <motion.div
                key={item.title}
                whileHover={
                  reduceMotion ? undefined : { x: 5 }
                }
                className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400">

                  <item.icon className="h-6 w-6" />

                </div>

                <div>

                  <h3 className="font-bold">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                    {item.desc}
                  </p>

                </div>

              </motion.div>

            ))}

          </div>

        </div>

      </section>

      {/* ================= SECURITY SAFEGUARDS ================= */}

      <section
        id="safeguards"
        className="scroll-mt-24 border-y border-slate-200 bg-white px-6 py-20 dark:border-slate-800 dark:bg-slate-900/50"
      >

        <div className="mx-auto max-w-7xl">

          <SectionHeading
            label="Healthcare Safeguards"
            title="Six pillars of responsible data protection"
            description="Explore important security and privacy considerations for healthcare technology. These are assessment areas, not verified compliance claims."
          />

          <div className="mb-8 flex flex-wrap justify-center gap-2">

            {categories.map((item) => (

              <button
                key={item}
                type="button"
                aria-pressed={category === item}
                onClick={() => {
                  setCategory(item);
                  setExpanded(null);
                }}
                className={`rounded-xl px-4 py-3 text-xs font-semibold transition-colors sm:text-sm ${
                  category === item
                    ? "bg-teal-600 text-white shadow-md"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-teal-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >

                {item}

              </button>

            ))}

          </div>

          <p
            aria-live="polite"
            className="mb-6 text-sm text-slate-500 dark:text-slate-400"
          >
            Showing {filteredSafeguards.length} of {safeguards.length} safeguards
          </p>

          <div className="grid items-start gap-6 md:grid-cols-2 lg:grid-cols-3">

            <AnimatePresence>

              {filteredSafeguards.map((item) => (

                <motion.article
                  key={item.title}
                  layout={!reduceMotion}
                  initial={{
                    opacity: 0,
                    y: reduceMotion ? 0 : 15,
                  }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.25,
                  }}
                  className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-shadow hover:shadow-lg dark:border-slate-800 dark:bg-slate-950"
                >

                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-teal-500 to-cyan-500 opacity-0 transition-opacity group-hover:opacity-100" />

                  <div
                    className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl ${item.color}`}
                  >

                    <item.icon className="h-7 w-7" />

                  </div>

                  <span className="rounded-full bg-slate-100 px-3 py-1.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {item.category}
                  </span>

                  <h3 className="mt-4 text-xl font-bold">
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                    {item.description}
                  </p>

                  <div className="mt-5 space-y-3">

                    {item.points.map((point) => (

                      <div
                        key={point}
                        className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300"
                      >

                        <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />

                        {point}

                      </div>

                    ))}

                  </div>

                  <button
                    type="button"
                    aria-expanded={expanded === item.title}
                    onClick={() =>
                      setExpanded(
                        expanded === item.title
                          ? null
                          : item.title
                      )
                    }
                    className="mt-6 flex w-full items-center justify-between border-t border-slate-200 pt-5 text-sm font-semibold text-teal-600 dark:border-slate-800 dark:text-teal-400"
                  >

                    {expanded === item.title
                      ? "Show Less"
                      : "Learn More"}

                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        expanded === item.title
                          ? "rotate-180"
                          : ""
                      }`}
                    />

                  </button>

                  <AnimatePresence initial={false}>

                    {expanded === item.title && (

                      <motion.div
                        initial={{
                          height: 0,
                          opacity: 0,
                        }}
                        animate={{
                          height: "auto",
                          opacity: 1,
                        }}
                        exit={{
                          height: 0,
                          opacity: 0,
                        }}
                        transition={{
                          duration: reduceMotion ? 0 : 0.25,
                        }}
                        className="overflow-hidden"
                      >

                        <div className="mt-4 rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                          {item.detail}
                        </div>

                      </motion.div>

                    )}

                  </AnimatePresence>

                </motion.article>

              ))}

            </AnimatePresence>

          </div>

        </div>

      </section>

      {/* ================= SHARED RESPONSIBILITY ================= */}

      <section className="mx-auto max-w-7xl px-6 py-20 lg:py-24">

        <SectionHeading
          label="Shared Responsibility"
          title="Healthcare privacy is a collaborative effort"
          description="Responsible deployment requires both application-level safeguards and appropriate organizational practices."
        />

        <div className="grid gap-6 lg:grid-cols-2">

          {/* APPLICATION RESPONSIBILITIES */}

          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-800 p-8 text-white sm:p-10">

            <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-teal-400/15 blur-[70px]" />

            <div className="relative">

              <div className="mb-7 flex items-center gap-4">

                <BrandIcon size="large" />

                <div>

                  <p className="text-2xl font-bold tracking-tight">
                    Clini<span className="text-teal-300">Q</span>
                  </p>

                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-teal-100/70">
                    Clinical NLP
                  </p>

                </div>

              </div>

              <p className="text-xs font-semibold uppercase tracking-widest text-teal-300">
                Application Level
              </p>

              <h3 className="mt-3 text-2xl font-bold">
                CliniQ Responsibilities
              </h3>

              <p className="mt-4 text-sm leading-relaxed text-teal-100/70">
                Application developers should consider security,
                transparency and responsible data processing
                throughout the development lifecycle.
              </p>

              <div className="mt-7 space-y-4">

                {[
                  "Maintain account authentication mechanisms",
                  "Evaluate application security controls",
                  "Document data processing behavior",
                  "Review software dependencies and risks",
                  "Communicate platform limitations",
                ].map((item) => (

                  <div
                    key={item}
                    className="flex items-start gap-3 text-sm text-teal-100/80"
                  >

                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-300" />

                    {item}

                  </div>

                ))}

              </div>

            </div>

          </div>

          {/* ORGANIZATIONAL RESPONSIBILITIES */}

          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-10">

            <div className="mb-7 flex h-20 w-20 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400">

              <Building2 className="h-10 w-10" />

            </div>

            <p className="text-xs font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-400">
              Organizational Level
            </p>

            <h3 className="mt-3 text-2xl font-bold">
              User & Organization Responsibilities
            </h3>

            <p className="mt-4 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Organizations and users must evaluate their own
              workflows, regulatory obligations and information
              handling practices.
            </p>

            <div className="mt-7 space-y-4">

              {[
                "Determine applicable privacy regulations",
                "Protect account credentials and access",
                "Verify safeguards before sensitive data use",
                "Establish appropriate policies and agreements",
                "Maintain professional oversight of AI results",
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

          </div>

        </div>

        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">

          <Users className="mt-0.5 h-5 w-5 shrink-0 text-teal-500" />

          <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            A shared responsibility model does not transfer or
            eliminate legal obligations. Each party must assess
            and fulfill its applicable responsibilities.
          </p>

        </div>

      </section>

      {/* ================= INTERACTIVE CHECKLIST ================= */}

      <section
        id="readiness"
        className="scroll-mt-24 border-y border-slate-200 bg-white px-6 py-20 dark:border-slate-800 dark:bg-slate-900/50"
      >

        <div className="mx-auto max-w-7xl">

          <SectionHeading
            label="Interactive Assessment"
            title="Healthcare compliance-readiness checklist"
            description="Use this educational checklist to organize important evaluation steps before deploying a healthcare application in a regulated environment."
          />

          <ReadinessChecklist />

        </div>

      </section>

      {/* ================= IMPORTANT NOTICE ================= */}

      <section className="mx-auto max-w-7xl px-6 py-16">

        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-7 dark:border-amber-900 dark:bg-amber-950/30 sm:p-10">

          <div className="flex flex-col items-start gap-5 sm:flex-row">

            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400">

              <AlertCircle className="h-7 w-7" />

            </div>

            <div>

              <h2 className="text-xl font-bold text-amber-900 dark:text-amber-300">
                Important Regulatory Notice
              </h2>

              <p className="mt-3 text-sm leading-7 text-amber-800 dark:text-amber-400">
                CliniQ (Clinical NLP) is an academic clinical
                document analysis application. It has not been
                independently assessed or verified for HIPAA
                compliance. Use fictional or appropriately
                de-identified clinical documents unless the
                required security, privacy and regulatory
                safeguards have been verified for your intended use.
              </p>

              <p className="mt-3 text-sm leading-7 text-amber-800 dark:text-amber-400">
                This information is educational and does not
                constitute legal, medical or regulatory advice.
              </p>

            </div>

          </div>

        </div>

      </section>

      {/* ================= FAQ SECTION ================= */}

      <section className="mx-auto max-w-4xl px-6 pb-20">

        <SectionHeading
          label="Frequently Asked Questions"
          title="Your healthcare privacy questions, answered"
          description="Understand common HIPAA concepts and responsible use of CliniQ."
        />

        <div className="space-y-3">

          {faqs.map((faq, index) => (

            <div
              key={faq.question}
              className={`overflow-hidden rounded-2xl border bg-white transition-colors dark:bg-slate-900 ${
                openFaq === index
                  ? "border-teal-400 dark:border-teal-700"
                  : "border-slate-200 dark:border-slate-800"
              }`}
            >

              <button
                type="button"
                aria-expanded={openFaq === index}
                aria-controls={`hipaa-faq-${index}`}
                onClick={() =>
                  setOpenFaq(
                    openFaq === index ? null : index
                  )
                }
                className="flex w-full items-center justify-between gap-4 p-5 text-left sm:p-6"
              >

                <span className="text-sm font-semibold sm:text-base">
                  {faq.question}
                </span>

                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-teal-500 transition-transform ${
                    openFaq === index ? "rotate-180" : ""
                  }`}
                />

              </button>

              <AnimatePresence initial={false}>

                {openFaq === index && (

                  <motion.div
                    id={`hipaa-faq-${index}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.25,
                    }}
                    className="overflow-hidden"
                  >

                    <p className="px-5 pb-6 text-sm leading-7 text-slate-500 dark:text-slate-400 sm:px-6">
                      {faq.answer}
                    </p>

                  </motion.div>

                )}

              </AnimatePresence>

            </div>

          ))}

        </div>

      </section>

      {/* ================= RELATED RESOURCES ================= */}

      <section className="border-y border-slate-200 bg-white px-6 py-16 dark:border-slate-800 dark:bg-slate-900/50">

        <div className="mx-auto max-w-7xl">

          <SectionHeading
            label="CliniQ Trust Center"
            title="Explore our privacy and security information"
            description="Learn more about the platform, information handling and responsible usage."
          />

          <div className="grid gap-6 md:grid-cols-3">

            {[
              {
                icon: ShieldCheck,
                title: "Security Information",
                desc: "Explore account protection and application security considerations.",
                href: "/security",
              },
              {
                icon: Lock,
                title: "Privacy Policy",
                desc: "Understand how information is collected, used and handled.",
                href: "/privacy",
              },
              {
                icon: Scale,
                title: "Terms of Service",
                desc: "Review platform conditions and user responsibilities.",
                href: "/terms",
              },
            ].map((item) => (

              <motion.article
                key={item.title}
                whileHover={
                  reduceMotion ? undefined : { y: -5 }
                }
                className="group rounded-2xl border border-slate-200 bg-slate-50 p-7 shadow-sm transition-shadow hover:shadow-lg dark:border-slate-800 dark:bg-slate-950"
              >

                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-100 text-teal-600 dark:bg-teal-950 dark:text-teal-400">

                  <item.icon className="h-7 w-7" />

                </div>

                <h3 className="text-lg font-bold">
                  {item.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  {item.desc}
                </p>

                <Link
                  href={item.href}
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-teal-600 dark:text-teal-400"
                >

                  Learn More

                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />

                </Link>

              </motion.article>

            ))}

          </div>

        </div>

      </section>

      {/* ================= FINAL CTA ================= */}

      <section className="px-6 py-20">

        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-700 px-6 py-16 text-center text-white sm:px-12">

          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-cyan-400/15 blur-[80px]" />

          <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-teal-400/15 blur-[80px]" />

          <div className="relative">

            <div className="mb-7 flex flex-col items-center">

              <BrandIcon size="large" />

              <p className="mt-4 text-3xl font-bold tracking-tight">
                Clini<span className="text-teal-300">Q</span>
              </p>

              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-teal-100/70">
                Clinical NLP
              </p>

            </div>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Building technology with privacy in mind.
            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-teal-100/70 sm:text-base">
              Discover CliniQ&apos;s approach to healthcare
              intelligence, responsible innovation and
              information protection.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-4">

              <Link
                href="/security"
                className="group inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 text-sm font-bold text-teal-800 transition-colors hover:bg-teal-50"
              >

                <ShieldCheck className="h-4 w-4" />

                Learn More About Security

                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />

              </Link>

              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-7 py-4 text-sm font-semibold transition-colors hover:bg-white/10"
              >

                <Mail className="h-4 w-4" />

                Contact Us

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
  return (
    <div className="mx-auto mb-12 max-w-3xl text-center">

      <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-600 dark:bg-teal-950 dark:text-teal-400">

        <ShieldCheck className="h-4 w-4" />

        {label}

      </div>

      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
        {title}
      </h2>

      <p className="mt-4 text-sm leading-relaxed text-slate-500 dark:text-slate-400 sm:text-base">
        {description}
      </p>

    </div>
  );
}

/* ================= ANIMATED TRUST ILLUSTRATION ================= */

function TrustIllustration() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative mx-auto w-full max-w-[420px]">

      <div
        aria-hidden="true"
        className="relative aspect-square w-full"
      >

        <div className="absolute inset-12 rounded-full bg-teal-500/20 blur-[80px]" />

        <motion.div
          animate={
            reduceMotion ? undefined : { rotate: 360 }
          }
          transition={{
            duration: 40,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute inset-[9%] rounded-full border border-dashed border-teal-300/30"
        />

        <div className="absolute inset-[19%] rounded-full border border-teal-300/20" />

        <div className="absolute inset-[29%] rounded-full border border-teal-300/20" />

        {/* CONNECTION LINES */}

        <svg
          viewBox="0 0 400 400"
          className="absolute inset-0 h-full w-full"
        >

          {[
            [200, 35],
            [350, 115],
            [350, 285],
            [200, 365],
            [50, 285],
            [50, 115],
          ].map(([x, y], index) => (

            <line
              key={index}
              x1="200"
              y1="200"
              x2={x}
              y2={y}
              stroke="#5eead4"
              strokeOpacity="0.2"
              strokeDasharray="5 6"
            />

          ))}

        </svg>

        {/* CENTRAL CLINIQ BRAND */}

        <div className="absolute inset-0 flex items-center justify-center">

          <motion.div
            animate={
              reduceMotion
                ? undefined
                : { scale: [1, 1.05, 1] }
            }
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative flex h-32 w-32 flex-col items-center justify-center rounded-3xl border border-teal-300/30 bg-gradient-to-br from-teal-500/20 to-teal-800 shadow-2xl shadow-teal-500/30 backdrop-blur-xl sm:h-44 sm:w-44"
          >

            <BrandIcon size="large" />

            <p className="mt-3 text-base font-bold tracking-tight">
              Clini<span className="text-teal-300">Q</span>
            </p>

            <p className="mt-1 text-[8px] font-semibold uppercase tracking-widest text-teal-100/70">
              Clinical NLP
            </p>

            <div className="absolute -bottom-3 -right-3 flex h-12 w-12 items-center justify-center rounded-xl border border-teal-300/30 bg-slate-900 shadow-lg">

              <ShieldCheck className="h-6 w-6 text-teal-300" />

            </div>

          </motion.div>

        </div>

        {/* SURROUNDING SAFEGUARDS */}

        {[
          {
            icon: Lock,
            label: "Encryption",
            position: "left-1/2 top-[8%]",
          },
          {
            icon: Fingerprint,
            label: "Identity",
            position: "left-[87%] top-[29%]",
          },
          {
            icon: Server,
            label: "Hosting",
            position: "left-[87%] top-[71%]",
          },
          {
            icon: Activity,
            label: "Monitoring",
            position: "left-1/2 top-[92%]",
          },
          {
            icon: Database,
            label: "Data",
            position: "left-[13%] top-[71%]",
          },
          {
            icon: KeyRound,
            label: "Access",
            position: "left-[13%] top-[29%]",
          },
        ].map((item, index) => (

          <div
            key={item.label}
            className={`absolute -translate-x-1/2 -translate-y-1/2 ${item.position}`}
          >

            <motion.div
              animate={
                reduceMotion
                  ? undefined
                  : { y: [0, -5, 0] }
              }
              transition={{
                duration: 3 + index * 0.4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="flex h-14 w-14 flex-col items-center justify-center rounded-2xl border border-teal-300/20 bg-slate-900/90 shadow-xl backdrop-blur-xl sm:h-20 sm:w-20"
            >

              <item.icon className="h-5 w-5 text-teal-300 sm:h-6 sm:w-6" />

              <span className="mt-2 text-[8px] text-teal-100/70 sm:text-[10px]">
                {item.label}
              </span>

            </motion.div>

          </div>

        ))}

      </div>

      {/* TRUST CENTER INFORMATION */}

      <div className="relative mt-8 flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-400/15">

          <ShieldCheck className="h-6 w-6 text-teal-300" />

        </div>

        <div>

          <p className="text-sm font-semibold">
            CliniQ Trust Center
          </p>

          <p className="mt-1 text-xs text-teal-100/60">
            Privacy, security and regulatory awareness
          </p>

        </div>

      </div>

      <p className="mt-3 text-center text-[10px] text-teal-100/50">
        Conceptual safeguard illustration — not verified security controls
      </p>

    </div>
  );
}

/* ================= INTERACTIVE READINESS CHECKLIST ================= */

function ReadinessChecklist() {
  const reduceMotion = useReducedMotion();

  const [completed, setCompleted] = useState<number[]>([]);

  const percentage = Math.round(
    (completed.length / checklist.length) * 100
  );

  const circumference = 2 * Math.PI * 64;

  const toggleItem = (index: number) => {

    setCompleted((previous) =>
      previous.includes(index)
        ? previous.filter((item) => item !== index)
        : [...previous, index]
    );

  };

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_340px]">

      {/* CHECKLIST ITEMS */}

      <div className="space-y-3">

        {checklist.map((item, index) => {

          const checked = completed.includes(index);

          return (

            <label
              key={item.title}
              className={`flex cursor-pointer items-start gap-4 rounded-2xl border p-5 transition-colors ${
                checked
                  ? "border-teal-300 bg-teal-50/60 dark:border-teal-800 dark:bg-teal-950/30"
                  : "border-slate-200 bg-white hover:border-teal-300 dark:border-slate-800 dark:bg-slate-950"
              }`}
            >

              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggleItem(index)}
                className="peer sr-only"
              />

              <div
                aria-hidden="true"
                className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 peer-focus-visible:ring-2 peer-focus-visible:ring-teal-500 ${
                  checked
                    ? "border-teal-600 bg-teal-600 text-white"
                    : "border-slate-300 dark:border-slate-600"
                }`}
              >

                {checked && <Check className="h-4 w-4" />}

              </div>

              <div className="flex-1">

                <h3 className="text-sm font-semibold">
                  {item.title}
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400 sm:text-sm">
                  {item.description}
                </p>

              </div>

              <span className="text-xs font-medium text-slate-400">
                {String(index + 1).padStart(2, "0")}
              </span>

            </label>

          );
        })}

      </div>

      {/* CHECKLIST PROGRESS */}

      <div className="rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-sm dark:border-slate-800 dark:bg-slate-950 lg:sticky lg:top-24">

        <div className="mb-5 flex flex-col items-center">

          <BrandIcon size="medium" />

          <p className="mt-3 text-xl font-bold tracking-tight">

            Clini

            <span className="text-teal-600 dark:text-teal-400">
              Q
            </span>

          </p>

          <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
            Clinical NLP
          </p>

        </div>

        <h3 className="text-lg font-bold">
          Checklist Progress
        </h3>

        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Track your evaluation steps
        </p>

        <div
          role="progressbar"
          aria-label="Readiness checklist progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percentage}
          className="relative mx-auto my-7 h-40 w-40"
        >

          <svg
            viewBox="0 0 160 160"
            aria-hidden="true"
            className="h-full w-full -rotate-90"
          >

            <circle
              cx="80"
              cy="80"
              r="64"
              fill="none"
              stroke="currentColor"
              strokeWidth="10"
              className="text-slate-100 dark:text-slate-800"
            />

            <motion.circle
              cx="80"
              cy="80"
              r="64"
              fill="none"
              stroke="#0d9488"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={false}
              animate={{
                strokeDashoffset:
                  circumference *
                  (1 - completed.length / checklist.length),
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.5,
              }}
            />

          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">

            <span className="text-4xl font-bold text-teal-600 dark:text-teal-400">
              {percentage}%
            </span>

            <span className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Checklist complete
            </span>

          </div>

        </div>

        <div
          aria-live="polite"
          className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900"
        >

          <p className="text-sm font-semibold">

            {completed.length} of {checklist.length} steps checked

          </p>

          <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">

            {percentage === 100
              ? "All checklist items selected. Independent assessment is still required."
              : "Review each item as part of your evaluation process."}

          </p>

        </div>

        <button
          type="button"
          onClick={() => setCompleted([])}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold transition-colors hover:border-teal-400 dark:border-slate-700"
        >

          <RefreshCw className="h-4 w-4" />

          Reset Checklist

        </button>

        <div className="mt-5 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-left dark:bg-amber-950/30">

          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />

          <p className="text-[11px] leading-relaxed text-amber-700 dark:text-amber-400">
            Educational tool only. Progress is temporary and
            does not represent verified HIPAA compliance.
          </p>

        </div>

      </div>

    </div>
  );
}

/* ================= PAGE FOOTER ================= */

function PageFooter() {
  const groups = [
    {
      title: "Product",
      links: [
        ["Features", "/features"],
        ["Security", "/security"],
        ["Documentation", "/docs"],
        ["Integrations", "/integrations"],
      ],
    },
    {
      title: "Company",
      links: [
        ["About Us", "/about"],
        ["Contact", "/contact"],
        ["Blog", "/blog"],
      ],
    },
    {
      title: "Legal",
      links: [
        ["Privacy Policy", "/privacy"],
        ["Terms of Service", "/terms"],
        ["HIPAA Information", "/hipaa"],
      ],
    },
  ];

  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">

      <div className="mx-auto max-w-7xl px-6 py-12">

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">

          <div className="lg:col-span-2">

            <Link
              href="/"
              aria-label="CliniQ homepage"
              className="flex w-fit items-center gap-3"
            >

              <BrandIcon size="medium" />

              <div>

                <h3 className="text-2xl font-bold tracking-tight">

                  Clini

                  <span className="text-teal-600 dark:text-teal-400">
                    Q
                  </span>

                </h3>

                <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                  Clinical NLP
                </p>

              </div>

            </Link>

            <p className="mt-5 max-w-xs text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Transforming clinical documentation into structured
              information through natural language processing.
            </p>

          </div>

          {groups.map((group) => (

            <div key={group.title}>

              <h4 className="mb-4 text-sm font-bold">
                {group.title}
              </h4>

              <div className="space-y-3">

                {group.links.map(([label, href]) => (

                  <Link
                    key={href}
                    href={href}
                    className="block text-sm text-slate-500 transition-colors hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400"
                  >
                    {label}
                  </Link>

                ))}

              </div>

            </div>

          ))}

        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">

          <p>
            © {new Date().getFullYear()} CliniQ. All rights reserved.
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
