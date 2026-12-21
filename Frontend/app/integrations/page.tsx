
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
  Hospital,
  Building2,
  Cloud,
  BarChart3,
  Video,
  Fingerprint,
  Code2,
  Database,
  Brain,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  CheckCircle2,
  Search,
  Layers,
  Workflow,
  Network,
  ShieldCheck,
  UploadCloud,
  Activity,
  Mail,
  Info,
  Zap,
  Terminal,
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

/* ================= INTEGRATION DATA ================= */

const integrations = [
  {
    name: "EHR & FHIR Integration",
    category: "Healthcare",
    icon: Hospital,
    status: "Demonstration available",
    available: true,
    description:
      "Explore electronic health records through the CliniQ FHIR-based healthcare integration demonstration.",
    points: [
      "FHIR server connectivity",
      "Sample patient record exploration",
      "Structured clinical record import",
    ],
    detail:
      "CliniQ includes a FHIR-based demonstration for exploring sample healthcare records and importing supported clinical information. Production EHR connectivity requires additional authorization, validation and verified security safeguards.",
    href: "/dashboard/ehr",
  },
  {
    name: "Hospital Management Systems",
    category: "Healthcare",
    icon: Building2,
    status: "Potential integration",
    available: false,
    description:
      "Extend clinical document analysis into hospital administration and information management workflows.",
    points: [
      "Document management",
      "Administrative workflows",
      "Structured information",
    ],
    detail:
      "Hospital management integration requires additional backend connectors and system-specific configuration.",
  },
  {
    name: "Cloud Storage Platforms",
    category: "Infrastructure",
    icon: Cloud,
    status: "Potential integration",
    available: false,
    description:
      "Explore future connectivity with cloud-based clinical document storage platforms.",
    points: [
      "Document import",
      "Storage connectivity",
      "Cloud workflows",
    ],
    detail:
      "Direct cloud storage synchronization is not established. External storage connectors would require additional implementation.",
  },
  {
    name: "Clinical Analytics",
    category: "Analytics",
    icon: BarChart3,
    status: "Platform capability",
    available: true,
    description:
      "Explore extracted clinical entities and document processing statistics within your CliniQ dashboard.",
    points: [
      "Entity distribution",
      "Processing statistics",
      "Clinical dashboard",
    ],
    detail:
      "The existing analytics dashboard uses clinical entity and dashboard statistics endpoints. External analytics integrations are not implied.",
    href: "/dashboard/analytics",
  },
  {
    name: "Telehealth Solutions",
    category: "Healthcare",
    icon: Video,
    status: "Potential integration",
    available: false,
    description:
      "Explore how clinical NLP could support documentation workflows for virtual healthcare consultations.",
    points: [
      "Consultation notes",
      "Clinical documentation",
      "Virtual care workflows",
    ],
    detail:
      "Direct telehealth platform connectivity and automated consultation transcription require additional development.",
  },
  {
    name: "Google Authentication",
    category: "Authentication",
    icon: Fingerprint,
    status: "Existing sign-in",
    available: true,
    description:
      "Access CliniQ using the existing Google sign-in option.",
    points: [
      "Google sign-in",
      "Account authentication",
      "Clinical workspace navigation",
    ],
    detail:
      "CliniQ includes NextAuth-based Google sign-in alongside its account-based authentication workflow. Production authentication controls require independent security verification.",
    href: "/login",
  },
  {
    name: "REST API",
    category: "Developer",
    icon: Code2,
    status: "Existing API",
    available: true,
    description:
      "Explore the application endpoints for authentication, document processing and clinical entity retrieval.",
    points: [
      "FastAPI backend",
      "JSON responses",
      "Bearer token requests",
    ],
    detail:
      "The developer documentation describes API requests used by CliniQ. Availability depends on the backend configuration.",
    href: "/docs",
  },
  {
    name: "MySQL Database",
    category: "Infrastructure",
    icon: Database,
    status: "Existing architecture",
    available: true,
    description:
      "The application architecture uses relational data storage for account and clinical document information.",
    points: [
      "Relational data storage",
      "Document records",
      "Account information",
    ],
    detail:
      "Database access is managed by the backend. This page does not provide direct database access or expose credentials.",
  },
  {
    name: "NLP Processing Engine",
    category: "Developer",
    icon: Brain,
    status: "Platform capability",
    available: true,
    description:
      "Transform unstructured clinical documents into structured entities using natural language processing.",
    points: [
      "Entity extraction",
      "Clinical text processing",
      "Structured results",
    ],
    detail:
      "The CliniQ NLP pipeline processes uploaded clinical documents and makes extracted information available through the application.",
    href: "/dashboard/entities",
  },
];

