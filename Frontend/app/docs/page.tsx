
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
  BookOpen,
  Code2,
  Terminal,
  Braces,
  Server,
  ShieldCheck,
  KeyRound,
  Search,
  Copy,
  Check,
  ChevronDown,
  ChevronRight,
  ArrowRight,
  ArrowUpRight,
  FileText,
  Brain,
  BarChart3,
  UploadCloud,
  Lock,
  Activity,
  Globe,
  Layers,
  Info,
  AlertCircle,
  Menu,
  X,
  Mail,
  CheckCircle2,
  type LucideIcon,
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

/* ================= API CONFIGURATION ================= */

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "") ||
  "YOUR_BACKEND_URL";

const endpoints = [
  {
    method: "POST",
    path: "/auth/login",
    title: "User Authentication",
    description:
      "Authenticate a registered user using their email address and password. The username field contains the registered email address.",
    auth: false,
    icon: KeyRound,
    body: JSON.stringify(
      {
        username: "user@example.com",
        password: "YOUR_PASSWORD",
      },
      null,
      2
    ),
    contentType: "application/x-www-form-urlencoded",
  },
  {
    method: "POST",
    path: "/signup",
    title: "Create Account",
    description:
      "Register a new user account in CliniQ.",
    auth: false,
    icon: ShieldCheck,
    body: JSON.stringify(
      {
        name: "Demo User",
        email: "user@example.com",
        password: "YOUR_PASSWORD",
      },
      null,
      2
    ),
    contentType: "application/json",
  },
  {
    method: "POST",
    path: "/upload",
    title: "Upload Clinical Document",
    description:
      "Upload a supported clinical document for processing and entity extraction.",
    auth: true,
    icon: UploadCloud,
    body: "",
    contentType: "multipart/form-data",
  },
  {
    method: "GET",
    path: "/api/entities",
    title: "Extracted Entities",
    description:
      "Retrieve extracted clinical entities associated with your CliniQ workspace.",
    auth: true,
    icon: Brain,
    body: "",
    contentType: "",
  },
  {
    method: "GET",
    path: "/api/dashboard/stats",
    title: "Dashboard Statistics",
    description:
      "Retrieve available clinical document processing statistics.",
    auth: true,
    icon: BarChart3,
    body: "",
    contentType: "",
  },
  {
    method: "GET",
    path: "/api/dashboard/logs",
    title: "Processing Logs",
    description:
      "Retrieve available document processing activity.",
    auth: true,
    icon: Activity,
    body: "",
    contentType: "",
  },
  {
    method: "POST",
    path: "/auth/forgot-password",
    title: "Forgot Password",
    description:
      "Request account recovery using a registered email address.",
    auth: false,
    icon: Mail,
    body: JSON.stringify(
      {
        email: "user@example.com",
      },
      null,
      2
    ),
    contentType: "application/json",
  },
  {
    method: "POST",
    path: "/auth/reset-password",
    title: "Reset Password",
    description:
      "Update a CliniQ account password using a valid recovery token.",
    auth: false,
    icon: Lock,
    body: JSON.stringify(
      {
        token: "YOUR_RESET_TOKEN",
        new_password: "YOUR_NEW_PASSWORD",
        confirm_password: "YOUR_NEW_PASSWORD",
      },
      null,
      2
    ),
    contentType: "application/json",
  },
];

type Endpoint = (typeof endpoints)[number];

type Language = "cURL" | "Python" | "JavaScript";

/* ================= DOCUMENTATION NAVIGATION ================= */

const navigation = [
  {
    id: "overview",
    label: "Overview",
    icon: BookOpen,
  },
  {
    id: "quick-start",
    label: "Quick Start",
    icon: Terminal,
  },
  {
    id: "authentication",
    label: "Authentication",
    icon: KeyRound,
  },
  {
    id: "endpoints",
    label: "API Endpoints",
    icon: Code2,
  },
  {
    id: "errors",
    label: "Error Handling",
    icon: AlertCircle,
  },
  {
    id: "best-practices",
    label: "Best Practices",
    icon: ShieldCheck,
  },
];

/* ================= CODE GENERATOR ================= */

