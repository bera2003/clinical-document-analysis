
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  ShieldCheck,
  Shield,
  Lock,
  Database,
  Eye,
  FileText,
  CalendarDays,
  RefreshCw,
  ArrowRight,
  ArrowUpRight,
  Search,
  Printer,
  Copy,
  Check,
  Activity,
  ChevronRight,
  ArrowUp,
  Info,
  UserRound,
  Mail,
  Fingerprint,
  List,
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

/* ================= PRIVACY POLICY DATA ================= */

const LAST_UPDATED = "February 2026";

const introduction =
  "CliniQ (Clinical NLP) is an academic healthcare technology platform designed to support clinical document analysis through natural language processing. This Privacy Policy explains the information that may be collected, how it is used, and the privacy considerations associated with using the platform.";

const responsibleUsage =
  "Use fictional or appropriately de-identified clinical documents unless the platform's security, privacy and regulatory safeguards have been independently verified for your intended use.";

const sections = [
  {
    id: "information-collection",
    title: "Information We Collect",
    icon: Database,
    content:
      "We may collect basic account information, usage information and documents submitted for analysis. This information supports account management, clinical document processing and the operation of platform features.",
  },
  {
    id: "information-usage",
    title: "How We Use Information",
    icon: Eye,
    content:
      "Information is processed to provide clinical document analysis, organize extracted entities, improve application functionality and support account management. We aim to handle information responsibly and do not intend to use personal information for sale to third parties.",
  },
  {
    id: "data-security",
    title: "Data Security",
    icon: Lock,
    content:
      "CliniQ includes account authentication and authenticated workspace access. Additional safeguards, including encryption during transmission and storage, infrastructure protection and security monitoring, depend on deployment configuration and require independent verification before processing sensitive healthcare information.",
  },
  {
    id: "data-retention",
    title: "Data Retention",
    icon: FileText,
    content:
      "Account information and uploaded document records may be retained to provide application functionality. Retention periods, backup procedures and permanent deletion practices depend on the backend implementation and deployment configuration. Users should avoid submitting sensitive information until appropriate data lifecycle safeguards have been verified.",
  },
  {
    id: "policy-updates",
    title: "Policy Updates",
    icon: RefreshCw,
    content:
      "We may update this Privacy Policy periodically to reflect changes in CliniQ, application functionality, information handling practices or relevant privacy requirements.",
  },
];

const privacyPrinciples = [
  {
    icon: UserRound,
    title: "Personal Information",
    description:
      "Understand what information may be collected.",
    href: "#information-collection",
  },
  {
    icon: Fingerprint,
    title: "Responsible Data Use",
    description:
      "Learn how information is used within the platform.",
    href: "#information-usage",
  },
  {
    icon: ShieldCheck,
    title: "Data Protection",
    description:
      "Explore our data protection principles and considerations.",
    href: "#data-security",
  },
  {
    icon: Database,
    title: "Data Lifecycle",
    description:
      "Understand our approach to information retention.",
    href: "#data-retention",
  },
];

/* ================= MAIN PRIVACY PAGE ================= */

