
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  Scale, ShieldCheck, FileText, Lock, Database,
  Activity, RefreshCw, AlertCircle, CheckCircle2,
  CalendarDays, ArrowRight, ArrowUpRight, ArrowUp,
  Search, Printer, Copy, Check, ChevronRight,
  Stethoscope, Mail, List, BookOpen, Shield,
  Fingerprint, Info,
} from "lucide-react";

const terms = [
  {
    id: "acceptance",
    title: "Acceptance of Terms",
    icon: CheckCircle2,
    description:
      "By accessing Clinical NLP, you agree to these terms. If you do not agree, please discontinue use of the platform.",
  },
  {
    id: "responsible-usage",
    title: "Responsible Platform Usage",
    icon: ShieldCheck,
    description:
      "You agree to use the platform in compliance with applicable laws and avoid misuse, unauthorized access, or disruption.",
  },
  {
    id: "account-security",
    title: "Account Security",
    icon: Lock,
    description:
      "You are responsible for maintaining the confidentiality of your credentials and all activities under your account.",
  },
  {
    id: "data-ownership",
    title: "Data Ownership",
    icon: Database,
    description:
      "Users retain ownership of submitted data. Clinical NLP processes data solely to provide insights and improve services.",
  },
  {
    id: "service-reliability",
    title: "Service Reliability",
    icon: Activity,
    description:
      "We strive for high availability but cannot guarantee uninterrupted service due to maintenance or technical events.",
  },
  {
    id: "limitation-of-liability",
    title: "Limitation of Liability",
    icon: Scale,
    description:
      "Clinical NLP is provided without warranties. We are not liable for indirect or consequential damages.",
  },
  {
    id: "updates",
    title: "Updates to Terms",
    icon: RefreshCw,
    description:
      "We may revise these terms periodically. Continued platform use indicates acceptance of the updated terms.",
  },
];

const principles = [
  {
    icon: ShieldCheck,
    title: "Responsible Usage",
    description: "Understand your responsibilities.",
    target: "responsible-usage",
  },
  {
    icon: Fingerprint,
    title: "Account Protection",
    description: "Keep your account credentials secure.",
    target: "account-security",
  },
  {
    icon: Database,
    title: "Data Ownership",
    description: "Understand the stated ownership terms.",
    target: "data-ownership",
  },
  {
    icon: Scale,
    title: "Transparent Terms",
    description: "Review service conditions and limitations.",
    target: "limitation-of-liability",
  },
];

