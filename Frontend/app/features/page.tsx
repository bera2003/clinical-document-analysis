
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import {
  Brain,
  Activity,
  ShieldCheck,
  FileText,
  Plug,
  Layers,
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  CheckCircle2,
  UploadCloud,
  BarChart3,
  ScanLine,
  RefreshCw,
  ChevronDown,
  Lock,
  Loader2,
  Database,
  Workflow,
  BookOpen,
  Zap,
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

/* ================= FEATURE DATA ================= */

const features = [
  {
    icon: Brain,
    title: "AI-Powered Medical Entity Extraction",
    category: "Intelligence",
    description:
      "Transform unstructured clinical notes into organized medical information using natural language processing.",
    points: [
      "Clinical entity identification",
      "Structured information extraction",
      "Medical text processing",
    ],
    color: "text-teal-600 dark:text-teal-400",
    background: "bg-teal-50 dark:bg-teal-950/60",
    border: "border-teal-100 dark:border-teal-900",
  },
  {
    icon: Activity,
    title: "Clinical Insights & Analytics",
    category: "Intelligence",
    description:
      "Explore extracted clinical information through visual analytics and an organized healthcare dashboard.",
    points: [
      "Entity distribution",
      "Visual analytics dashboard",
      "Document processing insights",
    ],
    color: "text-cyan-600 dark:text-cyan-400",
    background: "bg-cyan-50 dark:bg-cyan-950/60",
    border: "border-cyan-100 dark:border-cyan-900",
  },
  {
    icon: ShieldCheck,
    title: "Account Security",
    category: "Security",
    description:
      "Access your clinical workspace through authenticated accounts and dedicated account recovery features.",
    points: [
      "User authentication",
      "Password recovery",
      "Account-based workspace access",
    ],
    color: "text-blue-600 dark:text-blue-400",
    background: "bg-blue-50 dark:bg-blue-950/60",
    border: "border-blue-100 dark:border-blue-900",
  },
  {
    icon: FileText,
    title: "Smart Clinical Summarization",
    category: "Intelligence",
    description:
      "Review concise, structured clinical summaries generated from supported clinical information using rule-based processing.",
    points: [
      "Structured clinical summaries",
      "Important information highlights",
      "Clinical document review",
    ],
    status: "Rule-based",
    color: "text-violet-600 dark:text-violet-400",
    background: "bg-violet-50 dark:bg-violet-950/60",
    border: "border-violet-100 dark:border-violet-900",
  },
  {
    icon: Plug,
    title: "EHR & FHIR Integration",
    category: "Integration",
    description:
      "Explore electronic health records and structured healthcare information through a FHIR-based integration demonstration.",
    points: [
      "FHIR server connectivity",
      "Sample patient record exploration",
      "Clinical record import",
    ],
    status: "Demonstration",
    color: "text-emerald-600 dark:text-emerald-400",
    background: "bg-emerald-50 dark:bg-emerald-950/60",
    border: "border-emerald-100 dark:border-emerald-900",
  },
  {
    icon: Layers,
    title: "Clinical Document Management",
    category: "Workflow",
    description:
      "Upload, organize and explore your clinical documents within a dedicated workspace.",
    points: [
      "Clinical document uploads",
      "Document history",
      "Extracted entity management",
    ],
    color: "text-amber-600 dark:text-amber-400",
    background: "bg-amber-50 dark:bg-amber-950/60",
    border: "border-amber-100 dark:border-amber-900",
  },
];

const categories = [
  "All Features",
  "Intelligence",
  "Workflow",
  "Security",
  "Integration",
];

/* ================= WORKFLOW DATA ================= */

const workflowSteps = [
  {
    icon: UploadCloud,
    title: "Upload Document",
    description:
      "Add a clinical document to your workspace.",
  },
  {
    icon: Brain,
    title: "NLP Processing",
    description:
      "Process clinical text using natural language processing.",
  },
  {
    icon: ScanLine,
    title: "Extract Entities",
    description:
      "Identify and organize important clinical information.",
  },
  {
    icon: BarChart3,
    title: "Explore Insights",
    description:
      "Review extracted entities and visual analytics.",
  },
];

/* ================= FAQ DATA ================= */

const faqs = [
  {
    question: "What is CliniQ?",
    answer:
      "CliniQ is a clinical document analysis platform that uses natural language processing to identify and organize information from unstructured clinical text.",
  },
  {
    question: "How does medical entity extraction work?",
    answer:
      "The NLP pipeline analyzes clinical text and identifies supported entities. The extracted information is organized for review within the CliniQ workspace.",
  },
  {
    question: "Can I view my previously uploaded documents?",
    answer:
      "Yes. The clinical workspace includes a document management section where authenticated users can explore their available document records.",
  },
  {
    question: "Does CliniQ generate clinical summaries?",
    answer:
      "CliniQ includes rule-based clinical summarization to organize supported extracted information into concise summaries. These summaries require appropriate human review.",
  },
  {
    question: "Does CliniQ support EHR integration?",
    answer:
      "CliniQ includes a FHIR-based EHR integration demonstration for exploring and importing sample healthcare records. It is intended for academic and demonstration purposes.",
  },
  {
    question: "Does CliniQ support dark mode?",
    answer:
      "Yes. CliniQ supports both light and dark themes through its appearance settings and theme controls.",
  },
  {
    question: "Is the interactive demonstration connected to the backend?",
    answer:
      "No. The demonstration on this page uses fictional sample text and predefined entities to illustrate the clinical NLP workflow. It does not upload documents or call the backend.",
  },
  {
    question: "Does CliniQ replace medical professionals?",
    answer:
      "No. CliniQ is an academic document analysis application intended to support information organization. Extracted information should be reviewed by qualified professionals and must not replace clinical judgment.",
  },
];

/* ================= MAIN FEATURES PAGE ================= */

export default function Features() {
  const reduceMotion = useReducedMotion();

  const [activeCategory, setActiveCategory] =
    useState("All Features");

  const filteredFeatures = features.filter(
    (feature) =>
      activeCategory === "All Features" ||
      feature.category === activeCategory
  );

  return (
    <main className="min-h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">

      {/* ================= HERO SECTION ================= */}

      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 px-6 py-20 text-white sm:py-24 lg:py-28">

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

        <motion.div
          className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-cyan-500/15 blur-[120px]"
          animate={
            reduceMotion
              ? undefined
              : { x: [0, -50, 0], y: [0, -40, 0] }
          }
          transition={{
            duration: 14,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <motion.div
          initial={{
            opacity: reduceMotion ? 1 : 0,
            y: reduceMotion ? 0 : 25,
          }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.6 }}
          className="relative z-10 mx-auto max-w-5xl text-center"
        >

          {/* CLINIQ BRANDING */}

          <Link
            href="/"
            aria-label="CliniQ homepage"
            className="mx-auto mb-8 inline-flex items-center gap-4 text-left"
          >
            <BrandIcon size="large" priority />

            <div>
              <p className="text-4xl font-extrabold tracking-tight">
                Clini<span className="text-teal-300">Q</span>
              </p>

              <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-teal-100/70">
                Clinical NLP
              </p>
            </div>
          </Link>

          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-7xl">
            Powerful features for

            <span className="mt-3 block bg-gradient-to-r from-teal-300 via-cyan-300 to-emerald-200 bg-clip-text text-transparent">
              Smarter Clinical Workflows.
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-teal-100/70 sm:text-lg">
            Discover how CliniQ combines natural language processing,
            structured analytics and intelligent document management
            to transform the way you explore clinical information.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">

            <Link
              href="/signup"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 px-7 py-4 text-sm font-semibold text-white shadow-xl shadow-teal-500/20 transition-all hover:-translate-y-1 hover:shadow-teal-500/30 motion-reduce:transform-none"
            >
              Get Started

              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>

            <a
              href="#features"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-7 py-4 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Explore Features

              <ChevronDown className="h-4 w-4" />
            </a>

          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-xs text-teal-100/70">
            {[
              { icon: Brain, label: "NLP Powered" },
              { icon: ShieldCheck, label: "Authenticated Access" },
              { icon: BarChart3, label: "Clinical Analytics" },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-2"
              >
                <item.icon className="h-4 w-4 text-teal-300" />

                {item.label}
              </div>
            ))}
          </div>

        </motion.div>
      </section>

      {/* ================= CAPABILITY STRIP ================= */}

      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">

        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-8 lg:grid-cols-4">

          {[
            {
              icon: Brain,
              title: "Intelligent NLP",
              text: "Clinical text analysis",
            },
            {
              icon: Database,
              title: "Structured Data",
              text: "Organized information",
            },
            {
              icon: Activity,
              title: "Visual Insights",
              text: "Clinical analytics",
            },
            {
              icon: Workflow,
              title: "Unified Workspace",
              text: "Document management",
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

      {/* ================= FEATURE CARDS ================= */}

      <section
        id="features"
        className="mx-auto max-w-7xl scroll-mt-24 px-6 py-20 lg:py-24"
      >

        <SectionHeading
          label="Platform Capabilities"
          title="Everything you need for clinical intelligence"
          description="Explore the intelligent features and clinical information management capabilities of CliniQ."
        />

        {/* INTERACTIVE CATEGORY FILTER */}

        <div className="mb-10 flex flex-wrap justify-center gap-2">

          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              aria-pressed={activeCategory === category}
              className={`relative rounded-full border px-5 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                activeCategory === category
                  ? "border-teal-600 bg-teal-600 text-white shadow-md shadow-teal-500/15"
                  : "border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:text-teal-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-teal-700 dark:hover:text-teal-400"
              }`}
            >
              {category}
            </button>
          ))}

        </div>

        <p
          role="status"
          className="mb-5 text-sm text-slate-500 dark:text-slate-400"
        >
          Showing {filteredFeatures.length} of {features.length} features
        </p>

        <motion.div
          layout={!reduceMotion}
          className="relative grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        >

          <AnimatePresence mode="popLayout">

            {filteredFeatures.map((feature) => {
              const Icon = feature.icon;

              return (
                <motion.article
                  layout={!reduceMotion}
                  key={feature.title}
                  initial={{
                    opacity: reduceMotion ? 1 : 0,
                    y: reduceMotion ? 0 : 15,
                  }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.25,
                  }}
                  whileHover={
                    reduceMotion ? undefined : { y: -5 }
                  }
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-shadow hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
                >

                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-teal-500 to-cyan-500 opacity-0 transition-opacity group-hover:opacity-100" />

                  <div className="mb-6 flex items-center justify-between gap-3">

                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${feature.background} ${feature.color} ${feature.border}`}
                    >
                      <Icon className="h-7 w-7" />
                    </div>

                    <span className="rounded-full bg-slate-100 px-3 py-1.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      {feature.category}
                    </span>

                  </div>

                  <h3 className="text-xl font-bold tracking-tight">
                    {feature.title}
                  </h3>

                  {feature.status && (
                    <span className="mt-2 w-fit rounded-md border border-teal-200 bg-teal-50 px-2 py-1 text-[10px] font-medium text-teal-700 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-400">
                      {feature.status}
                    </span>
                  )}

                  <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                    {feature.description}
                  </p>

                  <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 dark:border-slate-800">

                    {feature.points.map((point) => (
                      <div
                        key={point}
                        className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-500" />

                        {point}
                      </div>
                    ))}

                  </div>

                </motion.article>
              );
            })}

          </AnimatePresence>

        </motion.div>
      </section>

      {/* ================= INTERACTIVE NLP DEMO ================= */}

      <section
        id="demo"
        className="scroll-mt-24 border-y border-slate-200 bg-white px-6 py-20 dark:border-slate-800 dark:bg-slate-900/50 lg:py-24"
      >

        <div className="mx-auto max-w-7xl">

          <SectionHeading
            label="Interactive Experience"
            title="See CliniQ in action"
            description="Explore a fictional clinical document and discover how unstructured information can be organized into clinical entities."
          />

          <ClinicalDemo />

        </div>
      </section>

      {/* ================= WORKFLOW SECTION ================= */}

      <section className="mx-auto max-w-7xl px-6 py-20 lg:py-24">

        <SectionHeading
          label="How It Works"
          title="From documents to meaningful insights"
          description="Explore the four stages of the CliniQ clinical document analysis workflow."
        />

        <WorkflowPreview />

      </section>

      {/* ================= SECURITY SECTION ================= */}

      <section className="border-y border-slate-200 bg-white px-6 py-20 dark:border-slate-800 dark:bg-slate-900/50">

        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">

          <motion.div
            initial={{
              opacity: reduceMotion ? 1 : 0,
              x: reduceMotion ? 0 : -20,
            }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: reduceMotion ? 0 : 0.5 }}
          >

            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-600 dark:bg-teal-950 dark:text-teal-400">

              <ShieldCheck className="h-4 w-4" />

              Account & Workspace Security

            </div>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Your clinical workspace.

              <span className="mt-2 block text-teal-600 dark:text-teal-400">
                Designed for authenticated access.
              </span>
            </h2>

            <p className="mt-5 text-sm leading-relaxed text-slate-500 dark:text-slate-400 sm:text-base">
              CliniQ includes account authentication,
              protected workspace navigation and password
              recovery features to support account-based access.
            </p>

            <div className="mt-7 space-y-4">

              {[
                "Authenticated user accounts",
                "Dedicated password recovery workflow",
                "Account-based clinical workspace",
                "User session management",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300"
                >
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-500" />

                  {item}
                </div>
              ))}

            </div>

            <Link
              href="/security"
              className="group mt-8 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
            >
              Explore Security

              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />

            </Link>

          </motion.div>

          <SecurityPreview />

        </div>
      </section>

      {/* ================= TECHNOLOGY SECTION ================= */}

      <section className="mx-auto max-w-7xl px-6 py-20">

        <SectionHeading
          label="Technology"
          title="Built with modern technologies"
          description="The frontend, backend and natural language processing technologies powering CliniQ."
        />

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">

          {[
            { name: "Next.js", type: "Frontend", icon: Layers },
            { name: "React", type: "User Interface", icon: Workflow },
            { name: "Python", type: "Programming", icon: Brain },
            { name: "FastAPI", type: "Backend API", icon: Zap },
            { name: "spaCy", type: "NLP Engine", icon: ScanLine },
            { name: "MySQL", type: "Database", icon: Database },
          ].map((tech) => (

            <motion.div
              key={tech.name}
              whileHover={
                reduceMotion ? undefined : { y: -4 }
              }
              className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm transition-shadow hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
            >

              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400">

                <tech.icon className="h-6 w-6" />

              </div>

              <h3 className="text-sm font-bold">
                {tech.name}
              </h3>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {tech.type}
              </p>

            </motion.div>

          ))}

        </div>
      </section>

      {/* ================= FAQ SECTION ================= */}

      <section className="border-t border-slate-200 bg-white px-6 py-20 dark:border-slate-800 dark:bg-slate-900/50">

        <div className="mx-auto max-w-3xl">

          <SectionHeading
            label="Frequently Asked Questions"
            title="Have questions about CliniQ?"
            description="Learn more about the platform and its clinical document analysis capabilities."
          />

          <FAQSection />

        </div>
      </section>

      {/* ================= CTA SECTION ================= */}

      <section className="px-6 py-16 lg:py-20">

        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-700 px-6 py-16 text-center text-white sm:px-12">

          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-cyan-400/15 blur-[80px]" />

          <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-teal-400/15 blur-[80px]" />

          <div className="relative z-10">

            {/* CLINIQ LOGO */}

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
              Ready to transform clinical documents?
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-teal-100/70 sm:text-base">
              Discover your intelligent clinical workspace
              with CliniQ and explore the possibilities of
              NLP-driven healthcare document analysis.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-4">

              <Link
                href="/signup"
                className="group inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 text-sm font-bold text-teal-800 transition-colors hover:bg-teal-50"
              >

                Create Your Account

                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />

              </Link>

              <Link
                href="/docs"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-7 py-4 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >

                <BookOpen className="h-4 w-4" />

                Documentation

              </Link>

            </div>

          </div>
        </div>
      </section>

      <PageFooter />

    </main>
  );
}

/* ================= REUSABLE SECTION HEADING ================= */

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

        <Sparkles className="h-3.5 w-3.5" />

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

/* ================= INTERACTIVE CLINICAL DEMO ================= */

const sampleDocuments = [
  {
    name: "General Consultation",
    text: "Patient reports fever and cough for three days. Paracetamol was prescribed for symptom management.",
    entities: [
      { text: "fever", type: "Symptom" },
      { text: "cough", type: "Symptom" },
      { text: "Paracetamol", type: "Medication" },
      { text: "three days", type: "Duration" },
    ],
  },
  {
    name: "Follow-up Visit",
    text: "Patient reports headache and fatigue. A follow-up visit is scheduled for 20 December 2026.",
    entities: [
      { text: "headache", type: "Symptom" },
      { text: "fatigue", type: "Symptom" },
      { text: "20 December 2026", type: "Date" },
    ],
  },
  {
    name: "Clinical Assessment",
    text: "Patient presents with nausea and dizziness. Symptoms have persisted for two days.",
    entities: [
      { text: "nausea", type: "Symptom" },
      { text: "dizziness", type: "Symptom" },
      { text: "two days", type: "Duration" },
    ],
  },
];

const entityStyles: Record<string, string> = {
  Symptom:
    "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",

  Medication:
    "bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300",

  Duration:
    "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",

  Date:
    "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
};

function ClinicalDemo() {
  const reduceMotion = useReducedMotion();

  const [selected, setSelected] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [extracted, setExtracted] = useState(false);
  const [filter, setFilter] = useState("All");

  const sample = sampleDocuments[selected];

  const entityCategories = [
    "All",
    ...Array.from(
      new Set(sample.entities.map((entity) => entity.type))
    ),
  ];

  const visibleEntities = sample.entities.filter(
    (entity) =>
      filter === "All" || entity.type === filter
  );

  useEffect(() => {
    if (!processing) return;

    const timer = window.setTimeout(() => {
      setProcessing(false);
      setExtracted(true);
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [processing]);

  const selectDocument = (index: number) => {
    setSelected(index);
    setExtracted(false);
    setProcessing(false);
    setFilter("All");
  };

  const resetDemo = () => {
    setExtracted(false);
    setProcessing(false);
    setFilter("All");
  };

  /* SAFE ENTITY HIGHLIGHTING */

  const renderHighlightedText = () => {
    if (!extracted) return sample.text;

    const escapedTerms = sample.entities.map((entity) =>
      entity.text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    );

    const pattern = new RegExp(
      `(${escapedTerms.join("|")})`,
      "gi"
    );

    return sample.text.split(pattern).map((part, index) => {
      const entity = sample.entities.find(
        (item) =>
          item.text.toLowerCase() === part.toLowerCase()
      );

      return entity ? (
        <span
          key={index}
          className={`rounded px-1 py-0.5 font-medium ${entityStyles[entity.type]} ${
            filter !== "All" && entity.type !== filter
              ? "opacity-40"
              : ""
          }`}
        >
          {part}
        </span>
      ) : (
        <span key={index}>{part}</span>
      );
    });
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 shadow-xl dark:border-slate-800 dark:bg-slate-950">

      {/* DEMO HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-5 dark:border-slate-800 dark:bg-slate-900">

        <div className="flex items-center gap-3">

          <BrandIcon size="medium" />

          <div>

            <h3 className="text-base font-bold">
              Clini
              <span className="text-teal-600 dark:text-teal-400">
                Q
              </span>
              {" "}Playground
            </h3>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Interactive clinical NLP demonstration
            </p>

          </div>

        </div>

        <span className="flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1.5 text-[10px] font-semibold text-teal-600 dark:bg-teal-950 dark:text-teal-400">

          <span className="h-2 w-2 rounded-full bg-teal-500" />

          Demo Mode

        </span>

      </div>

      {/* SAMPLE SELECTOR */}

      <div className="flex flex-wrap gap-2 border-b border-slate-200 px-6 py-4 dark:border-slate-800">

        {sampleDocuments.map((document, index) => (
          <button
            key={document.name}
            type="button"
            onClick={() => selectDocument(index)}
            aria-pressed={selected === index}
            className={`rounded-lg border px-4 py-2 text-xs font-medium transition-colors ${
              selected === index
                ? "border-teal-300 bg-teal-50 text-teal-700 dark:border-teal-800 dark:bg-teal-950 dark:text-teal-400"
                : "border-slate-200 bg-white text-slate-500 hover:border-teal-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
            }`}
          >
            {document.name}
          </button>
        ))}

      </div>

      <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-2">

        {/* DOCUMENT PANEL */}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">

          <div className="mb-5 flex items-center gap-2">

            <FileText className="h-5 w-5 text-teal-500" />

            <h4 className="text-sm font-semibold">
              Clinical Document
            </h4>

          </div>

          <div className="relative min-h-[180px] overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">

            <p className="text-sm leading-8 text-slate-600 dark:text-slate-300">
              {renderHighlightedText()}
            </p>

            {processing && !reduceMotion && (
              <motion.div
                initial={{ top: "0%" }}
                animate={{ top: "100%" }}
                transition={{ duration: 1.2 }}
                className="pointer-events-none absolute inset-x-0 h-1 bg-teal-400 shadow-[0_0_20px_#14b8a6]"
              />
            )}

          </div>

          <button
            type="button"
            disabled={processing}
            onClick={() =>
              extracted ? resetDemo() : setProcessing(true)
            }
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-teal-500/15 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >

            {processing ? (
              <>
                <Loader2 className="h-4 w-4 motion-safe:animate-spin" />

                Analyzing sample...
              </>
            ) : extracted ? (
              <>
                <RefreshCw className="h-4 w-4" />

                Reset Demo
              </>
            ) : (
              <>
                <ScanLine className="h-4 w-4" />

                Extract Sample Entities
              </>
            )}

          </button>

        </div>

        {/* EXTRACTED ENTITIES PANEL */}

        <div
          aria-busy={processing}
          className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
        >

          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">

            <div className="flex items-center gap-2">

              <Layers className="h-5 w-5 text-teal-500" />

              <h4 className="text-sm font-semibold">
                Extracted Entities
              </h4>

            </div>

            {extracted && (
              <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-600 dark:bg-teal-950 dark:text-teal-400">
                {sample.entities.length} entities
              </span>
            )}

          </div>

          <AnimatePresence mode="wait">

            {!extracted ? (

              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.2 }}
                className="flex min-h-[240px] flex-col items-center justify-center text-center"
              >

                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">

                  {processing ? (
                    <Loader2 className="h-7 w-7 text-teal-500 motion-safe:animate-spin" />
                  ) : (
                    <ScanLine className="h-7 w-7" />
                  )}

                </div>

                <h5 className="text-sm font-semibold">
                  {processing
                    ? "Processing sample document"
                    : "Ready to extract"}
                </h5>

                <p className="mt-2 max-w-xs text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {processing
                    ? "Preparing the sample entity results."
                    : "Click the extraction button to explore the predefined sample entities."}
                </p>

              </motion.div>

            ) : (

              <motion.div
                key="results"
                initial={{
                  opacity: reduceMotion ? 1 : 0,
                  y: reduceMotion ? 0 : 10,
                }}
                animate={{ opacity: 1, y: 0 }}
              >

                <div className="mb-4 flex flex-wrap gap-2">

                  {entityCategories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setFilter(category)}
                      aria-pressed={filter === category}
                      className={`rounded-lg px-3 py-1.5 text-[11px] font-medium transition-colors ${
                        filter === category
                          ? "bg-teal-600 text-white"
                          : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                      }`}
                    >
                      {category}
                    </button>
                  ))}

                </div>

                <div className="space-y-3">

                  {visibleEntities.map((entity, index) => (

                    <motion.div
                      key={`${entity.text}-${index}`}
                      initial={{
                        opacity: reduceMotion ? 1 : 0,
                        x: reduceMotion ? 0 : 10,
                      }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: reduceMotion ? 0 : index * 0.08,
                      }}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950"
                    >

                      <div className="flex items-center gap-2">

                        <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-500" />

                        <span className="text-sm font-medium">
                          {entity.text}
                        </span>

                      </div>

                      <span
                        className={`rounded-lg px-2.5 py-1 text-[10px] font-semibold ${entityStyles[entity.type]}`}
                      >
                        {entity.type}
                      </span>

                    </motion.div>

                  ))}

                </div>

                <div
                  role="status"
                  className="mt-5 flex items-center gap-2 rounded-xl bg-teal-50 p-3 text-xs text-teal-700 dark:bg-teal-950/50 dark:text-teal-400"
                >

                  <CheckCircle2 className="h-4 w-4 shrink-0" />

                  Sample extraction completed.

                </div>

              </motion.div>

            )}

          </AnimatePresence>

        </div>
      </div>

      <div className="border-t border-slate-200 px-6 py-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        Fictional sample data · Frontend demonstration only · No backend requests
      </div>

    </div>
  );
}

/* ================= INTERACTIVE WORKFLOW ================= */

function WorkflowPreview() {
  const reduceMotion = useReducedMotion();

  const [activeStep, setActiveStep] = useState(0);

  const currentStep = workflowSteps[activeStep];
  const ActiveIcon = currentStep.icon;

  return (
    <div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

        {workflowSteps.map((step, index) => {
          const Icon = step.icon;

          return (
            <button
              key={step.title}
              type="button"
              onClick={() => setActiveStep(index)}
              aria-pressed={activeStep === index}
              className={`relative rounded-2xl border p-5 text-left transition-all sm:p-6 ${
                activeStep === index
                  ? "border-teal-400 bg-teal-50 shadow-lg shadow-teal-500/10 dark:border-teal-700 dark:bg-teal-950/50"
                  : "border-slate-200 bg-white hover:border-teal-300 dark:border-slate-800 dark:bg-slate-900"
              }`}
            >

              <span className="absolute right-4 top-4 text-xs font-bold text-slate-400">
                0{index + 1}
              </span>

              <div
                className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${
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

              <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {step.description}
              </p>

            </button>
          );
        })}

      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">

        <div className="mb-6 grid grid-cols-4 gap-2">

          {workflowSteps.map((step, index) => (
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
              x: reduceMotion ? 0 : 15,
            }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            className="flex flex-wrap items-center gap-5"
          >

            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400">

              <ActiveIcon className="h-8 w-8" />

            </div>

            <div className="min-w-[180px] flex-1">

              <p className="mb-1 text-xs font-semibold text-teal-600 dark:text-teal-400">
                STEP {activeStep + 1} OF {workflowSteps.length}
              </p>

              <h3 className="text-xl font-bold">
                {currentStep.title}
              </h3>

              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                {currentStep.description}
              </p>

            </div>

            <button
              type="button"
              onClick={() =>
                setActiveStep(
                  (previous) =>
                    (previous + 1) % workflowSteps.length
                )
              }
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-teal-700"
            >

              {activeStep === workflowSteps.length - 1
                ? "Restart Workflow"
                : "Next Step"}

              <ArrowRight className="h-4 w-4" />

            </button>

          </motion.div>

        </AnimatePresence>

      </div>
    </div>
  );
}

/* ================= SECURITY ILLUSTRATION ================= */

function SecurityPreview() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-800 p-8 text-white sm:p-10">

      <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-cyan-400/15 blur-[90px]" />

      {/* SECURITY CARD BRANDING */}

      <div className="relative flex items-center gap-3">

        <BrandIcon size="medium" />

        <div>

          <h3 className="text-lg font-bold tracking-tight">
            Clini<span className="text-teal-300">Q</span>
          </h3>

          <p className="mt-1 text-[10px] font-medium uppercase tracking-widest text-teal-100/60">
            Account Protection
          </p>

        </div>

      </div>

      <div
        aria-hidden="true"
        className="relative mx-auto flex h-52 items-center justify-center"
      >

        <motion.div
          className="absolute h-48 w-48 rounded-full border border-dashed border-teal-300/30"
          animate={reduceMotion ? undefined : { rotate: 360 }}
          transition={{
            duration: 35,
            repeat: Infinity,
            ease: "linear",
          }}
        />

        <div className="absolute h-40 w-40 rounded-full border border-teal-300/15" />

        <motion.div
          className="relative flex h-28 w-28 items-center justify-center rounded-3xl border border-teal-300/30 bg-teal-400/15 shadow-2xl backdrop-blur-xl"
          animate={
            reduceMotion ? undefined : { y: [0, -7, 0] }
          }
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >

          <ShieldCheck className="h-16 w-16 text-teal-200" />

          <div className="absolute -bottom-2 -right-2 flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 shadow-lg">

            <Lock className="h-5 w-5" />

          </div>

        </motion.div>

      </div>

      <div className="relative space-y-3">

        {[
          { icon: Lock, title: "Account Authentication" },
          { icon: ShieldCheck, title: "Workspace Access" },
          { icon: RefreshCw, title: "Password Recovery" },
        ].map((item) => (

          <div
            key={item.title}
            className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4"
          >

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-400/15 text-teal-300">

              <item.icon className="h-5 w-5" />

            </div>

            <span className="flex-1 text-sm font-medium">
              {item.title}
            </span>

            <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-300" />

          </div>

        ))}

      </div>
    </div>
  );
}

/* ================= FAQ ACCORDION ================= */

function FAQSection() {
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
            aria-controls={`feature-faq-${index}`}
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

          <div id={`feature-faq-${index}`}>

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

          {/* FOOTER LINKS */}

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