const categories = [
  "All",
  "Healthcare",
  "Infrastructure",
  "Analytics",
  "Authentication",
  "Developer",
];

/* ================= WORKFLOW DATA ================= */

const workflowSteps = [
  {
    icon: UploadCloud,
    title: "Document Input",
    description:
      "Upload a supported clinical document through the CliniQ workspace.",
    technology: "Document Upload",
    endpoint: "POST /upload",
  },
  {
    icon: Brain,
    title: "NLP Processing",
    description:
      "The backend processes clinical text and identifies supported entities using natural language processing.",
    technology: "Python + spaCy",
    endpoint: "Backend NLP Pipeline",
  },
  {
    icon: Database,
    title: "Structured Data",
    description:
      "Processed document information and extracted entities are managed by the existing backend and database.",
    technology: "FastAPI + MySQL",
    endpoint: "GET /api/entities",
  },
  {
    icon: BarChart3,
    title: "Clinical Insights",
    description:
      "The frontend presents available extracted information, document statistics and processing activity.",
    technology: "Next.js + React",
    endpoint: "GET /api/dashboard/stats",
  },
];

/* ================= TECHNOLOGY STACK ================= */

const technologies = [
  {
    name: "Next.js",
    short: "N",
    category: "Frontend",
    description: "Application framework",
    color: "bg-slate-950 text-white dark:bg-white dark:text-slate-950",
  },
  {
    name: "React",
    short: "R",
    category: "Frontend",
    description: "Interactive interfaces",
    color: "bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-400",
  },
  {
    name: "TypeScript",
    short: "TS",
    category: "Frontend",
    description: "Type-safe development",
    color: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400",
  },
  {
    name: "Tailwind CSS",
    short: "TW",
    category: "Design",
    description: "Responsive styling",
    color: "bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-400",
  },
  {
    name: "FastAPI",
    short: "FA",
    category: "Backend",
    description: "REST API framework",
    color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400",
  },
  {
    name: "Python",
    short: "PY",
    category: "Backend",
    description: "Processing logic",
    color: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400",
  },
  {
    name: "spaCy",
    short: "SP",
    category: "Artificial Intelligence",
    description: "NLP processing",
    color: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-400",
  },
  {
    name: "MySQL",
    short: "SQL",
    category: "Database",
    description: "Relational data storage",
    color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-400",
  },
];

/* ================= API REFERENCES ================= */

const apiReferences = [
  {
    method: "POST",
    path: "/auth/login",
    label: "Account authentication",
  },
  {
    method: "POST",
    path: "/auth/google-login",
    label: "Google sign-in workflow",
  },
  {
    method: "POST",
    path: "/upload",
    label: "Document processing",
  },
  {
    method: "GET",
    path: "/api/entities",
    label: "Extracted entities",
  },
  {
    method: "GET",
    path: "/api/dashboard/stats",
    label: "Dashboard statistics",
  },
];

/* ================= FAQ DATA ================= */

