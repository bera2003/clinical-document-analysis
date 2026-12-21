
"use client";

import { useState, useEffect } from "react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import Link from "next/link";
import Image from "next/image";

import {
  ArrowRight,
  ArrowUpRight,
  Brain,
  FileText,
  ShieldCheck,
  Sparkles,
  Activity,
  UploadCloud,
  Layers,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  RotateCcw,
  Play,
  ScanLine,
  Database,
  Zap,
  Lock,
} from "lucide-react";

/* ================= SAMPLE TYPES ================= */

interface SamplePart {
  text: string;
  label?: string;
}

interface ClinicalSample {
  title: string;
  parts: SamplePart[];
}

/* ================= SAMPLE CLINICAL DOCUMENTS ================= */

const samples: ClinicalSample[] = [
  {
    title: "General Consultation",
    parts: [
      { text: "Patient " },
      { text: "John Smith", label: "PERSON" },
      { text: " presented with " },
      { text: "fever", label: "SYMPTOM" },
      { text: " and " },
      { text: "cough", label: "SYMPTOM" },
      { text: ". Prescribed " },
      { text: "Paracetamol", label: "MEDICATION" },
      { text: " on " },
      { text: "12 December 2026", label: "DATE" },
      { text: "." },
    ],
  },
  {
    title: "Follow-up Report",
    parts: [
      { text: "Patient " },
      { text: "Emily Wilson", label: "PERSON" },
      { text: " reported " },
      { text: "headache", label: "SYMPTOM" },
      { text: " during the follow-up visit on " },
      { text: "15 December 2026", label: "DATE" },
      { text: ". Current medication: " },
      { text: "Ibuprofen", label: "MEDICATION" },
      { text: "." },
    ],
  },
  {
    title: "Clinical Assessment",
    parts: [
      { text: "Patient " },
      { text: "Robert Davis", label: "PERSON" },
      { text: " experienced " },
      { text: "fatigue", label: "SYMPTOM" },
      { text: " and " },
      { text: "dizziness", label: "SYMPTOM" },
      { text: ". Assessment completed on " },
      { text: "18 December 2026", label: "DATE" },
      { text: "." },
    ],
  },
];

/* ================= ENTITY COLORS ================= */

const entityColors: Record<string, string> = {
  PERSON:
    "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",

  SYMPTOM:
    "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",

  MEDICATION:
    "bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300",

  DATE:
    "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
};

/* ================= PLATFORM FEATURES ================= */

const features = [
  {
    icon: Brain,
    title: "Intelligent Entity Extraction",
    description:
      "Identify meaningful entities from unstructured clinical documents using Natural Language Processing.",
    color: "teal",
  },
  {
    icon: FileText,
    title: "Clinical Document Management",
    description:
      "Upload and organize clinical documents through a centralized digital workspace.",
    color: "blue",
  },
  {
    icon: BarChart3,
    title: "Interactive Analytics",
    description:
      "Explore extracted entity distributions and document processing statistics through interactive charts.",
    color: "purple",
  },
  {
    icon: Database,
    title: "EHR Integration",
    description:
      "Explore and import synthetic electronic health records through FHIR-based interoperability.",
    color: "teal",
  },
  {
    icon: Layers,
    title: "Clinical Summaries",
    description:
      "Organize extracted clinical information into readable summaries for easier document exploration.",
    color: "orange",
  },
  {
    icon: ShieldCheck,
    title: "Authenticated Workspace",
    description:
      "Access your documents, extracted entities and analytics through your personal clinical workspace.",
    color: "blue",
  },
];

/* ================= FEATURE COLORS ================= */

const featureColors: Record<string, string> = {
  teal: "bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400",

  blue: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400",

  purple:
    "bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400",

  orange:
    "bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400",
};

/* ================= WORKFLOW ================= */

const workflow = [
  {
    icon: UploadCloud,
    title: "Upload Document",
    description:
      "Add a clinical document to your CliniQ workspace.",
  },
  {
    icon: Brain,
    title: "NLP Processing",
    description:
      "Analyze unstructured clinical text.",
  },
  {
    icon: ScanLine,
    title: "Extract Entities",
    description:
      "Identify and categorize extracted information.",
  },
  {
    icon: BarChart3,
    title: "Explore Insights",
    description:
      "Visualize structured results, summaries and analytics.",
  },
];