function generateCode(
  api: Endpoint,
  language: Language
) {
  const url = `${BASE_URL}${api.path}`;

  const isUpload =
    api.contentType === "multipart/form-data";

  const isFormEncoded =
    api.contentType ===
    "application/x-www-form-urlencoded";

  /* ================= CURL EXAMPLES ================= */

  if (language === "cURL") {
    const lines = [
      `curl -X ${api.method} "${url}"`,
    ];

    if (api.auth) {
      lines.push(
        '  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"'
      );
    }

    if (isUpload) {
      lines.push(
        '  -F "file=@clinical-note.pdf"'
      );
    } else if (isFormEncoded && api.body) {
      const fields = Object.entries(
        JSON.parse(api.body) as Record<string, string>
      );

      lines.push(
        '  -H "Content-Type: application/x-www-form-urlencoded"'
      );

      fields.forEach(([key, value]) => {
        lines.push(
          `  --data-urlencode "${key}=${value}"`
        );
      });
    } else if (api.body) {
      lines.push(
        '  -H "Content-Type: application/json"'
      );

      lines.push(`  -d '${api.body}'`);
    }

    return lines.join(" \\\n");
  }

  /* ================= PYTHON EXAMPLES ================= */

  if (language === "Python") {
    const headers: string[] = [];

    if (api.auth) {
      headers.push(
        '    "Authorization": "Bearer YOUR_ACCESS_TOKEN"'
      );
    }

    const headerCode = headers.length
      ? `headers = {\n${headers.join(",\n")}\n}`
      : "headers = {}";

    if (isUpload) {
      return `import requests

url = "${url}"

${headerCode}

with open("clinical-note.pdf", "rb") as file:
    response = requests.post(
        url,
        headers=headers,
        files={"file": file},
        timeout=60
    )

print(response.status_code)
print(response.text)`;
    }

    const bodyArgument = api.body
      ? isFormEncoded
        ? ",\n    data=payload"
        : ",\n    json=payload"
      : "";

    return `import requests

url = "${url}"

${headerCode}
${api.body ? `\npayload = ${api.body}\n` : ""}
response = requests.${api.method.toLowerCase()}(
    url,
    headers=headers${bodyArgument},
    timeout=30
)

print(response.status_code)
print(response.text)`;
  }

  /* ================= JAVASCRIPT EXAMPLES ================= */

  if (isUpload) {
    return `// file must be a File selected by the user

async function uploadDocument(file) {
  const formData = new FormData();

  formData.append("file", file);

  const response = await fetch("${url}", {
    method: "POST",
    headers: {
      Authorization: "Bearer YOUR_ACCESS_TOKEN"
    },
    body: formData
  });

  if (!response.ok) {
    throw new Error("Upload failed");
  }

  return response.json();
}`;
  }

  const headers: string[] = [];

  if (api.auth) {
    headers.push(
      '    "Authorization": "Bearer YOUR_ACCESS_TOKEN"'
    );
  }

  if (api.body) {
    headers.push(
      `    "Content-Type": "${api.contentType}"`
    );
  }

  const bodyCode = api.body
    ? isFormEncoded
      ? `,\n  body: new URLSearchParams(${api.body}).toString()`
      : `,\n  body: JSON.stringify(${api.body})`
    : "";

  const headerCode = headers.length
    ? `{\n${headers.join(",\n")}\n  }`
    : "{}";

  return `const response = await fetch("${url}", {
  method: "${api.method}",
  headers: ${headerCode}${bodyCode}
});

if (!response.ok) {
  throw new Error("Request failed");
}

const data = await response.json();
console.log(data);`;
}

/* ================= MAIN DOCUMENTATION PAGE ================= */