const faqs = [
  {
    question: "How does CliniQ process clinical documents?",
    answer:
      "Users upload clinical documents through the existing workspace. The backend processes document text and makes available extracted entities and processing statistics through the application.",
  },
  {
    question: "Does CliniQ support EHR integration?",
    answer:
      "CliniQ includes a FHIR-based EHR demonstration for exploring sample patient records and importing supported clinical information. Production integration with external healthcare systems requires additional authorization, validation and verified security safeguards.",
  },
  {
    question: "Does CliniQ support API access?",
    answer:
      "The application uses REST API endpoints for authentication, document uploads, entity extraction results and dashboard statistics. Explore the Documentation page for request examples.",
  },
  {
    question: "Can I sign in using Google?",
    answer:
      "The existing CliniQ login page includes a Google sign-in option using NextAuth and the configured authentication workflow.",
  },
  {
    question: "Can I connect external cloud storage?",
    answer:
      "Direct cloud storage synchronization is not currently established. It would require additional integration development and appropriate storage permissions.",
  },
  {
    question: "Can I connect a real hospital EHR system?",
    answer:
      "The current EHR integration is intended for academic and demonstration purposes. It is not a verified production hospital integration.",
  },
  {
    question: "How can I request a new integration?",
    answer:
      "Use the Contact page to describe your integration requirements. Avoid including passwords, access tokens or identifiable patient information.",
  },
];

/* ================= MAIN INTEGRATIONS PAGE ================= */