/* ================= FREQUENTLY ASKED QUESTIONS ================= */

const faqs = [
  {
    question: "What is CliniQ?",
    answer:
      "CliniQ is a healthcare-focused clinical document analysis platform that uses Natural Language Processing to extract, organize and explore meaningful information from clinical documents.",
  },
  {
    question: "How does entity extraction work?",
    answer:
      "CliniQ processes clinical text using its NLP pipeline and identifies supported entity categories. Extracted results can be explored through the Entities and Analytics pages.",
  },
  {
    question: "Can I try the demonstration without signing in?",
    answer:
      "Yes. The landing page includes an interactive demonstration using fictional clinical documents. Sign in to access the actual document processing workspace.",
  },
  {
    question: "Does CliniQ support electronic health records?",
    answer:
      "CliniQ includes FHIR-based integration for exploring and importing synthetic electronic health records. This functionality is intended for academic demonstration.",
  },
  {
    question: "Can I view document processing analytics?",
    answer:
      "Yes. The Analytics dashboard displays stored document statistics and extracted entity distributions. Extraction accuracy requires independent evaluation.",
  },
  {
    question: "Does CliniQ support dark mode?",
    answer:
      "Yes. CliniQ supports light and dark appearance modes. Appearance preferences can be managed through the Settings page.",
  },
  {
    question: "Does CliniQ provide medical diagnoses?",
    answer:
      "No. CliniQ is a clinical document analysis application intended for academic demonstration. Extracted information should be reviewed by qualified professionals and is not a substitute for medical judgment.",
  },
];

/* ================= TECHNOLOGY STACK ================= */

const technologies = [
  {
    name: "Next.js",
    description: "Frontend framework",
    icon: Layers,
    color: "blue",
  },
  {
    name: "FastAPI",
    description: "Backend services",
    icon: Zap,
    color: "teal",
  },
  {
    name: "spaCy",
    description: "NLP processing",
    icon: Brain,
    color: "purple",
  },
  {
    name: "MySQL",
    description: "Data management",
    icon: Database,
    color: "orange",
  },
];

/* ================= MAIN LANDING PAGE ================= */