export default function APIPage() {
  const reduceMotion = useReducedMotion();

  const [search, setSearch] = useState("");
  const [method, setMethod] = useState("All");
  const [activeSection, setActiveSection] =
    useState("overview");

  const [mobileMenu, setMobileMenu] = useState(false);

  const filteredEndpoints = endpoints.filter((api) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      `${api.method} ${api.path} ${api.title} ${api.description}`
        .toLowerCase()
        .includes(query);

    return (
      matchesSearch &&
      (method === "All" || api.method === method)
    );
  });

  const navigateTo = (id: string) => {
    setActiveSection(id);
    setMobileMenu(false);

    document.getElementById(id)?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  const clearFilters = () => {
    setSearch("");
    setMethod("All");
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">

      {/* ================= HERO ================= */}

      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 px-6 py-20 text-white lg:py-24">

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
              : { x: [0, 50, 0] }
          }
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <div className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-cyan-500/15 blur-[100px]" />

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

                <p className="text-4xl font-extrabold leading-none tracking-tight">

                  Clini<span className="text-teal-300">Q</span>

                </p>

                <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-teal-100/70">

                  Clinical NLP

                </p>

              </div>

            </Link>

            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-300/20 bg-teal-400/10 px-4 py-2 text-xs font-semibold tracking-wide text-teal-200">

              <Code2 className="h-4 w-4" />

              DEVELOPER DOCUMENTATION

            </div>

            <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-6xl">

              Build with

              <span className="mt-2 block bg-gradient-to-r from-teal-300 via-cyan-300 to-emerald-200 bg-clip-text text-transparent">

                CliniQ API.

              </span>

            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-teal-100/70 sm:text-lg">

              Explore clinical document processing,
              authentication, entity extraction and
              analytics through the CliniQ developer-friendly
              API reference.

            </p>

            <div className="mt-8 flex flex-wrap gap-4">

              <button
                type="button"
                onClick={() => navigateTo("quick-start")}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 px-6 py-4 text-sm font-semibold shadow-xl shadow-teal-500/20 transition-colors hover:from-teal-600 hover:to-cyan-700"
              >

                Get Started

                <ArrowRight className="h-4 w-4" />

              </button>

              <button
                type="button"
                onClick={() => navigateTo("endpoints")}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-4 text-sm font-semibold transition-colors hover:bg-white/10"
              >

                <BookOpen className="h-4 w-4" />

                API Reference

              </button>

            </div>

            <div className="mt-8 flex flex-wrap gap-5 text-xs text-teal-100/70">

              {[
                "REST API",
                "JSON Responses",
                "Bearer Authentication",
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

          <DeveloperPreview />

        </div>
      </section>

      {/* ================= TECHNOLOGY STRIP ================= */}

      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">

        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-7 lg:grid-cols-4">

          {[
            {
              icon: Server,
              title: "FastAPI",
              desc: "Backend framework",
            },
            {
              icon: Braces,
              title: "JSON",
              desc: "Structured data",
            },
            {
              icon: Brain,
              title: "Clinical NLP",
              desc: "Document analysis",
            },
            {
              icon: KeyRound,
              title: "JWT",
              desc: "Token authentication",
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

      {/* ================= DOCUMENTATION LAYOUT ================= */}

      <div className="mx-auto grid max-w-7xl items-start gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:py-16">

        {/* MOBILE NAVIGATION */}

        <button
          type="button"
          onClick={() =>
            setMobileMenu((previous) => !previous)
          }
          aria-expanded={mobileMenu}
          aria-controls="documentation-sidebar"
          className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm font-semibold dark:border-slate-800 dark:bg-slate-900 lg:hidden"
        >

          <span className="flex items-center gap-2">

            <BrandIcon size="small" />

            Documentation Navigation

          </span>

          {mobileMenu ? (

            <X className="h-5 w-5 shrink-0" />

          ) : (

            <Menu className="h-5 w-5 shrink-0" />

          )}

        </button>

        {/* ================= SIDEBAR ================= */}

        <aside
          id="documentation-sidebar"
          className={`${mobileMenu ? "block" : "hidden"} lg:sticky lg:top-24 lg:block`}
        >

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">

            {/* DOCUMENTATION BRAND */}

            <Link
              href="/"
              aria-label="CliniQ homepage"
              className="mb-5 flex items-center gap-3 border-b border-slate-100 px-2 pb-5 dark:border-slate-800"
            >

              <BrandIcon size="medium" />

              <div>

                <p className="text-lg font-extrabold leading-none tracking-tight">

                  Clini
                  <span className="text-teal-600 dark:text-teal-400">
                    Q
                  </span>

                </p>

                <p className="mt-1.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">

                  Developer Docs

                </p>

              </div>

            </Link>

            <p className="mb-3 px-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">

              Getting Started

            </p>

            <nav
              aria-label="Documentation sections"
              className="space-y-1"
            >

              {navigation.map((item) => (

                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  aria-current={
                    activeSection === item.id
                      ? "location"
                      : undefined
                  }
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition-colors ${
                    activeSection === item.id
                      ? "bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-400"
                      : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                  }`}
                >

                  <item.icon className="h-4 w-4 shrink-0" />

                  <span className="flex-1">

                    {item.label}

                  </span>

                  {activeSection === item.id && (

                    <ChevronRight className="h-4 w-4" />

                  )}

                </button>

              ))}

            </nav>

            {/* SIDEBAR RESOURCES */}

            <div className="mt-5 border-t border-slate-200 pt-5 dark:border-slate-800">

              <p className="mb-3 px-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">

                Resources

              </p>

              {[
                {
                  label: "Platform Features",
                  href: "/features",
                },
                {
                  label: "Security",
                  href: "/security",
                },
                {
                  label: "Integrations",
                  href: "/integrations",
                },
              ].map((item) => (

                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5 text-xs text-slate-500 hover:bg-slate-50 hover:text-teal-600 dark:text-slate-400 dark:hover:bg-slate-800"
                >

                  {item.label}

                  <ArrowUpRight className="h-3.5 w-3.5" />

                </Link>

              ))}

            </div>
          </div>

          {/* SIDEBAR SUPPORT */}

          <div className="mt-5 overflow-hidden rounded-2xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-800 p-5 text-white">

            <div className="mb-4 flex items-center gap-2">

              <BrandIcon size="small" />

              <span className="text-sm font-bold">

                Clini<span className="text-teal-300">Q</span>

              </span>

            </div>

            <h3 className="text-sm font-bold">

              Need assistance?

            </h3>

            <p className="mt-2 text-xs leading-relaxed text-teal-100/70">

              Have questions about the CliniQ API or
              clinical workspace?

            </p>

            <Link
              href="/contact"
              className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-teal-300 hover:underline"
            >

              Contact Us

              <ArrowRight className="h-3.5 w-3.5" />

            </Link>

          </div>

        </aside>

        {/* ================= MAIN CONTENT ================= */}

        <div className="min-w-0 space-y-12">

          {/* ================= OVERVIEW ================= */}

          <section
            id="overview"
            className="scroll-mt-28"
          >

            <SectionHeading
              icon={BookOpen}
              label="Introduction"
              title="CliniQ API Overview"
              description="Explore the existing CliniQ application interfaces and learn how requests are structured."
            />

            <div className="grid gap-4 sm:grid-cols-2">

              {[
                {
                  icon: UploadCloud,
                  title: "Document Processing",
                  desc: "Upload clinical documents for analysis.",
                },
                {
                  icon: Brain,
                  title: "Entity Extraction",
                  desc: "Retrieve structured clinical entities.",
                },
                {
                  icon: BarChart3,
                  title: "Clinical Analytics",
                  desc: "Access available processing statistics.",
                },
                {
                  icon: ShieldCheck,
                  title: "Authentication",
                  desc: "Use account-based API authentication.",
                },
              ].map((item) => (

                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >

                  <item.icon className="mb-4 h-6 w-6 text-teal-500" />

                  <h3 className="text-sm font-bold">

                    {item.title}

                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">

                    {item.desc}

                  </p>

                </div>

              ))}

            </div>

            {/* BASE URL */}

            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">

              <div className="mb-4 flex items-center gap-2">

                <Globe className="h-5 w-5 text-teal-500" />

                <h3 className="text-sm font-bold">

                  API Base URL

                </h3>

              </div>

              <CodePanel
                code={BASE_URL}
                label="CliniQ Backend URL"
              />

              <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">

                The base URL is taken from the existing
                NEXT_PUBLIC_API_URL environment variable.
                If it is unavailable, replace the placeholder
                with your configured backend URL.

              </p>

              {BASE_URL === "YOUR_BACKEND_URL" && (

                <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-700 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-400">

                  <AlertCircle className="h-4 w-4 shrink-0" />

                  Backend URL is not configured. Set
                  NEXT_PUBLIC_API_URL to your backend address.

                </div>

              )}

            </div>
          </section>

          {/* ================= QUICK START ================= */}

          <section
            id="quick-start"
            className="scroll-mt-28"
          >

            <SectionHeading
              icon={Terminal}
              label="Getting Started"
              title="Quick Start Guide"
              description="Follow these steps to understand the CliniQ clinical document processing workflow."
            />

            <div className="space-y-4">

              {[
                {
                  title: "Create an account",
                  desc: "Register using the CliniQ signup page or the existing signup endpoint.",
                  path: "POST /signup",
                },
                {
                  title: "Authenticate your account",
                  desc: "Sign in with your registered email address using the username field and obtain the access token returned by the backend.",
                  path: "POST /auth/login",
                },
                {
                  title: "Upload a clinical document",
                  desc: "Send a supported sample document using multipart form data with the file field.",
                  path: "POST /upload",
                },
                {
                  title: "Retrieve extracted information",
                  desc: "Use your access token to request available clinical entities.",
                  path: "GET /api/entities",
                },
              ].map((item, index) => (

                <div
                  key={item.title}
                  className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-sm font-bold text-teal-600 dark:bg-teal-950 dark:text-teal-400">

                    {index + 1}

                  </div>

                  <div className="min-w-0">

                    <h3 className="text-sm font-bold">

                      {item.title}

                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">

                      {item.desc}

                    </p>

                    <code className="mt-3 inline-block break-all rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-teal-700 dark:bg-slate-800 dark:text-teal-300">

                      {item.path}

                    </code>

                  </div>

                </div>

              ))}

            </div>

            {/* LOGIN EXAMPLE */}

            <div className="mt-6">

              <h3 className="mb-3 text-lg font-bold">

                Example Login Request

              </h3>

              <RequestExample api={endpoints[0]} />

            </div>

            {/* ENTITY REQUEST EXAMPLE */}

            <div className="mt-6">

              <h3 className="mb-3 text-lg font-bold">

                Example Protected API Request

              </h3>

              <RequestExample api={endpoints[3]} />

            </div>

          </section>

          {/* ================= AUTHENTICATION ================= */}

          <section
            id="authentication"
            className="scroll-mt-28"
          >

            <SectionHeading
              icon={KeyRound}
              label="Account Access"
              title="Authentication"
              description="Protected CliniQ endpoints use the existing bearer token authentication workflow."
            />

            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">

              <div className="mb-5 flex items-center gap-3">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400">

                  <Lock className="h-6 w-6" />

                </div>

                <div>

                  <h3 className="font-bold">

                    Bearer Token Authentication

                  </h3>

                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">

                    Authorization header

                  </p>

                </div>

              </div>

              <p className="mb-4 text-sm leading-relaxed text-slate-500 dark:text-slate-400">

                Include your access token in the Authorization
                header when requesting protected clinical
                workspace information.

              </p>

              <CodePanel
                code="Authorization: Bearer YOUR_ACCESS_TOKEN"
                label="HTTP Header"
              />

              <div className="mt-6">

                <h4 className="mb-3 text-sm font-bold">

                  Example login response

                </h4>

                <CodePanel
                  code={JSON.stringify(
                    {
                      access_token: "YOUR_ACCESS_TOKEN",
                      token_type: "bearer",
                    },
                    null,
                    2
                  )}
                  label="Illustrative JSON Response"
                />

              </div>

              <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/20">

                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />

                <p className="text-xs leading-relaxed text-amber-700 dark:text-amber-400">

                  Never share real passwords or access tokens
                  in public repositories, screenshots or
                  documentation. All credentials shown here
                  are placeholders.

                </p>

              </div>

            </div>
          </section>

          {/* ================= API ENDPOINTS ================= */}

          <section
            id="endpoints"
            className="scroll-mt-28"
          >

            <SectionHeading
              icon={Code2}
              label="API Reference"
              title="Available API Endpoints"
              description="Search and explore the endpoints used by the existing CliniQ application workflows."
            />

            {/* SEARCH AND METHOD FILTER */}

            <div className="mb-5 flex flex-col gap-3 sm:flex-row">

              <div className="relative flex-1">

                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                <input
                  type="search"
                  aria-label="Search API endpoints"
                  placeholder="Search endpoints..."
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition-all focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 dark:border-slate-800 dark:bg-slate-900"
                />

              </div>

              <div className="flex gap-2">

                {["All", "GET", "POST"].map((item) => (

                  <button
                    key={item}
                    type="button"
                    aria-pressed={method === item}
                    onClick={() => setMethod(item)}
                    className={`rounded-xl border px-4 py-3 text-xs font-bold transition-colors ${
                      method === item
                        ? "border-teal-600 bg-teal-600 text-white"
                        : "border-slate-200 bg-white text-slate-500 hover:border-teal-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                    }`}
                  >

                    {item}

                  </button>

                ))}

              </div>
            </div>

            <p
              role="status"
              className="mb-4 text-xs text-slate-500 dark:text-slate-400"
            >

              Showing {filteredEndpoints.length} of{" "}
              {endpoints.length} endpoints

            </p>

            <div className="space-y-4">

              {filteredEndpoints.map((api) => (

                <EndpointCard
                  key={`${api.method}-${api.path}`}
                  api={api}
                />

              ))}

            </div>

            {/* EMPTY STATE */}

            {filteredEndpoints.length === 0 && (

              <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center dark:border-slate-700">

                <div className="mb-5 flex justify-center">

                  <BrandIcon size="large" />

                </div>

                <Search className="mx-auto mb-4 h-8 w-8 text-slate-400" />

                <h3 className="font-bold">

                  No endpoints found

                </h3>

                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">

                  Try a different search term or method.

                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 rounded-xl bg-teal-600 px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-teal-700"
                >

                  Clear Filters

                </button>

              </div>

            )}

          </section>

          {/* ================= ERROR HANDLING ================= */}

          <section
            id="errors"
            className="scroll-mt-28"
          >

            <SectionHeading
              icon={AlertCircle}
              label="Troubleshooting"
              title="Error Handling"
              description="Common HTTP status codes to consider when handling CliniQ API responses."
            />

            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">

              <table className="w-full min-w-[450px] text-left text-sm">

                <thead className="bg-slate-100 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">

                  <tr>

                    <th scope="col" className="px-5 py-4">
                      Status
                    </th>

                    <th scope="col" className="px-5 py-4">
                      Meaning
                    </th>

                    <th scope="col" className="px-5 py-4">
                      Recommended Action
                    </th>

                  </tr>

                </thead>

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">

                  {[
                    [
                      "200",
                      "Success",
                      "Process the returned response.",
                    ],
                    [
                      "400",
                      "Bad Request",
                      "Check request parameters.",
                    ],
                    [
                      "401",
                      "Unauthorized",
                      "Check your access token.",
                    ],
                    [
                      "403",
                      "Forbidden",
                      "Verify access permissions.",
                    ],
                    [
                      "404",
                      "Not Found",
                      "Check the endpoint URL.",
                    ],
                    [
                      "422",
                      "Validation Error",
                      "Review required request fields.",
                    ],
                    [
                      "429",
                      "Too Many Requests",
                      "Wait before retrying the request.",
                    ],
                    [
                      "500",
                      "Server Error",
                      "Review backend logs or contact support.",
                    ],
                  ].map(([status, meaning, action]) => (

                    <tr key={status}>

                      <td className="px-5 py-4">

                        <span
                          className={`rounded-lg px-2.5 py-1.5 font-mono text-xs font-bold ${
                            status === "200"
                              ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400"
                              : status === "429"
                                ? "bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400"
                                : "bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-400"
                          }`}
                        >

                          {status}

                        </span>

                      </td>

                      <td className="px-5 py-4 font-medium">

                        {meaning}

                      </td>

                      <td className="px-5 py-4 text-xs text-slate-500 dark:text-slate-400">

                        {action}

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">

              These are general HTTP conventions. Actual
              status codes and error details depend on the
              backend implementation.

            </p>

          </section>

          {/* ================= BEST PRACTICES ================= */}

          <section
            id="best-practices"
            className="scroll-mt-28"
          >

            <SectionHeading
              icon={ShieldCheck}
              label="Developer Guidelines"
              title="API Best Practices"
              description="Recommended practices for responsible and reliable CliniQ API usage."
            />

            <div className="grid gap-4 sm:grid-cols-2">

              {[
                {
                  icon: Lock,
                  title: "Protect Credentials",
                  desc: "Keep passwords and access tokens private.",
                },
                {
                  icon: FileText,
                  title: "Use Sample Documents",
                  desc: "Prefer fictional or appropriately de-identified clinical documents.",
                },
                {
                  icon: AlertCircle,
                  title: "Handle API Errors",
                  desc: "Check response status before processing returned data.",
                },
                {
                  icon: Layers,
                  title: "Validate Input",
                  desc: "Ensure required fields and document formats are appropriate.",
                },
              ].map((item) => (

                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >

                  <item.icon className="mb-4 h-6 w-6 text-teal-500" />

                  <h3 className="text-sm font-bold">

                    {item.title}

                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">

                    {item.desc}

                  </p>

                </div>

              ))}

            </div>

            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-teal-200 bg-teal-50 p-5 dark:border-teal-900 dark:bg-teal-950/30">

              <Info className="mt-0.5 h-5 w-5 shrink-0 text-teal-600 dark:text-teal-400" />

              <div>

                <h3 className="text-sm font-bold text-teal-800 dark:text-teal-300">

                  Documentation Information

                </h3>

                <p className="mt-2 text-xs leading-relaxed text-teal-700 dark:text-teal-400">

                  Code examples are provided for reference.
                  This documentation page does not execute
                  API requests, upload documents or access
                  patient information.

                  Exact request and response formats depend
                  on the deployed backend implementation.

                </p>

              </div>

            </div>

          </section>

          {/* ================= CTA ================= */}

          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-800 p-8 text-white sm:p-10">

            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-cyan-400/15 blur-[80px]" />

            <div className="relative">

              <div className="mb-6 flex items-center gap-3">

                <BrandIcon size="large" />

                <div>

                  <p className="text-3xl font-extrabold tracking-tight">

                    Clini<span className="text-teal-300">Q</span>

                  </p>

                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-teal-100/70">

                    Clinical NLP

                  </p>

                </div>

              </div>

              <h2 className="text-3xl font-bold">

                Ready to build with CliniQ?

              </h2>

              <p className="mt-4 max-w-lg text-sm leading-relaxed text-teal-100/70">

                Create your account and discover intelligent
                clinical document processing through your
                CliniQ workspace.

              </p>

              <div className="mt-6 flex flex-wrap gap-3">

                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-teal-800 transition-colors hover:bg-teal-50"
                >

                  Get Started

                  <ArrowRight className="h-4 w-4" />

                </Link>

                <Link
                  href="/integrations"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-6 py-3.5 text-sm font-semibold transition-colors hover:bg-white/10"
                >

                  Explore Integrations

                </Link>

              </div>
            </div>
          </section>

        </div>
      </div>

      <PageFooter />

    </main>
  );
}

/* ================= SECTION HEADING ================= */

function SectionHeading({
  icon: Icon,
  label,
  title,
  description,
}: {
  icon: LucideIcon;
  label: string;
  title: string;
  description: string;
}) {

  return (
    <div className="mb-6">

      <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-teal-600 dark:text-teal-400">

        <Icon className="h-4 w-4" />

        {label}

      </div>

      <h2 className="text-3xl font-bold tracking-tight">

        {title}

      </h2>

      <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">

        {description}

      </p>

    </div>
  );
}

/* ================= COPY BUTTON ================= */

function CopyButton({
  code,
}: {
  code: string;
}) {

  const [status, setStatus] = useState<
    "idle" | "copied" | "error"
  >("idle");

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);

      setStatus("copied");
    } catch {
      setStatus("error");
    }
  };

  return (
    <button
      type="button"
      onClick={copyCode}
      aria-label={
        status === "copied"
          ? "Code copied to clipboard"
          : status === "error"
            ? "Copy failed. Retry copying code"
            : "Copy code to clipboard"
      }
      className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-[11px] font-medium transition-colors ${
        status === "copied"
          ? "border-teal-400/20 bg-teal-500/10 text-teal-300"
          : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
      }`}
    >

      {status === "copied" ? (

        <>
          <Check className="h-3.5 w-3.5 text-teal-400" />

          Copied
        </>

      ) : (

        <>
          <Copy className="h-3.5 w-3.5" />

          {status === "error" ? "Retry Copy" : "Copy"}
        </>

      )}

      <span role="status" className="sr-only">

        {status === "copied"
          ? "Code copied successfully."
          : status === "error"
            ? "Unable to copy. Try again or select the code manually."
            : ""}

      </span>

    </button>
  );
}

/* ================= CODE PANEL ================= */

function CodePanel({
  code,
  label,
}: {
  code: string;
  label: string;
}) {

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950 text-white">

      <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-3">

        <div className="flex min-w-0 items-center gap-2">

          <Terminal className="h-4 w-4 shrink-0 text-teal-400" />

          <span className="text-xs font-medium text-slate-400">

            {label}

          </span>

        </div>

        <CopyButton
          key={code}
          code={code}
        />

      </div>

      <pre className="overflow-x-auto p-5 font-mono text-xs leading-7 text-teal-300 sm:text-sm">

        <code>{code}</code>

      </pre>

    </div>
  );
}

/* ================= LANGUAGE SELECTOR ================= */

function RequestExample({
  api,
}: {
  api: Endpoint;
}) {

  const [language, setLanguage] =
    useState<Language>("cURL");

  const languages: Language[] = [
    "cURL",
    "Python",
    "JavaScript",
  ];

  return (
    <div>

      <div className="mb-3 flex flex-wrap gap-2">

        {languages.map((item) => (

          <button
            key={item}
            type="button"
            aria-pressed={language === item}
            onClick={() => setLanguage(item)}
            className={`rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
              language === item
                ? "border-teal-600 bg-teal-600 text-white"
                : "border-slate-200 bg-white text-slate-500 hover:border-teal-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
            }`}
          >

            {item}

          </button>

        ))}

      </div>

      <CodePanel
        code={generateCode(api, language)}
        label={`${language} Request`}
      />

    </div>
  );
}

/* ================= EXPANDABLE ENDPOINT CARD ================= */

function EndpointCard({
  api,
}: {
  api: Endpoint;
}) {

  const [expanded, setExpanded] = useState(false);

  const reduceMotion = useReducedMotion();

  const Icon = api.icon;

  const isFormEncoded =
    api.contentType ===
    "application/x-www-form-urlencoded";

  const displayedBody =
    isFormEncoded && api.body
      ? Object.entries(
          JSON.parse(api.body) as Record<string, string>
        )
          .map(
            ([key, value]) =>
              `${encodeURIComponent(key)}=${encodeURIComponent(value)}`
          )
          .join("&")
      : api.body;

  return (
    <article
      className={`overflow-hidden rounded-2xl border bg-white transition-colors dark:bg-slate-900 ${
        expanded
          ? "border-teal-300 dark:border-teal-800"
          : "border-slate-200 dark:border-slate-800"
      }`}
    >

      <button
        type="button"
        aria-expanded={expanded}
        onClick={() =>
          setExpanded((previous) => !previous)
        }
        className="flex w-full items-start gap-4 p-5 text-left"
      >

        <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400 sm:flex">

          <Icon className="h-5 w-5" />

        </div>

        <div className="min-w-0 flex-1">

          <div className="flex flex-wrap items-center gap-2">

            <span
              className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold ${
                api.method === "GET"
                  ? "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400"
                  : "bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400"
              }`}
            >

              {api.method}

            </span>

            <code className="break-all text-xs font-semibold sm:text-sm">

              {api.path}

            </code>

            {api.auth && (

              <Lock
                aria-label="Bearer token required"
                className="h-3.5 w-3.5 text-slate-400"
              />

            )}

          </div>

          <span className="mt-3 block text-sm font-bold">

            {api.title}

          </span>

          <span className="mt-1 block text-xs leading-relaxed text-slate-500 dark:text-slate-400">

            {api.description}

          </span>

        </div>

        <ChevronDown
          className={`mt-2 h-5 w-5 shrink-0 text-teal-500 transition-transform ${
            expanded ? "rotate-180" : ""
          }`}
        />

      </button>

      {/* EXPANDED API DESCRIPTION */}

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

            <div className="space-y-5 border-t border-slate-200 p-5 dark:border-slate-800">

              <div className="grid gap-3 sm:grid-cols-2">

                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950">

                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">

                    Authentication

                  </p>

                  <p className="mt-2 text-xs font-semibold">

                    {api.auth
                      ? "Bearer Token Required"
                      : "Bearer Token Not Required"}

                  </p>

                </div>

                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950">

                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">

                    Request Content Type

                  </p>

                  <p className="mt-2 break-all text-xs font-semibold">

                    {api.contentType || "No request body"}

                  </p>

                </div>

              </div>

              {/* REQUEST BODY */}

              {api.body && (

                <div>

                  <h4 className="mb-3 text-sm font-bold">

                    Request Body

                  </h4>

                  <CodePanel
                    code={displayedBody}
                    label={
                      isFormEncoded
                        ? "URL-Encoded Form Data"
                        : "JSON"
                    }
                  />

                  {isFormEncoded && (

                    <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">

                      Send the registered email address in the
                      username field. This endpoint expects
                      URL-encoded form data rather than JSON.

                    </p>

                  )}

                </div>

              )}

              {/* FILE UPLOAD INFORMATION */}

              {api.contentType === "multipart/form-data" && (

                <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">

                  <h4 className="text-sm font-bold">

                    Form Data

                  </h4>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">

                    <code className="rounded-lg bg-teal-50 px-3 py-2 text-teal-600 dark:bg-teal-950 dark:text-teal-400">

                      file

                    </code>

                    <span className="text-slate-500 dark:text-slate-400">

                      File · Required

                    </span>

                  </div>

                </div>

              )}

              {/* MULTILINGUAL REQUEST EXAMPLES */}

              <div>

                <h4 className="mb-3 text-sm font-bold">

                  Request Example

                </h4>

                <RequestExample api={api} />

              </div>

              <div className="flex items-start gap-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">

                <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-500" />

                Response content depends on the actual
                backend implementation.

              </div>

            </div>

          </motion.div>

        )}

      </AnimatePresence>

    </article>
  );
}

/* ================= HERO DEVELOPER PREVIEW ================= */

function DeveloperPreview() {

  const reduceMotion = useReducedMotion();

  const [activeTab, setActiveTab] = useState<
    "request" | "response"
  >("request");

  const request = `GET /api/entities

Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json`;

  const response = JSON.stringify(
    [
      {
        document_id: 1,
        filename: "sample-note.pdf",
        entities: [
          {
            text: "fever",
            label: "SYMPTOM",
          },
        ],
      },
    ],
    null,
    2
  );

  return (
    <motion.div
      initial={{
        opacity: reduceMotion ? 1 : 0,
        y: reduceMotion ? 0 : 20,
      }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.7,
      }}
      className="relative mx-auto w-full min-w-0 max-w-xl"
    >

      <div className="pointer-events-none absolute -inset-5 rounded-3xl bg-teal-500/10 blur-3xl" />

      <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-slate-950 shadow-2xl">

        {/* CLINIQ DEVELOPER CONSOLE HEADER */}

        <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-5 py-4">

          <div
            aria-hidden="true"
            className="flex gap-1.5"
          >

            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />

            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />

            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />

          </div>

          <div className="flex items-center gap-2">

            <BrandIcon size="small" />

            <div>

              <p className="text-xs font-bold text-white">

                Clini<span className="text-teal-300">Q</span>
                {" "}API

              </p>

              <p className="mt-0.5 text-[9px] text-slate-400">

                Developer Console

              </p>

            </div>

          </div>

          <Code2 className="h-4 w-4 shrink-0 text-teal-400" />

        </div>

        {/* REQUEST AND RESPONSE TABS */}

        <div className="flex gap-2 border-b border-slate-800 px-4 pt-3">

          {(["request", "response"] as const).map((tab) => (

            <button
              key={tab}
              type="button"
              aria-pressed={activeTab === tab}
              onClick={() => setActiveTab(tab)}
              className={`border-b-2 px-4 py-3 text-xs font-semibold capitalize transition-colors ${
                activeTab === tab
                  ? "border-teal-400 text-teal-300"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
            >

              {tab}

            </button>

          ))}

        </div>

        <div className="flex items-center justify-between gap-3 px-5 pt-5">

          <span className="rounded-lg bg-teal-500/10 px-3 py-1.5 text-[10px] font-semibold text-teal-300">

            {activeTab === "request"
              ? "EXAMPLE REQUEST"
              : "ILLUSTRATIVE RESPONSE"}

          </span>

          <CopyButton
            key={activeTab}
            code={
              activeTab === "request"
                ? request
                : response
            }
          />

        </div>

        <AnimatePresence mode="wait">

          <motion.pre
            key={activeTab}
            initial={{ opacity: reduceMotion ? 1 : 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.2,
            }}
            className="min-h-[260px] overflow-x-auto p-5 font-mono text-xs leading-7 text-teal-300"
          >

            <code>

              {activeTab === "request"
                ? request
                : response}

            </code>

          </motion.pre>

        </AnimatePresence>

        <div className="flex items-center gap-2 border-t border-slate-800 px-5 py-4 text-[10px] text-slate-400">

          <Info className="h-4 w-4 shrink-0 text-teal-400" />

          Sample data only — no live API request

        </div>

      </div>

      {/* DEVELOPER TECHNOLOGY LABELS */}

      <div className="relative mt-4 grid grid-cols-3 gap-2 sm:gap-3">

        {[
          { icon: Code2, label: "REST API" },
          { icon: Braces, label: "JSON" },
          { icon: ShieldCheck, label: "JWT Auth" },
        ].map((item) => (

          <div
            key={item.label}
            className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 p-3 text-[10px] text-teal-100/70 sm:text-xs"
          >

            <item.icon className="h-4 w-4 shrink-0 text-teal-300" />

            {item.label}

          </div>

        ))}

      </div>

    </motion.div>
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

          {/* FOOTER LINKS */}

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