export default function Integrations() {
  const reduceMotion = useReducedMotion();

  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);

  const filteredIntegrations = integrations.filter((item) => {
    const query = search.trim().toLowerCase();

    return (
      (category === "All" || item.category === category) &&
      (!availableOnly || item.available) &&
      `${item.name} ${item.description} ${item.category} ${item.points.join(" ")}`
        .toLowerCase()
        .includes(query)
    );
  });

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setAvailableOnly(false);
  };

  return (
    <main className="min-h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">

      {/* ================= HERO SECTION ================= */}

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
          animate={
            reduceMotion
              ? undefined
              : { x: [0, 60, 0], y: [0, 30, 0] }
          }
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-teal-500/20 blur-[120px]"
        />

        <div className="pointer-events-none absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-cyan-500/15 blur-[120px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">

          <motion.div
            initial={{
              opacity: reduceMotion ? 1 : 0,
              y: reduceMotion ? 0 : 20,
            }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.6,
            }}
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

              <Network className="h-4 w-4" />

              CONNECTED HEALTHCARE

            </div>

            <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-6xl lg:text-7xl">

              Intelligence without boundaries.

              <span className="mt-3 block bg-gradient-to-r from-teal-300 via-cyan-300 to-emerald-200 bg-clip-text text-transparent">

                Connected clinical workflows.

              </span>

            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-teal-100/70 sm:text-lg">

              Discover the CliniQ technology ecosystem,
              FHIR-based healthcare demonstrations, existing
              application capabilities and opportunities for
              connected clinical documentation workflows.

            </p>

            <div className="mt-8 flex flex-wrap gap-4">

              <a
                href="#integrations"
                className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 px-6 py-4 text-sm font-semibold text-white shadow-xl shadow-teal-500/20 transition-all hover:-translate-y-1 motion-reduce:transform-none"
              >

                Explore Integrations

                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />

              </a>

              <Link
                href="/docs"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-4 text-sm font-semibold transition-colors hover:bg-white/10"
              >

                <Code2 className="h-4 w-4" />

                API Documentation

              </Link>

            </div>

            <div className="mt-8 flex flex-wrap gap-5 text-xs text-teal-100/70">

              {[
                "REST Architecture",
                "Clinical NLP",
                "FHIR Demonstration",
              ].map((item) => (

                <span
                  key={item}
                  className="flex items-center gap-2"
                >

                  <CheckCircle2 className="h-4 w-4 text-teal-300" />

                  {item}

                </span>

              ))}

            </div>

          </motion.div>

          <IntegrationIllustration />

        </div>
      </section>

      {/* ================= CAPABILITY STRIP ================= */}

      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">

        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-8 lg:grid-cols-4">

          {[
            {
              icon: Code2,
              title: "REST API",
              desc: "Application connectivity",
            },
            {
              icon: Brain,
              title: "NLP Engine",
              desc: "Intelligent processing",
            },
            {
              icon: Hospital,
              title: "FHIR Integration",
              desc: "Healthcare demonstration",
            },
            {
              icon: Fingerprint,
              title: "Google Auth",
              desc: "Account authentication",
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

      {/* ================= INTEGRATION DIRECTORY ================= */}

      <section
        id="integrations"
        className="mx-auto max-w-7xl scroll-mt-24 px-6 py-20 lg:py-24"
      >

        <SectionHeading
          label="Integration Ecosystem"
          title="Connect with intelligent healthcare"
          description="Explore CliniQ's existing capabilities, demonstration integrations and future connectivity opportunities."
        />

        {/* SEARCH AND AVAILABILITY FILTER */}

        <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">

          <div className="relative w-full max-w-md">

            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

            <input
              type="search"
              aria-label="Search integrations"
              placeholder="Search integrations..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-sm outline-none transition-all focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 dark:border-slate-800 dark:bg-slate-900"
            />

          </div>

          <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-300">

            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(event) =>
                setAvailableOnly(event.target.checked)
              }
              className="h-4 w-4 accent-teal-600"
            />

            Existing capabilities only

          </label>

        </div>

        {/* CATEGORY FILTERS */}

        <div className="mb-7 flex flex-wrap gap-2">

          {categories.map((item) => (

            <button
              key={item}
              type="button"
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
              className={`rounded-full border px-5 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                category === item
                  ? "border-teal-600 bg-teal-600 text-white shadow-md shadow-teal-500/15"
                  : "border-slate-200 bg-white text-slate-500 hover:border-teal-300 hover:text-teal-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
              }`}
            >

              {item === "All"
                ? "All Integrations"
                : item}

            </button>

          ))}

        </div>

        <p
          role="status"
          className="mb-5 text-sm text-slate-500 dark:text-slate-400"
        >

          Showing {filteredIntegrations.length} of{" "}
          {integrations.length} integration areas

        </p>

        {/* INTEGRATION CARDS */}

        <motion.div
          layout={!reduceMotion}
          className="relative grid items-start gap-6 md:grid-cols-2 lg:grid-cols-3"
        >

          <AnimatePresence>

            {filteredIntegrations.map((item) => (

              <IntegrationCard
                key={item.name}
                item={item}
              />

            ))}

          </AnimatePresence>

        </motion.div>

        {/* EMPTY STATE */}

        {filteredIntegrations.length === 0 && (

          <div className="rounded-3xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700 sm:p-12">

            <div className="mx-auto mb-5 flex justify-center">

              <BrandIcon size="large" />

            </div>

            <Search className="mx-auto mb-4 h-7 w-7 text-slate-400" />

            <h3 className="text-lg font-bold">

              No integrations found

            </h3>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">

              Try a different search term or category.

            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
            >

              Clear Filters

            </button>

          </div>

        )}

      </section>

      {/* ================= INTERACTIVE WORKFLOW ================= */}

      <section className="border-y border-slate-200 bg-white px-6 py-20 dark:border-slate-800 dark:bg-slate-900/50">

        <div className="mx-auto max-w-7xl">

          <SectionHeading
            label="System Architecture"
            title="From clinical documents to intelligent insights"
            description="Explore how the CliniQ frontend, backend, NLP engine and database work together."
          />

          <IntegrationWorkflow />

        </div>
      </section>

      {/* ================= DEVELOPER CONNECTIVITY ================= */}

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:py-24">

        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-800 p-7 text-white sm:p-10">

          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-cyan-400/15 blur-[90px]" />

          {/* DEVELOPER CARD BRANDING */}

          <div className="relative mb-7 flex items-center gap-3 border-b border-white/10 pb-6">

            <BrandIcon size="medium" />

            <div>

              <h3 className="text-xl font-extrabold tracking-tight">

                Clini<span className="text-teal-300">Q</span>

              </h3>

              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-teal-100/60">

                Developer Platform

              </p>

            </div>

          </div>

          <div className="relative mb-7 flex items-center gap-4">

            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10">

              <Terminal className="h-7 w-7 text-teal-300" />

            </div>

            <div>

              <h3 className="text-lg font-bold">

                Developer Connectivity

              </h3>

              <p className="mt-1 text-xs text-teal-100/60">

                Application endpoint references

              </p>

            </div>
          </div>

          {/* API ENDPOINTS */}

          <div className="relative space-y-3">

            {apiReferences.map((api) => (

              <div
                key={api.path}
                className="rounded-xl border border-white/10 bg-white/5 p-4"
              >

                <div className="flex flex-wrap items-center gap-3">

                  <span
                    className={`rounded-md px-2.5 py-1.5 text-[10px] font-bold ${
                      api.method === "GET"
                        ? "bg-cyan-400/15 text-cyan-300"
                        : "bg-emerald-400/15 text-emerald-300"
                    }`}
                  >

                    {api.method}

                  </span>

                  <code className="break-all text-xs text-teal-100 sm:text-sm">

                    {api.path}

                  </code>

                </div>

                <p className="mt-2 text-xs text-teal-100/60">

                  {api.label}

                </p>

              </div>

            ))}

          </div>

          <p className="relative mt-5 flex items-start gap-2 text-[11px] text-teal-100/60">

            <Info className="h-4 w-4 shrink-0" />

            Reference endpoints only. No API requests are
            executed here.

          </p>

        </div>

        <motion.div
          initial={{
            opacity: reduceMotion ? 1 : 0,
            y: reduceMotion ? 0 : 20,
          }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{
            duration: reduceMotion ? 0 : 0.5,
          }}
        >

          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-600 dark:bg-teal-950 dark:text-teal-400">

            <Code2 className="h-4 w-4" />

            Developer Experience

          </div>

          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">

            Built with a connected

            <span className="mt-2 block text-teal-600 dark:text-teal-400">

              application architecture.

            </span>

          </h2>

          <p className="mt-5 text-base leading-relaxed text-slate-500 dark:text-slate-400">

            CliniQ combines a modern frontend with a
            Python-based backend and natural language
            processing engine. Its REST API supports
            communication between application components.

          </p>

          <div className="mt-7 space-y-4">

            {[
              "REST API-based application communication.",
              "Account-based bearer token authentication.",
              "Structured clinical entity information.",
              "Developer request examples and documentation.",
              "FHIR-based healthcare integration demonstration.",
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
            href="/docs"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
          >

            Explore API Documentation

            <ArrowUpRight className="h-4 w-4" />

          </Link>

        </motion.div>

      </section>

      {/* ================= TECHNOLOGY STACK ================= */}

      <section className="border-y border-slate-200 bg-white px-6 py-20 dark:border-slate-800 dark:bg-slate-900/50">

        <div className="mx-auto max-w-7xl">

          <SectionHeading
            label="Powered by Modern Technology"
            title="The technology behind CliniQ"
            description="A modern application stack combining responsive interfaces, backend services, natural language processing and structured data storage."
          />

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">

            {technologies.map((tech) => (

              <motion.div
                key={tech.name}
                whileHover={
                  reduceMotion ? undefined : { y: -5 }
                }
                className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center transition-shadow hover:shadow-lg dark:border-slate-800 dark:bg-slate-950 sm:p-6"
              >

                <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl text-lg font-bold ${tech.color}`}>

                  {tech.short}

                </div>

                <h3 className="text-sm font-bold sm:text-base">

                  {tech.name}

                </h3>

                <p className="mt-2 text-xs font-medium text-teal-600 dark:text-teal-400">

                  {tech.category}

                </p>

                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">

                  {tech.description}

                </p>

              </motion.div>

            ))}

          </div>

        </div>
      </section>

      {/* ================= INTEGRATION BENEFITS ================= */}

      <section className="mx-auto max-w-7xl px-6 py-20">

        <SectionHeading
          label="Connected Workflows"
          title="Designed for intelligent connectivity"
          description="Explore the architectural principles behind the CliniQ clinical documentation platform."
        />

        <div className="grid gap-6 md:grid-cols-3">

          {[
            {
              icon: Layers,
              title: "Modular Architecture",
              description:
                "Separate frontend, backend, database and NLP processing components support maintainable application development.",
            },
            {
              icon: Workflow,
              title: "Structured Workflows",
              description:
                "Move from document input to extracted clinical information through the existing processing pipeline.",
            },
            {
              icon: ShieldCheck,
              title: "Responsible Connectivity",
              description:
                "External integrations should use appropriate authorization, privacy safeguards and verified security controls.",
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

            </motion.div>

          ))}

        </div>

        {/* INTEGRATION AVAILABILITY NOTICE */}

        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-teal-200 bg-teal-50 p-5 dark:border-teal-900 dark:bg-teal-950/30">

          <Info className="mt-0.5 h-5 w-5 shrink-0 text-teal-600 dark:text-teal-400" />

          <div>

            <h3 className="text-sm font-semibold text-teal-800 dark:text-teal-300">

              Integration availability

            </h3>

            <p className="mt-2 text-sm leading-relaxed text-teal-700 dark:text-teal-400">

              CliniQ distinguishes existing application capabilities,
              demonstration integrations and potential future
              integrations. The FHIR-based EHR demonstration is
              intended for academic use with sample healthcare
              records. Production healthcare systems, cloud storage
              and telehealth integrations require additional
              implementation and verification.

            </p>

          </div>

        </div>
      </section>

      {/* ================= FAQ SECTION ================= */}

      <section className="border-t border-slate-200 bg-white px-6 py-20 dark:border-slate-800 dark:bg-slate-900/50">

        <div className="mx-auto max-w-3xl">

          <SectionHeading
            label="Integration FAQ"
            title="Frequently asked questions"
            description="Learn more about CliniQ connectivity, application capabilities and integration opportunities."
          />

          <IntegrationFAQ />

        </div>
      </section>

      {/* ================= CTA SECTION ================= */}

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

              Build connected healthcare workflows.

            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-teal-100/70 sm:text-base">

              Explore the CliniQ platform, learn about its API
              architecture or discuss your integration
              requirements.

            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-4">

              <Link
                href="/docs"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 text-sm font-bold text-teal-800 transition-colors hover:bg-teal-50"
              >

                <Code2 className="h-4 w-4" />

                View Documentation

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
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={{
        opacity: reduceMotion ? 1 : 0,
        y: reduceMotion ? 0 : 15,
      }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{
        duration: reduceMotion ? 0 : 0.5,
      }}
      className="mx-auto mb-12 max-w-3xl text-center"
    >

      <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-600 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-400">

        <Layers className="h-3.5 w-3.5" />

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

/* ================= ANIMATED INTEGRATION ILLUSTRATION ================= */

function IntegrationIllustration() {
  const reduceMotion = useReducedMotion();

  const nodes = [
    {
      icon: Hospital,
      label: "FHIR / EHR",
      x: 50,
      y: 10,
    },
    {
      icon: Cloud,
      label: "Cloud",
      x: 85,
      y: 30,
    },
    {
      icon: Database,
      label: "Database",
      x: 85,
      y: 72,
    },
    {
      icon: BarChart3,
      label: "Analytics",
      x: 50,
      y: 90,
    },
    {
      icon: Code2,
      label: "REST API",
      x: 15,
      y: 72,
    },
    {
      icon: Fingerprint,
      label: "Identity",
      x: 15,
      y: 30,
    },
  ];

  return (
    <div className="relative mx-auto w-full max-w-[480px]">

      <div
        aria-hidden="true"
        className="relative aspect-square w-full"
      >

        <div className="absolute left-1/2 top-1/2 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-500/20 blur-[70px]" />

        {/* NETWORK CONNECTIONS */}

        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >

          <circle
            cx="50"
            cy="50"
            r="25"
            fill="none"
            stroke="#5eead4"
            strokeWidth="0.2"
            opacity="0.25"
          />

          <circle
            cx="50"
            cy="50"
            r="35"
            fill="none"
            stroke="#5eead4"
            strokeWidth="0.2"
            strokeDasharray="1 1.5"
            opacity="0.3"
          />

          {nodes.map((node) => (

            <g key={node.label}>

              <line
                x1="50"
                y1="50"
                x2={node.x}
                y2={node.y}
                stroke="#5eead4"
                strokeWidth="0.35"
                strokeDasharray="1 1.5"
                opacity="0.45"
              />

              {!reduceMotion && (

                <motion.circle
                  r="0.65"
                  fill="#99f6e4"
                  initial={{
                    cx: node.x,
                    cy: node.y,
                  }}
                  animate={{
                    cx: [node.x, 50],
                    cy: [node.y, 50],
                    opacity: [0, 1, 0],
                  }}
                  transition={{
                    duration: 2.5,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                />

              )}

            </g>

          ))}

        </svg>

        {/* CENTRAL CLINIQ LOGO */}

        <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">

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
            className="flex h-28 w-28 flex-col items-center justify-center rounded-3xl border border-teal-300/40 bg-gradient-to-br from-teal-500/25 to-teal-800/50 shadow-2xl shadow-teal-500/20 backdrop-blur-xl sm:h-36 sm:w-36"
          >

            <BrandIcon size="medium" />

            <span className="mt-2 text-lg font-extrabold tracking-tight text-white sm:text-xl">

              Clini<span className="text-teal-300">Q</span>

            </span>

            <span className="mt-1 text-[8px] font-semibold uppercase tracking-wider text-teal-100/70">

              Clinical NLP

            </span>

          </motion.div>

        </div>

        {/* FLOATING INTEGRATION NODES */}

        {nodes.map((node, index) => (

          <div
            key={node.label}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{
              left: `${node.x}%`,
              top: `${node.y}%`,
            }}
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
              className="flex h-14 w-16 flex-col items-center justify-center rounded-xl border border-teal-300/25 bg-slate-900/90 text-teal-300 shadow-xl backdrop-blur-xl sm:h-20 sm:w-24"
            >

              <node.icon className="h-5 w-5 sm:h-7 sm:w-7" />

              <span className="mt-1.5 text-[9px] font-medium text-teal-100/80 sm:text-[11px]">

                {node.label}

              </span>

            </motion.div>

          </div>

        ))}

      </div>

      {/* NETWORK INFORMATION */}

      <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">

        {[
          { icon: Network, label: "Connectivity" },
          { icon: Zap, label: "Processing" },
          { icon: Layers, label: "Data Flow" },
        ].map((item) => (

          <div
            key={item.label}
            className="flex flex-col items-center gap-2"
          >

            <item.icon className="h-5 w-5 text-teal-300" />

            <span className="text-[10px] text-teal-100/70 sm:text-xs">

              {item.label}

            </span>

          </div>

        ))}

      </div>

      <p className="mt-4 text-center text-[11px] text-teal-100/50">

        CliniQ conceptual integration ecosystem —
        not a live connection monitor

      </p>

    </div>
  );
}

/* ================= INTEGRATION CARD ================= */

function IntegrationCard({
  item,
}: {
  item: (typeof integrations)[number];
}) {
  const [expanded, setExpanded] = useState(false);

  const reduceMotion = useReducedMotion();

  const Icon = item.icon;

  return (
    <motion.article
      layout={!reduceMotion}
      initial={{
        opacity: reduceMotion ? 1 : 0,
        y: reduceMotion ? 0 : 15,
      }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.25,
      }}
      className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
    >

      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-teal-500 to-cyan-500 opacity-0 transition-opacity group-hover:opacity-100" />

      {/* CARD HEADER */}

      <div className="mb-5 flex items-start justify-between gap-3">

        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-teal-100 bg-teal-50 text-teal-600 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-400">

          <Icon className="h-7 w-7" />

        </div>

        <span
          className={`rounded-full px-3 py-1.5 text-center text-[10px] font-semibold ${
            item.available
              ? "bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-400"
              : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
          }`}
        >

          {item.status}

        </span>

      </div>

      <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">

        {item.category}

      </p>

      <h3 className="text-xl font-bold tracking-tight">

        {item.name}

      </h3>

      <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">

        {item.description}

      </p>

      <div className="mt-5 space-y-3">

        {item.points.map((point) => (

          <div
            key={point}
            className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300"
          >

            {item.available ? (

              <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-500" />

            ) : (

              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400"
              />

            )}

            {point}

          </div>

        ))}

      </div>

      {/* EXPAND BUTTON */}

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

      {/* EXPANDED DETAILS */}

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

            <div className="mt-4 rounded-xl bg-slate-50 p-4 dark:bg-slate-950">

              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">

                {item.detail}

              </p>

              {item.href && (

                <Link
                  href={item.href}
                  className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-teal-600 hover:underline dark:text-teal-400"
                >

                  {item.href === "/dashboard/ehr"
                    ? "Explore EHR Demonstration"
                    : "Explore Feature"}

                  <ArrowUpRight className="h-3.5 w-3.5" />

                </Link>

              )}

              {!item.available && (

                <Link
                  href="/contact"
                  className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-teal-600 hover:underline dark:text-teal-400"
                >

                  Discuss Integration

                  <ArrowRight className="h-3.5 w-3.5" />

                </Link>

              )}

            </div>

          </motion.div>

        )}

      </AnimatePresence>

    </motion.article>
  );
}

/* ================= INTERACTIVE DATA WORKFLOW ================= */

function IntegrationWorkflow() {

  const [activeStep, setActiveStep] = useState(0);

  const reduceMotion = useReducedMotion();

  const current = workflowSteps[activeStep];

  const ActiveIcon = current.icon;

  return (
    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950 sm:p-8">

      {/* WORKFLOW BRAND HEADER */}

      <div className="mb-7 flex items-center gap-3">

        <BrandIcon size="medium" />

        <div>

          <h3 className="text-base font-bold">

            Clini
            <span className="text-teal-600 dark:text-teal-400">
              Q
            </span>
            {" "}Architecture

          </h3>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">

            Interactive clinical data workflow

          </p>

        </div>

      </div>

      {/* STEP SELECTOR */}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

        {workflowSteps.map((step, index) => (

          <button
            key={step.title}
            type="button"
            aria-pressed={activeStep === index}
            onClick={() => setActiveStep(index)}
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

              <step.icon className="h-6 w-6" />

            </div>

            <h3 className="text-sm font-bold">

              {step.title}

            </h3>

            <p className="mt-2 text-[10px] text-slate-500 dark:text-slate-400">

              {step.technology}

            </p>

          </button>

        ))}

      </div>

      {/* WORKFLOW PROGRESS */}

      <div className="my-6 grid grid-cols-4 gap-2">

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

      {/* CURRENT STEP */}

      <AnimatePresence mode="wait">

        <motion.div
          key={activeStep}
          initial={{
            opacity: reduceMotion ? 1 : 0,
            x: reduceMotion ? 0 : 10,
          }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 0.2,
          }}
          className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
        >

          <div className="flex flex-wrap items-start gap-5">

            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400">

              <ActiveIcon className="h-8 w-8" />

            </div>

            <div className="min-w-[160px] flex-1">

              <p className="mb-1 text-xs font-semibold text-teal-600 dark:text-teal-400">

                STEP {activeStep + 1} OF {workflowSteps.length}

              </p>

              <h3 className="text-xl font-bold">

                {current.title}

              </h3>

              <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">

                {current.description}

              </p>

              <code className="mt-4 inline-block break-all rounded-lg bg-slate-100 px-3 py-2 text-xs text-teal-700 dark:bg-slate-800 dark:text-teal-300">

                {current.endpoint}

              </code>

            </div>

          </div>

          {/* WORKFLOW NAVIGATION */}

          <div className="mt-6 flex flex-wrap justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">

            <button
              type="button"
              disabled={activeStep === 0}
              onClick={() =>
                setActiveStep(
                  (previous) => Math.max(0, previous - 1)
                )
              }
              className="rounded-xl border border-slate-200 px-5 py-3 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700"
            >

              Previous Step

            </button>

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

          </div>

        </motion.div>

      </AnimatePresence>

      <p className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">

        Interactive architecture overview —
        no live document processing.

      </p>

    </div>
  );
}

/* ================= FAQ ACCORDION ================= */

function IntegrationFAQ() {

  const [openIndex, setOpenIndex] =
    useState<number | null>(0);

  const reduceMotion = useReducedMotion();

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
            aria-controls={`integration-faq-${index}`}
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

          <div id={`integration-faq-${index}`}>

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

          {/* CLINIQ BRAND */}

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