export default function LandingPage() {
  const reduceMotion = useReducedMotion();

  const [sampleIndex, setSampleIndex] = useState(0);
  const [extracted, setExtracted] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeEntity, setActiveEntity] =
    useState<string | null>(null);

  const sample = samples[sampleIndex];

  const entities = sample.parts.filter(
    (part): part is SamplePart & { label: string } =>
      typeof part.label === "string"
  );

  const categories = Array.from(
    new Set(entities.map((entity) => entity.label))
  );

  /* ================= DEMO PROCESSING ================= */

  useEffect(() => {
    if (!processing) return;

    const timer = window.setTimeout(() => {
      setExtracted(true);
      setProcessing(false);
    }, 850);

    return () => window.clearTimeout(timer);
  }, [processing]);

  /* ================= CHANGE SAMPLE ================= */

  const changeSample = (index: number) => {
    setSampleIndex(index);
    setExtracted(false);
    setProcessing(false);
    setActiveEntity(null);
  };

  /* ================= RUN INTERACTIVE DEMO ================= */

  const runDemo = () => {
    if (processing) return;

    if (extracted) {
      setExtracted(false);
      setActiveEntity(null);
    } else {
      setProcessing(true);
    }
  };

  /* ================= ANIMATION VARIANTS ================= */

  const fadeUp = {
    hidden: {
      opacity: reduceMotion ? 1 : 0,
      y: reduceMotion ? 0 : 25,
    },
    visible: {
      opacity: 1,
      y: 0,
    },
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-white text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-white">

      {/* ================= HERO SECTION ================= */}

      <section className="relative isolate overflow-hidden">

        {/* BACKGROUND EFFECTS */}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-teal-50 via-white to-cyan-50 dark:from-slate-950 dark:via-slate-950 dark:to-teal-950/50" />

        <div
          className="pointer-events-none absolute inset-0 opacity-[0.035] dark:opacity-[0.08]"
          style={{
            backgroundImage:
              "linear-gradient(#14b8a6 1px, transparent 1px), linear-gradient(90deg, #14b8a6 1px, transparent 1px)",
            backgroundSize: "45px 45px",
          }}
        />

        {/* ANIMATED BACKGROUND GLOW */}

        <motion.div
          animate={
            reduceMotion
              ? undefined
              : {
                  x: [0, 35, 0],
                  y: [0, 25, 0],
                }
          }
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="pointer-events-none absolute -left-40 top-20 h-[450px] w-[450px] rounded-full bg-teal-300/20 blur-[110px] dark:bg-teal-600/15"
        />

        <motion.div
          animate={
            reduceMotion
              ? undefined
              : {
                  x: [0, -30, 0],
                  y: [0, 40, 0],
                }
          }
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="pointer-events-none absolute -right-40 top-10 h-[500px] w-[500px] rounded-full bg-cyan-300/20 blur-[120px] dark:bg-cyan-700/15"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-16 lg:grid-cols-2 lg:px-10 lg:py-24">

          {/* ================= HERO TEXT ================= */}

          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            transition={{
              duration: reduceMotion ? 0 : 0.6,
            }}
          >

            {/* ================= CLINIQ HERO BRAND ================= */}

            <div className="mb-7 flex items-center gap-4">

              <BrandIcon size="large" priority />

              <div>

                <p className="text-4xl font-extrabold leading-none tracking-tight text-slate-900 dark:text-white sm:text-5xl">

                  Clini<span className="text-teal-600 dark:text-teal-400">Q</span>

                </p>

                <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400">

                  Clinical NLP

                </p>

              </div>

            </div>

            {/* AI PLATFORM BADGE */}

            <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-700 dark:border-teal-800 dark:bg-teal-950 dark:text-teal-300">

              <Sparkles className="h-4 w-4" />

              AI-Powered Clinical Intelligence

            </div>

            <h1 className="mt-6 text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">

              Transform Clinical Documents Into{" "}

              <span className="bg-gradient-to-r from-teal-600 to-cyan-500 bg-clip-text text-transparent dark:from-teal-300 dark:to-cyan-400">

                Intelligent Insights.

              </span>

            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-400 md:text-lg">

              Unlock meaningful healthcare information with
              CliniQ — an intelligent platform for clinical
              document analysis, entity extraction, EHR
              integration and interactive analytics.

            </p>

            {/* ================= CTA BUTTONS ================= */}

            <div className="mt-9 flex flex-wrap gap-3">

              <Link
                href="/signup"
                className="group inline-flex items-center justify-center gap-3 rounded-xl bg-teal-600 px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-teal-600/20 transition-all hover:-translate-y-1 hover:bg-teal-700"
              >

                Get Started

                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />

              </Link>

              <a
                href="#clinical-demo"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-7 py-4 text-sm font-semibold text-slate-700 transition-all hover:border-teal-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >

                <Play className="h-4 w-4 text-teal-500" />

                Try Interactive Demo

              </a>

            </div>

            <div className="mt-5 text-sm text-slate-500 dark:text-slate-400">

              Already have an account?{" "}

              <Link
                href="/login"
                className="font-semibold text-teal-600 hover:underline dark:text-teal-400"
              >

                Sign in

              </Link>

            </div>

            {/* ================= CAPABILITY LABELS ================= */}

            <div className="mt-9 flex flex-wrap gap-x-5 gap-y-3">

              {[
                "NLP-Powered",
                "FHIR Integration",
                "Interactive Analytics",
              ].map((item) => (

                <div
                  key={item}
                  className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400"
                >

                  <CheckCircle2 className="h-4 w-4 text-teal-500" />

                  {item}

                </div>

              ))}

            </div>

          </motion.div>

          {/* ================= INTERACTIVE DEMO ================= */}

          <motion.div
            id="clinical-demo"
            initial={{
              opacity: reduceMotion ? 1 : 0,
              scale: reduceMotion ? 1 : 0.96,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.7,
              delay: reduceMotion ? 0 : 0.15,
            }}
            className="relative scroll-mt-24"
          >

            <div className="pointer-events-none absolute -inset-5 rounded-[40px] bg-gradient-to-br from-teal-400/15 to-cyan-400/10 blur-2xl" />

            <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-teal-900/10 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/30">

              {/* ================= CLINIQ STUDIO HEADER ================= */}

              <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900 sm:px-5">

                <div className="flex min-w-0 items-center gap-2.5">

                  <BrandIcon size="small" />

                  <div className="min-w-0">

                    <p className="truncate text-sm font-bold text-slate-900 dark:text-white">

                      Clini<span className="text-teal-600 dark:text-teal-400">Q</span> Studio

                    </p>

                    <p className="text-[10px] text-slate-500 dark:text-slate-400">

                      Entity Extraction

                    </p>

                  </div>

                </div>

                <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1.5 text-[10px] font-semibold text-teal-600 dark:bg-teal-950 dark:text-teal-400">

                  <span className="h-2 w-2 rounded-full bg-teal-500" />

                  DEMO

                </span>

              </div>

              <div className="space-y-5 p-5 sm:p-6">

                {/* DEMO HEADING */}

                <div className="flex items-center gap-3">

                  <div className="rounded-xl bg-teal-50 p-3 dark:bg-teal-950">

                    <Brain className="h-6 w-6 text-teal-600 dark:text-teal-400" />

                  </div>

                  <div>

                    <h2 className="font-bold">

                      Clinical Entity Extraction

                    </h2>

                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">

                      Interactive sample demonstration

                    </p>

                  </div>

                </div>

                {/* ================= SAMPLE SELECTOR ================= */}

                <div>

                  <p className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">

                    SELECT SAMPLE DOCUMENT

                  </p>

                  <div className="flex flex-wrap gap-2">

                    {samples.map((item, index) => (

                      <button
                        key={item.title}
                        type="button"
                        aria-pressed={sampleIndex === index}
                        onClick={() => changeSample(index)}
                        className={`rounded-lg border px-3 py-2 text-[11px] font-medium transition-all ${
                          sampleIndex === index
                            ? "border-teal-500 bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300"
                            : "border-slate-200 text-slate-500 hover:border-teal-400 dark:border-slate-700 dark:text-slate-400"
                        }`}
                      >

                        {item.title}

                      </button>

                    ))}

                  </div>

                </div>

                {/* ================= CLINICAL DOCUMENT ================= */}

                <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950">

                  <div className="mb-4 flex items-center justify-between gap-2">

                    <div className="flex items-center gap-2">

                      <FileText className="h-4 w-4 text-teal-500" />

                      <span className="text-xs font-semibold">

                        clinical_sample.txt

                      </span>

                    </div>

                    <span className="text-[10px] text-slate-400">

                      Fictional data

                    </span>

                  </div>

                  <p className="min-h-[100px] text-sm leading-8 text-slate-600 dark:text-slate-300">

                    {sample.parts.map((part, index) => {

                      const highlighted =
                        extracted && Boolean(part.label);

                      return (

                        <span
                          key={index}
                          className={
                            highlighted && part.label
                              ? `rounded px-1 py-1 font-medium transition-all ${
                                  entityColors[part.label] || ""
                                } ${
                                  activeEntity &&
                                  activeEntity !== part.label
                                    ? "opacity-30"
                                    : ""
                                }`
                              : ""
                          }
                        >

                          {part.text}

                        </span>

                      );
                    })}

                  </p>

                  {/* SCANNING ANIMATION */}

                  {processing && !reduceMotion && (

                    <motion.div
                      aria-hidden="true"
                      initial={{ top: "0%" }}
                      animate={{ top: "100%" }}
                      transition={{
                        duration: 0.7,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      className="pointer-events-none absolute left-0 right-0 h-0.5 bg-teal-400 shadow-[0_0_15px_3px_rgba(20,184,166,0.35)]"
                    />

                  )}

                </div>

                {/* ================= EXTRACTION BUTTON ================= */}

                <button
                  type="button"
                  disabled={processing}
                  onClick={runDemo}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-teal-500/15 transition-all hover:opacity-90 disabled:cursor-wait disabled:opacity-70"
                >

                  {processing ? (

                    <>

                      <RotateCcw className="h-4 w-4 motion-safe:animate-spin" />

                      Running Sample Demo...

                    </>

                  ) : extracted ? (

                    <>

                      <RotateCcw className="h-4 w-4" />

                      Reset Demonstration

                    </>

                  ) : (

                    <>

                      <Sparkles className="h-4 w-4" />

                      Extract Clinical Entities

                    </>

                  )}

                </button>

                {/* ================= EXTRACTED RESULTS ================= */}

                <AnimatePresence initial={false}>

                  {extracted && (

                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{
                        duration: reduceMotion ? 0 : 0.3,
                      }}
                      className="overflow-hidden"
                    >

                      <div className="space-y-4 rounded-2xl border border-teal-100 bg-teal-50/40 p-4 dark:border-teal-900 dark:bg-teal-950/30">

                        <div className="flex flex-wrap items-center justify-between gap-2">

                          <div className="flex items-center gap-2 text-sm font-semibold">

                            <CheckCircle2 className="h-4 w-4 text-teal-500" />

                            Extracted Entities

                          </div>

                          <span className="rounded-full bg-teal-100 px-3 py-1 text-[10px] font-semibold text-teal-700 dark:bg-teal-900 dark:text-teal-300">

                            {entities.length} entities

                          </span>

                        </div>

                        {/* ================= CATEGORY FILTERS ================= */}

                        <div className="flex flex-wrap gap-2">

                          <button
                            type="button"
                            onClick={() => setActiveEntity(null)}
                            aria-pressed={activeEntity === null}
                            className={`rounded-lg border px-2.5 py-1.5 text-[10px] font-semibold ${
                              activeEntity === null
                                ? "border-teal-500 text-teal-600 dark:text-teal-400"
                                : "border-slate-200 text-slate-500 dark:border-slate-700"
                            }`}
                          >

                            ALL

                          </button>

                          {categories.map((category) => (

                            <button
                              key={category}
                              type="button"
                              aria-pressed={activeEntity === category}
                              onClick={() =>
                                setActiveEntity(
                                  activeEntity === category
                                    ? null
                                    : category
                                )
                              }
                              className={`rounded-lg px-2.5 py-1.5 text-[10px] font-semibold ${
                                entityColors[category] || ""
                              } ${
                                activeEntity === category
                                  ? "ring-2 ring-teal-500"
                                  : ""
                              }`}
                            >

                              {category}

                            </button>

                          ))}

                        </div>

                        {/* ================= ENTITY LIST ================= */}

                        <div className="space-y-2">

                          {entities
                            .filter(
                              (entity) =>
                                !activeEntity ||
                                entity.label === activeEntity
                            )
                            .map((entity, index) => (

                              <div
                                key={`${entity.text}-${index}`}
                                className="flex items-center justify-between gap-3 rounded-lg bg-white p-3 dark:bg-slate-900"
                              >

                                <span className="text-xs font-medium">

                                  {entity.text}

                                </span>

                                <span
                                  className={`rounded-md px-2 py-1 text-[9px] font-semibold ${
                                    entityColors[entity.label] || ""
                                  }`}
                                >

                                  {entity.label}

                                </span>

                              </div>

                            ))}

                        </div>

                      </div>

                    </motion.div>

                  )}

                </AnimatePresence>

                <p className="text-center text-[10px] leading-relaxed text-slate-400">

                  Illustrative frontend demo using predefined
                  fictional samples. No live API request is made.

                </p>

              </div>

            </div>

          </motion.div>

        </div>

      </section>

      {/* ================= CAPABILITY STRIP ================= */}

      <section className="border-y border-slate-100 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-900/50">

        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-8 lg:grid-cols-4">

          {[
            {
              icon: Brain,
              title: "Natural Language Processing",
            },
            {
              icon: Database,
              title: "FHIR Healthcare Integration",
            },
            {
              icon: Activity,
              title: "Processing Insights",
            },
            {
              icon: Lock,
              title: "Authenticated Access",
            },
          ].map((item) => (

            <div
              key={item.title}
              className="flex items-center justify-center gap-3"
            >

              <item.icon className="h-5 w-5 shrink-0 text-teal-500" />

              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 sm:text-sm">

                {item.title}

              </span>

            </div>

          ))}

        </div>

      </section>

      {/* ================= PLATFORM FEATURES ================= */}

      <section
        id="features"
        className="mx-auto max-w-7xl scroll-mt-24 px-6 py-24 lg:px-10"
      >

        <SectionTitle
          badge="Platform Features"
          title="Everything you need for"
          highlight="clinical intelligence."
          description="CliniQ brings clinical document analysis, entity extraction, EHR integration and analytics into one workspace."
        />

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          {features.map((feature, index) => (

            <motion.div
              key={feature.title}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              transition={{
                duration: reduceMotion ? 0 : 0.4,
                delay: reduceMotion ? 0 : index * 0.07,
              }}
              whileHover={
                reduceMotion ? undefined : { y: -6 }
              }
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-all hover:border-teal-300 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-800"
            >

              <div className="flex items-center justify-between">

                <div
                  className={`rounded-2xl p-4 ${featureColors[feature.color]}`}
                >

                  <feature.icon className="h-7 w-7" />

                </div>

              </div>

              <h3 className="mt-6 text-lg font-bold">

                {feature.title}

              </h3>

              <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">

                {feature.description}

              </p>

              <div className="absolute bottom-0 left-0 h-1 w-0 bg-gradient-to-r from-teal-500 to-cyan-400 transition-all duration-500 group-hover:w-full" />

            </motion.div>

          ))}

        </div>

        <div className="mt-10 text-center">

          <Link
            href="/features"
            className="inline-flex items-center gap-2 text-sm font-semibold text-teal-600 hover:underline dark:text-teal-400"
          >

            Explore all features

            <ArrowRight className="h-4 w-4" />

          </Link>

        </div>

      </section>

      {/* ================= CLINICAL WORKFLOW ================= */}

      <section className="border-y border-slate-100 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/40">

        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10">

          <SectionTitle
            badge="How CliniQ Works"
            title="From clinical documents to"
            highlight="structured insights."
            description="A simple four-step workflow for exploring meaningful clinical information."
          />

          <div className="relative mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

            <div className="absolute left-[12%] right-[12%] top-10 hidden h-px border-t-2 border-dashed border-teal-300 dark:border-teal-800 lg:block" />

            {workflow.map((step, index) => (

              <motion.div
                key={step.title}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                transition={{
                  duration: reduceMotion ? 0 : 0.4,
                  delay: reduceMotion ? 0 : index * 0.12,
                }}
                className="relative text-center"
              >

                <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-teal-200 bg-white text-teal-600 shadow-lg shadow-teal-500/10 dark:border-teal-800 dark:bg-slate-900 dark:text-teal-400">

                  <step.icon className="h-8 w-8" />

                  <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">

                    {index + 1}

                  </span>

                </div>

                <h3 className="mt-6 text-lg font-bold">

                  {step.title}

                </h3>

                <p className="mx-auto mt-3 max-w-[220px] text-sm leading-relaxed text-slate-500 dark:text-slate-400">

                  {step.description}

                </p>

              </motion.div>

            ))}

          </div>

        </div>

      </section>

      {/* ================= TECHNOLOGY SECTION ================= */}

      <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10">

        <div className="grid items-center gap-12 lg:grid-cols-2">

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >

            <span className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-700 dark:bg-teal-950 dark:text-teal-400">

              <Zap className="h-4 w-4" />

              Intelligent Architecture

            </span>

            <h2 className="mt-6 text-3xl font-bold tracking-tight md:text-5xl">

              Built with modern{" "}

              <span className="text-teal-600 dark:text-teal-400">

                AI technologies.

              </span>

            </h2>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-500 dark:text-slate-400">

              CliniQ combines a modern web interface,
              Natural Language Processing, FHIR-based
              interoperability and structured data
              management to deliver an integrated
              clinical document analysis experience.

            </p>

            <div className="mt-7 space-y-4">

              {[
                "Modern and responsive user interface",
                "NLP-based clinical entity extraction",
                "FHIR-based synthetic EHR integration",
                "Structured document and entity management",
                "Interactive visualization and analytics",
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

          </motion.div>

          {/* ================= TECHNOLOGY CARDS ================= */}

          <div className="grid grid-cols-2 gap-4">

            {technologies.map((tech) => (

              <motion.div
                key={tech.name}
                whileHover={
                  reduceMotion ? undefined : { y: -5 }
                }
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 sm:p-7"
              >

                <div
                  className={`inline-flex rounded-xl p-3 ${featureColors[tech.color]}`}
                >

                  <tech.icon className="h-6 w-6" />

                </div>

                <h3 className="mt-5 text-lg font-bold">

                  {tech.name}

                </h3>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">

                  {tech.description}

                </p>

              </motion.div>

            ))}

          </div>

        </div>

      </section>

      {/* ================= FAQ SECTION ================= */}

      <section className="border-y border-slate-100 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-900/40">

        <div className="mx-auto max-w-4xl px-6 py-24">

          <SectionTitle
            badge="Frequently Asked Questions"
            title="Have questions?"
            highlight="We've got answers."
            description="Learn more about CliniQ and its clinical intelligence capabilities."
          />

          <div className="mt-12 space-y-3">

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
                  aria-controls={`faq-answer-${index}`}
                  onClick={() =>
                    setOpenFaq(
                      openFaq === index ? null : index
                    )
                  }
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >

                  <span className="text-sm font-semibold md:text-base">

                    {faq.question}

                  </span>

                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-teal-500 transition-transform duration-300 ${
                      openFaq === index ? "rotate-180" : ""
                    }`}
                  />

                </button>

                <AnimatePresence initial={false}>

                  {openFaq === index && (

                    <motion.div
                      id={`faq-answer-${index}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{
                        duration: reduceMotion ? 0 : 0.25,
                      }}
                      className="overflow-hidden"
                    >

                      <p className="px-6 pb-6 text-sm leading-relaxed text-slate-500 dark:text-slate-400">

                        {faq.answer}

                      </p>

                    </motion.div>

                  )}

                </AnimatePresence>

              </div>

            ))}

          </div>

        </div>

      </section>

      {/* ================= FINAL CTA ================= */}

      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">

        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-slate-950 via-teal-950 to-teal-700 px-6 py-16 text-center text-white md:px-12 md:py-24">

          {/* DECORATIVE BACKGROUND */}

          <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full border border-white/10" />

          <div className="pointer-events-none absolute -bottom-40 -right-20 h-96 w-96 rounded-full border border-white/10" />

          <div className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-400/10 blur-[100px]" />

          <div className="relative z-10">

            {/* ================= CLINIQ CTA LOGO ================= */}

            <motion.div
              whileHover={
                reduceMotion
                  ? undefined
                  : { scale: 1.05, rotate: 4 }
              }
              className="relative mx-auto mb-6 flex w-fit items-center justify-center"
            >

              <div className="absolute -inset-2 rounded-[28px] border border-white/20" />

              <BrandIcon size="large" />

            </motion.div>

            <p className="mb-5 text-3xl font-extrabold tracking-tight">

              Clini<span className="text-teal-300">Q</span>

            </p>

            <h2 className="mx-auto max-w-3xl text-3xl font-bold tracking-tight md:text-5xl">

              Discover a smarter way to analyze clinical documents.

            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-teal-100/80 md:text-base">

              Start your journey with CliniQ and explore
              the power of Natural Language Processing
              to turn clinical information into structured,
              meaningful insights.

            </p>

            <div className="mt-9 flex flex-wrap justify-center gap-3">

              <Link
                href="/signup"
                className="inline-flex items-center gap-3 rounded-xl bg-white px-7 py-4 text-sm font-bold text-teal-800 transition-all hover:-translate-y-1 hover:bg-teal-50"
              >

                Get Started

                <ArrowRight className="h-4 w-4" />

              </Link>

              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-7 py-4 text-sm font-semibold transition-colors hover:bg-white/10"
              >

                Contact Us

              </Link>

            </div>

          </div>

        </div>

      </section>

      {/* ================= PREMIUM CLINIQ FOOTER ================= */}

      <footer className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">

        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-5 lg:px-10">

          {/* ================= FOOTER BRAND ================= */}

          <div className="lg:col-span-2">

            <Link
              href="/"
              aria-label="CliniQ homepage"
              className="group inline-flex items-center gap-3"
            >

              <div className="transition-transform duration-300 group-hover:scale-105">

                <BrandIcon size="medium" />

              </div>

              <div>

                <p className="text-2xl font-extrabold leading-none tracking-tight text-slate-900 dark:text-white">

                  Clini<span className="text-teal-600 dark:text-teal-400">Q</span>

                </p>

                <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">

                  Clinical NLP

                </p>

              </div>

            </Link>

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">

              Improving healthcare delivery through
              NLP-driven clinical documentation, intelligent
              entity extraction and structured clinical
              information.

            </p>

            <div className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-teal-600 dark:text-teal-400">

              <Brain className="h-4 w-4" />

              Healthcare meets Artificial Intelligence

            </div>

          </div>

          {/* ================= PRODUCT LINKS ================= */}

          <FooterGroup
            title="Product"
            links={[
              {
                title: "Features",
                href: "/features",
              },
              {
                title: "Security",
                href: "/security",
              },
              {
                title: "API Documentation",
                href: "/docs",
              },
              {
                title: "Integrations",
                href: "/integrations",
              },
            ]}
          />

          {/* ================= COMPANY LINKS ================= */}

          <FooterGroup
            title="Company"
            links={[
              {
                title: "About Us",
                href: "/about",
              },
              {
                title: "Contact",
                href: "/contact",
              },
              {
                title: "Blog",
                href: "/blog",
              },
            ]}
          />

          {/* ================= LEGAL LINKS ================= */}

          <FooterGroup
            title="Legal"
            links={[
              {
                title: "Privacy Policy",
                href: "/privacy",
              },
              {
                title: "Terms of Service",
                href: "/terms",
              },
              {
                title: "HIPAA Information",
                href: "/hipaa",
              },
            ]}
          />

        </div>

        {/* ================= ACADEMIC DISCLAIMER ================= */}

        <div className="mx-auto max-w-7xl px-6 pb-6 lg:px-10">

          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">

            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />

            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">

              CliniQ is an academic demonstration platform
              for clinical document analysis and healthcare
              information extraction. It is not intended
              for medical diagnosis or clinical decision-making.

            </p>

          </div>

        </div>

        {/* ================= COPYRIGHT FOOTER ================= */}

        <div className="border-t border-slate-200 dark:border-slate-800">

          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-6 text-xs text-slate-500 dark:text-slate-400 lg:px-10">

            <p>

              © {new Date().getFullYear()} CliniQ.
              All rights reserved.

            </p>

            <p className="flex items-center gap-2">

              <Activity className="h-4 w-4 text-teal-500" />

              AI for Modern Healthcare

            </p>

          </div>

        </div>

      </footer>

    </main>
  );
}