export default function Privacy() {
  const reduceMotion = useReducedMotion();

  const [activeSection, setActiveSection] =
    useState("introduction");

  const [search, setSearch] = useState("");
  const [progress, setProgress] = useState(0);

  const [copyStatus, setCopyStatus] = useState<
    "idle" | "copied" | "error"
  >("idle");

  const query = search.trim().toLowerCase();

  const filteredSections = sections.filter((section) =>
    `${section.title} ${section.content}`
      .toLowerCase()
      .includes(query)
  );

  const showIntroduction =
    !query ||
    `Introduction ${introduction}`
      .toLowerCase()
      .includes(query);

  /* ================= READING PROGRESS ================= */

  useEffect(() => {
    const handleScroll = () => {
      const article =
        document.getElementById("privacy-document");

      if (article) {
        const rect = article.getBoundingClientRect();

        const distance = Math.max(
          1,
          rect.height - window.innerHeight + 160
        );

        const percentage =
          ((160 - rect.top) / distance) * 100;

        setProgress(
          Math.min(100, Math.max(0, percentage))
        );
      }

      const ids = [
        "introduction",
        ...sections.map((section) => section.id),
      ];

      let current = "";

      ids.forEach((id) => {
        const element = document.getElementById(id);

        if (
          element &&
          element.getBoundingClientRect().top <= 180
        ) {
          current = id;
        }
      });

      setActiveSection(current);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    window.addEventListener("resize", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [search]);

  /* ================= SECTION NAVIGATION ================= */

  const navigateToSection = (id: string) => {
    setSearch("");
    setActiveSection(id);

    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start",
      });
    });
  };

  /* ================= COPY POLICY ================= */

  const copyPolicy = async () => {
    const policy = [
      "CliniQ | Clinical NLP — Privacy Policy",
      `Last updated: ${LAST_UPDATED}`,
      `Introduction\n${introduction}`,
      ...sections.map(
        (section) =>
          `${section.title}\n${section.content}`
      ),
      `Responsible Platform Usage\n${responsibleUsage}`,
    ].join("\n\n");

    try {
      await navigator.clipboard.writeText(policy);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  };

  /* ================= PRINT POLICY ================= */

  const printPolicy = () => {
    setSearch("");

    requestAnimationFrame(() => {
      requestAnimationFrame(() => window.print());
    });
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white print:bg-white print:text-black">

      {/* ================= READING PROGRESS ================= */}

      <div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-[60] h-1 bg-transparent print:hidden"
      >
        <div
          className="h-full bg-gradient-to-r from-teal-500 to-cyan-400"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* ================= HERO SECTION ================= */}

      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 px-6 py-20 text-white lg:py-24 print:hidden">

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
              : { x: [0, 40, 0], y: [0, 25, 0] }
          }
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="pointer-events-none absolute -left-24 top-0 h-96 w-96 rounded-full bg-teal-500/20 blur-[120px]"
        />

        <div className="pointer-events-none absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-cyan-500/15 blur-[120px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.2fr_0.8fr]">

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

              <span>Legal</span>

              <ChevronRight className="h-3.5 w-3.5" />

              <span className="text-teal-300">
                Privacy Policy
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
                  Clini
                  <span className="text-teal-300">
                    Q
                  </span>
                </p>

                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-teal-100/70">
                  Clinical NLP
                </p>
              </div>

            </Link>

            <div className="mb-6 flex w-fit items-center gap-2 rounded-full border border-teal-300/20 bg-teal-400/10 px-4 py-2 text-xs font-semibold tracking-wide text-teal-200">
              <ShieldCheck className="h-4 w-4" />
              PRIVACY & DATA PROTECTION
            </div>

            <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-6xl lg:text-7xl">

              Your privacy.

              <span className="mt-2 block bg-gradient-to-r from-teal-300 to-cyan-300 bg-clip-text text-transparent">
                Our responsibility.
              </span>

            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-teal-100/70 sm:text-lg">
              Understand how CliniQ collects, uses and handles
              information when you interact with our clinical
              document analysis platform.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">

              <button
                type="button"
                onClick={() =>
                  navigateToSection("introduction")
                }
                className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-teal-500/20 transition-all hover:brightness-110"
              >
                Read Privacy Policy

                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />

              </button>

              <Link
                href="/security"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-4 text-sm font-semibold transition-colors hover:bg-white/10"
              >
                <Shield className="h-4 w-4" />
                Security Information
              </Link>

            </div>

            <div className="mt-8 flex items-center gap-2 text-sm text-teal-100/60">

              <CalendarDays className="h-4 w-4 text-teal-300" />

              Last updated: {LAST_UPDATED}

            </div>

          </motion.div>

          <PrivacyIllustration />

        </div>
      </section>

      {/* ================= PRIVACY OVERVIEW ================= */}

      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 print:hidden">

        <div className="mx-auto grid max-w-7xl gap-5 px-6 py-8 sm:grid-cols-2 lg:grid-cols-4">

          {privacyPrinciples.map((item) => (

            <button
              key={item.title}
              type="button"
              onClick={() =>
                navigateToSection(item.href.slice(1))
              }
              className="group flex items-start gap-3 rounded-2xl p-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800"
            >

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400">
                <item.icon className="h-6 w-6" />
              </div>

              <div>

                <h3 className="text-sm font-bold group-hover:text-teal-600 dark:group-hover:text-teal-400">
                  {item.title}
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {item.description}
                </p>

              </div>

            </button>

          ))}

        </div>

      </section>

      {/* ================= MAIN LEGAL DOCUMENT ================= */}

      <section className="mx-auto grid max-w-7xl items-start gap-8 px-6 py-16 lg:grid-cols-[280px_minmax(0,1fr)] lg:py-20 print:block print:p-0">

        {/* ================= STICKY SIDEBAR ================= */}

        <aside className="space-y-5 lg:sticky lg:top-24 print:hidden">

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">

            {/* SIDEBAR BRAND */}

            <div className="mb-5 flex items-center gap-3 border-b border-slate-200 pb-5 dark:border-slate-800">

              <BrandIcon size="medium" />

              <div>

                <p className="text-lg font-bold tracking-tight">
                  Clini
                  <span className="text-teal-600 dark:text-teal-400">
                    Q
                  </span>
                </p>

                <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                  Clinical NLP
                </p>

              </div>

            </div>

            <div className="mb-4 flex items-center gap-2">

              <List className="h-4 w-4 text-teal-500" />

              <h2 className="text-sm font-bold">
                Table of Contents
              </h2>

            </div>

            <nav
              aria-label="Privacy policy sections"
              className="space-y-1"
            >

              {[
                {
                  id: "introduction",
                  title: "Introduction",
                  icon: Info,
                },
                ...sections,
              ].map((section, index) => (

                <button
                  key={section.id}
                  type="button"
                  aria-current={
                    activeSection === section.id
                      ? "location"
                      : undefined
                  }
                  onClick={() =>
                    navigateToSection(section.id)
                  }
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-medium transition-colors ${
                    activeSection === section.id
                      ? "bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-400"
                      : "text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800"
                  }`}
                >

                  <section.icon className="h-4 w-4 shrink-0" />

                  <span className="flex-1">
                    {index + 1}. {section.title}
                  </span>

                  {activeSection === section.id && (
                    <ChevronRight className="h-4 w-4 shrink-0" />
                  )}

                </button>

              ))}

            </nav>

            {/* READING PROGRESS */}

            <div className="mt-5 border-t border-slate-200 pt-5 dark:border-slate-800">

              <div className="mb-2 flex justify-between text-xs text-slate-500 dark:text-slate-400">

                <span>Reading progress</span>

                <span>{Math.round(progress)}%</span>

              </div>

              <div
                role="progressbar"
                aria-label="Policy reading progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress)}
                className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
              >

                <div
                  className="h-full rounded-full bg-gradient-to-r from-teal-500 to-cyan-500 transition-all motion-reduce:transition-none"
                  style={{ width: `${progress}%` }}
                />

              </div>
            </div>
          </div>

          {/* ================= DOCUMENT ACTIONS ================= */}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">

            <h3 className="mb-4 text-sm font-bold">
              Document Actions
            </h3>

            <button
              type="button"
              onClick={printPolicy}
              className="mb-3 flex w-full items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium transition-colors hover:border-teal-400 dark:border-slate-700"
            >
              <Printer className="h-4 w-4 text-teal-500" />
              Print Policy
            </button>

            <button
              type="button"
              onClick={copyPolicy}
              className="flex w-full items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium transition-colors hover:border-teal-400 dark:border-slate-700"
            >

              {copyStatus === "copied" ? (
                <Check className="h-4 w-4 text-teal-500" />
              ) : (
                <Copy className="h-4 w-4 text-teal-500" />
              )}

              {copyStatus === "copied"
                ? "Policy Copied"
                : "Copy Policy"}

            </button>

            {copyStatus === "copied" && (
              <p
                role="status"
                className="mt-3 text-xs text-teal-600 dark:text-teal-400"
              >
                Privacy policy copied to clipboard.
              </p>
            )}

            {copyStatus === "error" && (
              <p
                role="status"
                className="mt-3 text-xs text-rose-500"
              >
                Unable to copy. Please select the policy text manually.
              </p>
            )}

          </div>

          {/* ================= SUPPORT CARD ================= */}

          <div className="rounded-2xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-800 p-6 text-white">

            <div className="mb-5 flex items-center gap-3">

              <BrandIcon size="small" />

              <p className="text-sm font-bold">
                Clini<span className="text-teal-300">Q</span>{" "}
                Support
              </p>

            </div>

            <h3 className="font-bold">
              Privacy Questions?
            </h3>

            <p className="mt-3 text-xs leading-relaxed text-teal-100/70">
              Contact us if you have questions about this policy
              or how information is handled.
            </p>

            <Link
              href="/contact"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-teal-300"
            >
              Contact Us
              <ArrowUpRight className="h-4 w-4" />
            </Link>

          </div>

        </aside>

        {/* ================= POLICY CONTENT ================= */}

        <article
          id="privacy-document"
          className="min-w-0 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-10 print:border-0 print:bg-white print:p-0 print:shadow-none"
        >

          <div className="border-b border-slate-200 pb-8 dark:border-slate-800 print:border-gray-300">

            {/* DOCUMENT BRAND HEADER */}

            <div className="mb-7 flex items-center gap-4">

              <BrandIcon size="large" />

              <div>

                <p className="text-3xl font-bold tracking-tight print:text-black">
                  Clini
                  <span className="text-teal-600 dark:text-teal-400 print:text-black">
                    Q
                  </span>
                </p>

                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400 print:text-gray-600">
                  Clinical NLP
                </p>

                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 print:text-gray-600">
                  Healthcare Intelligence Platform
                </p>

              </div>

            </div>

            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-400 print:text-black">
              Legal Documentation
            </p>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl print:text-black">
              Privacy Policy
            </h2>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 print:text-gray-600">

              <span className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4" />

                Last updated: {LAST_UPDATED}
              </span>

              <span className="flex items-center gap-2">

                <FileText className="h-4 w-4" />

                {sections.length + 1} Sections

              </span>

            </div>

            {/* POLICY SEARCH */}

            <div className="relative mt-7 print:hidden">

              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

              <input
                type="search"
                aria-label="Search privacy policy"
                placeholder="Search this privacy policy..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 dark:border-slate-700 dark:bg-slate-950"
              />

            </div>

            {query && (

              <p
                aria-live="polite"
                className="mt-3 text-xs text-slate-500 dark:text-slate-400 print:hidden"
              >
                {filteredSections.length +
                  Number(showIntroduction)}{" "}
                matching sections
              </p>

            )}

          </div>

          {/* ================= INTRODUCTION ================= */}

          {showIntroduction && (

            <section
              id="introduction"
              className="scroll-mt-28 py-9"
            >

              <div className="mb-5 flex items-center gap-4">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400 print:hidden">

                  <Info className="h-6 w-6" />

                </div>

                <div>

                  <p className="text-[10px] font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-400 print:text-gray-600">
                    Section 01
                  </p>

                  <h3 className="mt-1 text-xl font-bold sm:text-2xl print:text-black">
                    Introduction
                  </h3>

                </div>

              </div>

              <p className="text-sm leading-8 text-slate-600 dark:text-slate-300 sm:text-base print:text-black">
                {introduction}
              </p>

            </section>

          )}

          {/* ================= POLICY SECTIONS ================= */}

          {filteredSections.map((section) => (

            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-28 border-t border-slate-200 py-9 dark:border-slate-800 print:break-inside-avoid print:border-gray-300"
            >

              <div className="mb-5 flex items-center gap-4">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400 print:hidden">

                  <section.icon className="h-6 w-6" />

                </div>

                <div>

                  <p className="text-[10px] font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-400 print:text-gray-600">

                    Section{" "}
                    {String(
                      sections.indexOf(section) + 2
                    ).padStart(2, "0")}

                  </p>

                  <h3 className="mt-1 text-xl font-bold sm:text-2xl print:text-black">
                    {section.title}
                  </h3>

                </div>

              </div>

              <p className="text-sm leading-8 text-slate-600 dark:text-slate-300 sm:text-base print:text-black">
                {section.content}
              </p>

            </section>

          ))}

          {/* ================= EMPTY SEARCH STATE ================= */}

          {!showIntroduction &&
            filteredSections.length === 0 && (

              <div className="py-16 text-center print:hidden">

                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400">

                  <Search className="h-8 w-8" />

                </div>

                <h3 className="text-lg font-bold">
                  No matching sections
                </h3>

                <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                  Try searching with a different keyword.
                </p>

                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="mt-5 rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
                >
                  Clear Search
                </button>

              </div>

            )}

          {/* ================= RESPONSIBLE USAGE NOTICE ================= */}

          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-900 dark:bg-amber-950/30 print:break-inside-avoid print:border-gray-300 print:bg-white">

            <div className="flex items-start gap-3">

              <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400 print:hidden" />

              <div>

                <h3 className="text-sm font-bold text-amber-800 dark:text-amber-300 print:text-black">
                  Responsible Platform Usage
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-amber-700 dark:text-amber-400 print:text-black">
                  {responsibleUsage}
                </p>

              </div>

            </div>
          </div>

          {/* DOCUMENT FOOTER */}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 dark:border-slate-800 print:border-gray-300">

            <p className="text-xs text-slate-500 dark:text-slate-400 print:text-gray-600">
              CliniQ | Clinical NLP — Privacy Policy
            </p>

            <button
              type="button"
              onClick={() =>
                navigateToSection("introduction")
              }
              className="inline-flex items-center gap-2 text-sm font-semibold text-teal-600 dark:text-teal-400 print:hidden"
            >
              <ArrowUp className="h-4 w-4" />
              Back to Introduction
            </button>

          </div>

        </article>

      </section>

      {/* ================= RELATED LEGAL RESOURCES ================= */}

      <section className="border-y border-slate-200 bg-white px-6 py-16 dark:border-slate-800 dark:bg-slate-900/50 print:hidden">

        <div className="mx-auto max-w-7xl">

          <div className="mb-10 text-center">

            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-400">
              CliniQ Legal Resources
            </p>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Transparency through information
            </h2>

            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              Explore additional information about platform usage,
              security and healthcare privacy.
            </p>

          </div>

          <div className="grid gap-6 md:grid-cols-3">

            {[
              {
                icon: FileText,
                title: "Terms of Service",
                description:
                  "Understand the terms governing your use of CliniQ.",
                href: "/terms",
              },
              {
                icon: ShieldCheck,
                title: "Security Information",
                description:
                  "Explore platform security features and protection considerations.",
                href: "/security",
              },
              {
                icon: Lock,
                title: "HIPAA Information",
                description:
                  "Learn about healthcare privacy and regulatory considerations.",
                href: "/hipaa",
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
                  {item.description}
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

      {/* ================= CONTACT CTA ================= */}

      <section className="px-6 py-16 print:hidden">

        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-700 px-6 py-14 text-center text-white">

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

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Have questions about your privacy?
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-teal-100/70">
              Get in touch with the CliniQ team to discuss
              privacy concerns, information handling questions
              or responsible platform usage.
            </p>

            <Link
              href="/contact"
              className="group mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 text-sm font-bold text-teal-800 transition-colors hover:bg-teal-50"
            >
              <Mail className="h-4 w-4" />

              Contact Us

              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />

            </Link>

          </div>

        </div>

      </section>

      <PageFooter />

      {/* ================= BACK TO TOP ================= */}

      {progress > 20 && (

        <button
          type="button"
          aria-label="Back to top"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: reduceMotion ? "auto" : "smooth",
            })
          }
          className="fixed bottom-6 right-6 z-40 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-xl shadow-teal-500/20 transition-colors hover:bg-teal-700 print:hidden"
        >

          <ArrowUp className="h-5 w-5" />

        </button>

      )}

      {/* ================= PRINT STYLES ================= */}

      <style jsx global>{`
        @media print {
          header,
          nav,
          footer,
          aside {
            display: none !important;
          }

          html,
          body {
            background: white !important;
            color: black !important;
          }

          #privacy-document {
            color: black !important;
            background: white !important;
            box-shadow: none !important;
          }

          #privacy-document h2,
          #privacy-document h3 {
            color: black !important;
          }
        }
      `}</style>

    </main>
  );
}

/* ================= PRIVACY ILLUSTRATION ================= */

function PrivacyIllustration() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative mx-auto w-full max-w-[380px]">

      <div
        aria-hidden="true"
        className="relative aspect-square w-full"
      >

        <div className="absolute inset-12 rounded-full bg-teal-500/20 blur-[70px]" />

        <motion.div
          animate={
            reduceMotion ? undefined : { rotate: 360 }
          }
          transition={{
            duration: 35,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute inset-[10%] rounded-full border border-dashed border-teal-300/25"
        />

        <div className="absolute inset-[20%] rounded-full border border-teal-300/20" />

        <div className="absolute inset-[30%] rounded-full border border-teal-300/20" />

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
            className="relative flex h-36 w-36 flex-col items-center justify-center rounded-3xl border border-teal-300/30 bg-gradient-to-br from-teal-500/20 to-teal-800 shadow-2xl shadow-teal-500/30 backdrop-blur-xl"
          >

            <BrandIcon size="large" />

            <p className="mt-3 text-sm font-bold tracking-tight">
              Clini<span className="text-teal-300">Q</span>
            </p>

            <div className="absolute -bottom-3 -right-3 flex h-12 w-12 items-center justify-center rounded-xl border border-teal-300/30 bg-slate-900 shadow-lg">

              <Lock className="h-6 w-6 text-teal-300" />

            </div>

          </motion.div>

        </div>

        {[
          {
            icon: Fingerprint,
            label: "Identity",
            position: "left-1/2 top-[8%]",
          },
          {
            icon: Database,
            label: "Data",
            position: "left-[90%] top-1/2",
          },
          {
            icon: Eye,
            label: "Privacy",
            position: "left-1/2 top-[92%]",
          },
          {
            icon: FileText,
            label: "Policy",
            position: "left-[10%] top-1/2",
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
                duration: 3 + index * 0.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="flex h-16 w-16 flex-col items-center justify-center rounded-2xl border border-teal-300/20 bg-slate-900/90 shadow-xl backdrop-blur-xl sm:h-20 sm:w-20"
            >

              <item.icon className="h-6 w-6 text-teal-300" />

              <span className="mt-2 text-[10px] text-teal-100/70">
                {item.label}
              </span>

            </motion.div>

          </div>

        ))}

      </div>

      <div className="relative mt-8 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-400/15">

          <ShieldCheck className="h-6 w-6 text-teal-300" />

        </div>

        <div>

          <p className="text-sm font-semibold">
            CliniQ Privacy Principles
          </p>

          <p className="mt-1 text-xs text-teal-100/60">
            Responsible information handling
          </p>

        </div>

      </div>

      <p className="mt-3 text-center text-[10px] text-teal-100/50">
        Conceptual privacy illustration
      </p>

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
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 print:hidden">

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