export default function Terms() {
  const reduceMotion = useReducedMotion();
  const [activeSection, setActiveSection] = useState("acceptance");
  const [search, setSearch] = useState("");
  const [progress, setProgress] = useState(0);
  const [copyStatus, setCopyStatus] = useState("idle");

  const query = search.trim().toLowerCase();

  const filteredTerms = terms.filter((term) =>
    `${term.title} ${term.description}`.toLowerCase().includes(query)
  );

  useEffect(() => {
    const handleScroll = () => {
      const article = document.getElementById("terms-document");

      if (article) {
        const rect = article.getBoundingClientRect();
        const distance = Math.max(
          1,
          rect.height - window.innerHeight + 160
        );

        const percentage = ((160 - rect.top) / distance) * 100;

        setProgress(Math.min(100, Math.max(0, percentage)));
      }

      let current = "";

      terms.forEach((term) => {
        const element = document.getElementById(term.id);

        if (element && element.getBoundingClientRect().top <= 180) {
          current = term.id;
        }
      });

      setActiveSection(current);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [search]);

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

  const copyTerms = async () => {
    const documentText = [
      "Clinical NLP — Terms of Service",
      "Effective — February 2026",
      ...terms.map(
        (term, index) =>
          `${index + 1}. ${term.title}\n${term.description}`
      ),
    ].join("\n\n");

    try {
      await navigator.clipboard.writeText(documentText);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white print:bg-white print:text-black">

      {/* READING PROGRESS */}
      <div className="fixed inset-x-0 top-0 z-[60] h-1 print:hidden">
        <div
          className="h-full bg-gradient-to-r from-teal-500 to-cyan-400"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* HERO SECTION */}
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
            reduceMotion ? undefined : { x: [0, 40, 0], y: [0, 25, 0] }
          }
          transition={{ duration: 12, repeat: Infinity }}
          className="pointer-events-none absolute -left-24 top-0 h-96 w-96 rounded-full bg-teal-500/20 blur-[120px]"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.2fr_0.8fr]">
          <motion.div
            initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.6 }}
          >
            <div className="mb-6 flex items-center gap-2 text-xs text-teal-100/60">
              <Link href="/" className="hover:text-white">Home</Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span>Legal</span>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="text-teal-300">Terms of Service</span>
            </div>

            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-300/20 bg-teal-400/10 px-4 py-2 text-xs font-semibold tracking-wide text-teal-200">
              <Scale className="h-4 w-4" />
              LEGAL & PLATFORM GOVERNANCE
            </div>

            <h1 className="text-5xl font-bold leading-tight tracking-tight sm:text-6xl lg:text-7xl">
              Built on trust.
              <span className="mt-2 block bg-gradient-to-r from-teal-300 to-cyan-300 bg-clip-text text-transparent">
                Guided by transparency.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-teal-100/70 sm:text-lg">
              Understand the terms, responsibilities and conditions
              that govern your use of the Clinical NLP platform.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigateToSection("acceptance")}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 px-6 py-4 text-sm font-semibold shadow-lg shadow-teal-500/20 hover:brightness-110"
              >
                Read Terms of Service
                <ArrowRight className="h-4 w-4" />
              </button>

              <Link
                href="/privacy"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-4 text-sm font-semibold hover:bg-white/10"
              >
                <ShieldCheck className="h-4 w-4" />
                Privacy Policy
              </Link>
            </div>

            <div className="mt-8 flex items-center gap-2 text-sm text-teal-100/60">
              <CalendarDays className="h-4 w-4 text-teal-300" />
              Effective — February 2026
            </div>
          </motion.div>

          <LegalIllustration />
        </div>
      </section>

      {/* TERMS OVERVIEW */}
      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 print:hidden">
        <div className="mx-auto grid max-w-7xl gap-5 px-6 py-8 sm:grid-cols-2 lg:grid-cols-4">
          {principles.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => navigateToSection(item.target)}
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

      {/* MAIN DOCUMENT */}
      <section className="mx-auto grid max-w-7xl items-start gap-8 px-6 py-16 lg:grid-cols-[280px_minmax(0,1fr)] lg:py-20 print:block print:p-0">

        {/* STICKY SIDEBAR */}
        <aside className="space-y-5 lg:sticky lg:top-24 print:hidden">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400">
                <List className="h-5 w-5" />
              </div>
              <h2 className="text-sm font-bold">Table of Contents</h2>
            </div>

            <nav aria-label="Terms of service sections" className="space-y-1">
              {terms.map((term, index) => (
                <button
                  key={term.id}
                  type="button"
                  aria-current={
                    activeSection === term.id ? "location" : undefined
                  }
                  onClick={() => navigateToSection(term.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-medium transition-colors ${
                    activeSection === term.id
                      ? "bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-400"
                      : "text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800"
                  }`}
                >
                  <term.icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1">
                    {index + 1}. {term.title}
                  </span>

                  {activeSection === term.id && (
                    <ChevronRight className="h-4 w-4 shrink-0" />
                  )}
                </button>
              ))}
            </nav>

            <div className="mt-5 border-t border-slate-200 pt-5 dark:border-slate-800">
              <div className="mb-2 flex justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Reading progress</span>
                <span>{Math.round(progress)}%</span>
              </div>

              <div
                role="progressbar"
                aria-label="Reading progress"
                aria-valuenow={Math.round(progress)}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-teal-500 to-cyan-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          {/* DOCUMENT ACTIONS */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-4 text-sm font-bold">Document Actions</h3>

            <button
              type="button"
              onClick={() => window.print()}
              className="mb-3 flex w-full items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium hover:border-teal-400 dark:border-slate-700"
            >
              <Printer className="h-4 w-4 text-teal-500" />
              Print Terms
            </button>

            <button
              type="button"
              onClick={copyTerms}
              className="flex w-full items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium hover:border-teal-400 dark:border-slate-700"
            >
              {copyStatus === "copied" ? (
                <Check className="h-4 w-4 text-teal-500" />
              ) : (
                <Copy className="h-4 w-4 text-teal-500" />
              )}
              {copyStatus === "copied" ? "Terms Copied" : "Copy Terms"}
            </button>

            {copyStatus === "error" && (
              <p role="status" className="mt-3 text-xs text-rose-500">
                Unable to copy. Please select the text manually.
              </p>
            )}
          </div>

          {/* SUPPORT CARD */}
          <div className="rounded-2xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-800 p-6 text-white">
            <Mail className="mb-4 h-7 w-7 text-teal-300" />
            <h3 className="font-bold">Need Clarification?</h3>
            <p className="mt-3 text-xs leading-relaxed text-teal-100/70">
              Contact us if you have questions regarding these terms
              or your responsibilities when using Clinical NLP.
            </p>
            <Link
              href="/contact"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-teal-300"
            >
              Contact Support
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </aside>

        {/* TERMS CONTENT */}
        <article
          id="terms-document"
          className="min-w-0 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-10 print:border-0 print:bg-white print:p-0 print:shadow-none"
        >
          <div className="border-b border-slate-200 pb-8 dark:border-slate-800 print:border-gray-300">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-600 text-white shadow-lg shadow-teal-500/20 print:hidden">
              <Scale className="h-7 w-7" />
            </div>

            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-400 print:text-black">
              Legal Documentation
            </p>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Terms of Service
            </h2>

            <p className="mt-4 text-sm leading-relaxed text-slate-500 dark:text-slate-400 print:text-gray-700">
              Transparent terms designed to ensure trust, security,
              and responsible platform usage.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 print:text-gray-600">
              <span className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4" />
                Effective — February 2026
              </span>
              <span className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                {terms.length} Sections
              </span>
            </div>

            {/* SEARCH */}
            <div className="relative mt-7 print:hidden">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

              <input
                type="search"
                aria-label="Search terms of service"
                placeholder="Search these terms..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            {query && (
              <p aria-live="polite" className="mt-3 text-xs text-slate-500 print:hidden">
                {filteredTerms.length} matching sections
              </p>
            )}
          </div>

          {/* ALL SEVEN TERMS */}
          {terms.map((term, index) => {
            const matches = filteredTerms.includes(term);

            return (
              <section
                key={term.id}
                id={term.id}
                className={`scroll-mt-28 border-b border-slate-200 py-9 dark:border-slate-800 print:block print:break-inside-avoid print:border-gray-300 ${
                  matches ? "block" : "hidden"
                }`}
              >
                <div className="mb-5 flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400 print:hidden">
                    <term.icon className="h-6 w-6" />
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-400 print:text-gray-600">
                      Section {String(index + 1).padStart(2, "0")}
                    </p>

                    <h3 className="mt-1 text-xl font-bold sm:text-2xl">
                      {term.title}
                    </h3>
                  </div>
                </div>

                <p className="text-sm leading-8 text-slate-600 dark:text-slate-300 sm:text-base print:text-black">
                  {term.description}
                </p>
              </section>
            );
          })}

          {/* EMPTY SEARCH STATE */}
          {filteredTerms.length === 0 && (
            <div className="py-16 text-center print:hidden">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400">
                <Search className="h-8 w-8" />
              </div>

              <h3 className="text-lg font-bold">No matching terms</h3>

              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                Try searching with a different keyword.
              </p>

              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-5 rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white"
              >
                Clear Search
              </button>
            </div>
          )}

          {/* RESPONSIBLE USAGE NOTICE */}
          <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-900 dark:bg-amber-950/30 print:hidden">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />

              <div>
                <h3 className="text-sm font-bold text-amber-800 dark:text-amber-300">
                  Important Usage Information
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-amber-700 dark:text-amber-400">
                  Clinical NLP is designed to assist with clinical
                  document analysis. AI-generated results may contain
                  errors and should not replace professional medical
                  judgment, diagnosis or treatment decisions.
                </p>
              </div>
            </div>
          </div>

          {/* DOCUMENT FOOTER */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 print:hidden">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Clinical NLP — Terms of Service
            </p>

            <button
              type="button"
              onClick={() => navigateToSection("acceptance")}
              className="inline-flex items-center gap-2 text-sm font-semibold text-teal-600 dark:text-teal-400"
            >
              <ArrowUp className="h-4 w-4" />
              Back to First Section
            </button>
          </div>
        </article>
      </section>

      {/* RELATED LEGAL RESOURCES */}
      <section className="border-y border-slate-200 bg-white px-6 py-16 dark:border-slate-800 dark:bg-slate-900/50 print:hidden">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-400">
              Legal Resources
            </p>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Understand your rights and responsibilities
            </h2>

            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              Explore additional information about privacy,
              security and responsible platform usage.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: "Privacy Policy",
                description:
                  "Understand how information is collected, used and handled.",
                href: "/privacy",
              },
              {
                icon: Lock,
                title: "Security Information",
                description:
                  "Explore account security and data protection considerations.",
                href: "/security",
              },
              {
                icon: BookOpen,
                title: "HIPAA Information",
                description:
                  "Learn about healthcare privacy and regulatory considerations.",
                href: "/hipaa",
              },
            ].map((item) => (
              <motion.article
                key={item.title}
                whileHover={reduceMotion ? undefined : { y: -5 }}
                className="group rounded-2xl border border-slate-200 bg-slate-50 p-7 dark:border-slate-800 dark:bg-slate-950"
              >
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-100 text-teal-600 dark:bg-teal-950 dark:text-teal-400">
                  <item.icon className="h-7 w-7" />
                </div>

                <h3 className="text-lg font-bold">{item.title}</h3>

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

      {/* CONTACT CTA */}
      <section className="px-6 py-16 print:hidden">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-700 px-6 py-14 text-center text-white">
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-cyan-400/15 blur-[80px]" />

          <div className="relative">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
              <Scale className="h-8 w-8 text-teal-200" />
            </div>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Questions about these terms?
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-teal-100/70">
              If you have questions about these Terms of Service,
              please contact us for further clarification.
            </p>

            <Link
              href="/contact"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 text-sm font-bold text-teal-800 hover:bg-teal-50"
            >
              <Mail className="h-4 w-4" />
              Contact Support
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <PageFooter />

      {/* BACK TO TOP */}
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
          className="fixed bottom-6 right-6 z-40 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-xl shadow-teal-500/20 hover:bg-teal-700 print:hidden"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}

      <style jsx global>{`
        @media print {
          header, nav, footer, aside {
            display: none !important;
          }

          html, body {
            background: white !important;
            color: black !important;
          }

          #terms-document {
            color: black !important;
            background: white !important;
          }

          #terms-document section {
            display: block !important;
          }
        }
      `}</style>
    </main>
  );
}

/* ANIMATED LEGAL ILLUSTRATION */

function LegalIllustration() {
  const reduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto aspect-square w-full max-w-[380px]"
    >
      <div className="absolute inset-12 rounded-full bg-teal-500/20 blur-[70px]" />

      <motion.div
        animate={reduceMotion ? undefined : { rotate: 360 }}
        transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
        className="absolute inset-[10%] rounded-full border border-dashed border-teal-300/25"
      />

      <div className="absolute inset-[20%] rounded-full border border-teal-300/20" />
      <div className="absolute inset-[30%] rounded-full border border-teal-300/20" />

      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          animate={reduceMotion ? undefined : { scale: [1, 1.05, 1] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="relative flex h-36 w-36 items-center justify-center rounded-3xl border border-teal-300/30 bg-gradient-to-br from-teal-500 to-teal-800 shadow-2xl shadow-teal-500/30"
        >
          <Scale className="h-20 w-20 text-white" />

          <div className="absolute -bottom-3 -right-3 flex h-12 w-12 items-center justify-center rounded-xl border border-teal-300/30 bg-slate-900">
            <ShieldCheck className="h-6 w-6 text-teal-300" />
          </div>
        </motion.div>
      </div>

      {[
        {
          icon: FileText,
          label: "Terms",
          position: "left-1/2 top-[8%]",
        },
        {
          icon: Lock,
          label: "Security",
          position: "left-[90%] top-1/2",
        },
        {
          icon: Shield,
          label: "Trust",
          position: "left-1/2 top-[92%]",
        },
        {
          icon: Info,
          label: "Clarity",
          position: "left-[10%] top-1/2",
        },
      ].map((item, index) => (
        <div
          key={item.label}
          className={`absolute -translate-x-1/2 -translate-y-1/2 ${item.position}`}
        >
          <motion.div
            animate={reduceMotion ? undefined : { y: [0, -5, 0] }}
            transition={{ duration: 3 + index * 0.5, repeat: Infinity }}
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
  );
}

/* PAGE FOOTER */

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
            <Link href="/" className="flex w-fit items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 text-white">
                <Stethoscope className="h-6 w-6" />
              </div>

              <div>
                <h3 className="text-lg font-bold">
                  Clinical{" "}
                  <span className="text-teal-600 dark:text-teal-400">
                    NLP
                  </span>
                </h3>

                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  Healthcare Intelligence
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
              <h4 className="mb-4 text-sm font-bold">{group.title}</h4>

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
            © {new Date().getFullYear()} Clinical NLP. All rights reserved.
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