/* ================= REUSABLE CLINIQ LOGO ================= */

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

/* ================= REUSABLE SECTION TITLE ================= */

function SectionTitle({
  badge,
  title,
  highlight,
  description,
}: {
  badge: string;
  title: string;
  highlight: string;
  description: string;
}) {
  return (
    <div className="mx-auto max-w-3xl text-center">

      <span className="inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-700 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-400">

        <Sparkles className="h-3.5 w-3.5" />

        {badge}

      </span>

      <h2 className="mt-5 text-3xl font-bold leading-tight tracking-tight md:text-5xl">

        {title}{" "}

        <span className="text-teal-600 dark:text-teal-400">

          {highlight}

        </span>

      </h2>

      <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-slate-500 dark:text-slate-400 md:text-base">

        {description}

      </p>

    </div>
  );
}

/* ================= FOOTER LINKS ================= */

function FooterGroup({
  title,
  links,
}: {
  title: string;
  links: {
    title: string;
    href: string;
  }[];
}) {
  return (
    <div>

      <h3 className="mb-5 text-sm font-bold">

        {title}

      </h3>

      <ul className="space-y-3">

        {links.map((link) => (

          <li key={link.href}>

            <Link
              href={link.href}
              className="inline-flex items-center gap-1.5 text-sm text-slate-500 transition-colors hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400"
            >

              {link.title}

            </Link>

          </li>

        ))}

      </ul>

    </div>
  );
}
