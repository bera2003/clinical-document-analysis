
"use client";

import {
  useEffect,
  useState,
  useMemo,
  useCallback,
  useRef,
} from "react";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  Brain, FileText, Search, Activity, Sparkles,
  Layers, Tags, ChevronDown, ChevronUp,
  ChevronLeft, ChevronRight, RefreshCw,
  LayoutGrid, List, X, Copy, Check,
  AlertCircle, Pill, Calendar, User, Hash,
  HeartPulse, ArrowUpRight, Loader2,
  Stethoscope, FlaskConical, Syringe,
  TestTube, ClipboardList, ClipboardCheck,
  Eye, Hospital, Database, FileUp,
  SlidersHorizontal, ShieldCheck,
  type LucideIcon,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";


/* ---------- CONFIGURATION ---------- */

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://clinical-document-analysis.onrender.com"
).replace(/\/+$/, "");

const PAGE_SIZE = 24;


/* ---------- TYPES ---------- */

type Entity = {
  text: string;
  label: string;
};

type EntityDoc = {
  document_id: number | string;
  filename: string;
  entities: string | Entity[] | null;
};

type SelectedEntity = Entity & {
  filename: string;
  documentId: number | string;
};

type ViewType = "grid" | "list";

type SourceType = "All" | "ehr" | "upload";

type EntityStyle = {
  name: string;
  background: string;
  bar: string;
  icon: LucideIcon;
};


/* ---------- CLINICAL CATEGORY STYLES ---------- */

const entityStyles: Record<string, EntityStyle> = {
  PATIENT_NAME: {
    name: "Patient Name",
    background: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-900",
    bar: "bg-blue-500",
    icon: User,
  },

  DIAGNOSIS: {
    name: "Diagnosis",
    background: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-900",
    bar: "bg-red-500",
    icon: Stethoscope,
  },

  SYMPTOM: {
    name: "Symptom",
    background: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-900",
    bar: "bg-rose-500",
    icon: HeartPulse,
  },

  MEDICATION: {
    name: "Medication",
    background: "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950 dark:text-teal-300 dark:border-teal-900",
    bar: "bg-teal-500",
    icon: Pill,
  },

  DOSAGE: {
    name: "Dosage",
    background: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-300 dark:border-purple-900",
    bar: "bg-purple-500",
    icon: Syringe,
  },

  LAB_TEST: {
    name: "Lab Test",
    background: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-300 dark:border-indigo-900",
    bar: "bg-indigo-500",
    icon: FlaskConical,
  },

  MEASUREMENT: {
    name: "Measurement",
    background: "bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950 dark:text-cyan-300 dark:border-cyan-900",
    bar: "bg-cyan-500",
    icon: Activity,
  },

  OBSERVATION: {
    name: "Observation",
    background: "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950 dark:text-orange-300 dark:border-orange-900",
    bar: "bg-orange-500",
    icon: Eye,
  },

  OBSERVATION_RESULT: {
    name: "Observation Result",
    background: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-900",
    bar: "bg-emerald-500",
    icon: ClipboardCheck,
  },

  ENCOUNTER: {
    name: "Encounter",
    background: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950 dark:text-sky-300 dark:border-sky-900",
    bar: "bg-sky-500",
    icon: Hospital,
  },

  SPECIMEN: {
    name: "Specimen",
    background: "bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950 dark:text-pink-300 dark:border-pink-900",
    bar: "bg-pink-500",
    icon: TestTube,
  },

  PROCEDURE: {
    name: "Procedure",
    background: "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950 dark:text-violet-300 dark:border-violet-900",
    bar: "bg-violet-500",
    icon: ClipboardList,
  },

  MEDICAL_DEVICE: {
    name: "Medical Device",
    background: "bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
    bar: "bg-slate-500",
    icon: HeartPulse,
  },

  DATE: {
    name: "Date",
    background: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-900",
    bar: "bg-amber-500",
    icon: Calendar,
  },

  NUMBER: {
    name: "Number",
    background: "bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-300 dark:border-yellow-900",
    bar: "bg-yellow-500",
    icon: Hash,
  },

  PERSON: {
    name: "Person",
    background: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-900",
    bar: "bg-blue-400",
    icon: User,
  },

  PRODUCT: {
    name: "Product",
    background: "bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950 dark:text-cyan-300 dark:border-cyan-900",
    bar: "bg-cyan-400",
    icon: Tags,
  },

  ORG: {
    name: "Organization",
    background: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-300 dark:border-indigo-900",
    bar: "bg-indigo-400",
    icon: Layers,
  },

  DEFAULT: {
    name: "Other Entity",
    background: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
    bar: "bg-slate-500",
    icon: Tags,
  },
};


/* ---------- CATEGORY HELPERS ---------- */

function normalizeLabel(label: string) {
  const normalized = label
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "_");

  const aliases: Record<string, string> = {
    MEDICATIONS: "MEDICATION",
    SYMPTOMS: "SYMPTOM",
    CARDINAL: "NUMBER",
    DISEASE: "DIAGNOSIS",
    DISEASES: "DIAGNOSIS",
  };

  return aliases[normalized] || normalized;
}

function getEntityStyle(label: string): EntityStyle {
  const normalized = normalizeLabel(label);

  return (
    entityStyles[normalized] || {
      ...entityStyles.DEFAULT,
      name: normalized
        .toLowerCase()
        .replace(/_/g, " ")
        .replace(/\b\w/g, (letter) =>
          letter.toUpperCase()
        ),
    }
  );
}


/* ---------- TEXT FORMATTING ---------- */

function cleanText(text: string) {
  return text
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function formatEntityText(entity: Entity) {
  const text = cleanText(entity.text);

  if (entity.label !== "MEASUREMENT") {
    return text;
  }

  // Round long decimal measurements for display only.
  // Keep the original value unchanged.

  return text.replace(
    /-?\d+\.\d{3,}/g,
    (value) => {
      const number = Number(value);

      if (!Number.isFinite(number)) return value;

      // Preserve very small non-zero measurements.
      if (
        number !== 0 &&
        Math.abs(number) < 0.01
      ) {
        return value;
      }

      return Number(number.toFixed(2)).toString();
    }
  );
}


/* ---------- DOCUMENT SOURCE ---------- */

function isEHRDocument(filename: string) {
  return /^EHR_Patient_[A-Za-z0-9.-]+\.txt$/i.test(
    filename
  );
}

function getDocumentTitle(
  filename: string,
  entities: Entity[]
) {
  if (!isEHRDocument(filename)) return filename;

  const patient = entities.find(
    (entity) => entity.label === "PATIENT_NAME"
  );

  return patient
    ? `EHR Record — ${patient.text}`
    : "EHR Patient Record";
}


/* ---------- ENTITY PARSER ---------- */

function parseEntities(
  raw: string | Entity[] | null | undefined
): Entity[] {
  if (!raw) return [];

  let parsed: unknown = raw;

  if (typeof raw === "string") {
    try {
      parsed = JSON.parse(raw);
    } catch {
      // Compatibility with older Python-style records.
      try {
        parsed = JSON.parse(
          raw
            .replace(/'/g, '"')
            .replace(/\bNone\b/g, "null")
        );
      } catch {
        console.error("Unable to parse entity data");
        return [];
      }
    }
  }

  if (!Array.isArray(parsed)) return [];

  return parsed
    .filter(
      (entity): entity is Entity =>
        entity !== null &&
        typeof entity === "object" &&
        typeof entity.text === "string" &&
        typeof entity.label === "string"
    )
    .map((entity) => ({
      text: entity.text,
      label: normalizeLabel(entity.label),
    }))
    .filter(
      (entity) =>
        entity.text.trim() && entity.label.trim()
    );
}


/* ---------- SHARED STYLES ---------- */

const panelClass =
  "rounded-2xl border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900";

const inputClass =
  "rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300";


/* ---------- MAIN COMPONENT ---------- */

export default function EntitiesPage() {
  const {
    user,
    token,
    loading: authLoading,
  } = useAuth();

  const router = useRouter();

  const requestRef = useRef<AbortController | null>(
    null
  );

  const libraryRef = useRef<HTMLDivElement>(null);

  const [entitiesData, setEntitiesData] =
    useState<EntityDoc[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [selectedCategory, setSelectedCategory] =
    useState("All");

  const [source, setSource] =
    useState<SourceType>("All");

  const [view, setView] =
    useState<ViewType>("grid");

  const [collapsedDocs, setCollapsedDocs] =
    useState<string[]>([]);

  const [documentPages, setDocumentPages] =
    useState<Record<string, number>>({});

  const [selectedEntity, setSelectedEntity] =
    useState<SelectedEntity | null>(null);

  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  const isLoading = loading || authLoading;


  /* ---------- AUTHENTICATION ---------- */

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);


  /* ---------- FETCH ENTITIES ---------- */

  const fetchEntities = useCallback(async () => {
    requestRef.current?.abort();

    if (!user || !token) {
      setEntitiesData([]);
      setLoading(false);
      setError(
        "Your session is unavailable. Please sign in again."
      );
      return;
    }

    const controller = new AbortController();

    requestRef.current = controller;

    setLoading(true);
    setError("");
    setSelectedEntity(null);

    try {
      const response = await fetch(
        `${API_URL}/api/entities`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
          cache: "no-store",
        }
      );

      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? "Your session has expired. Please sign in again."
            : "Unable to load clinical entities."
        );
      }

      const data = await response.json();

      if (controller.signal.aborted) return;

      if (Array.isArray(data)) {
        setEntitiesData(data);
      } else if (Array.isArray(data?.entities)) {
        setEntitiesData(data.entities);
      } else {
        throw new Error(
          "Unexpected entity data received."
        );
      }

      setDocumentPages({});

    } catch (err) {
      if (controller.signal.aborted) return;

      setEntitiesData([]);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load clinical entities."
      );

    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, [user, token]);

  useEffect(() => {
    if (authLoading || !user) return;

    fetchEntities();

    return () => requestRef.current?.abort();
  }, [authLoading, user, fetchEntities]);


  /* ---------- PARSED DOCUMENTS ---------- */

  const parsedDocuments = useMemo(
    () =>
      entitiesData.map((doc) => ({
        ...doc,
        parsedEntities: parseEntities(doc.entities),
        isEHR: isEHRDocument(doc.filename),
      })),
    [entitiesData]
  );

  const allEntities = useMemo(
    () =>
      parsedDocuments.flatMap(
        (doc) => doc.parsedEntities
      ),
    [parsedDocuments]
  );


  /* ---------- STATISTICS ---------- */

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> =
      Object.create(null);

    allEntities.forEach((entity) => {
      counts[entity.label] =
        (counts[entity.label] || 0) + 1;
    });

    return Object.entries(counts).sort(
      (a, b) => b[1] - a[1]
    );
  }, [allEntities]);

  const totalEntities = allEntities.length;

  const totalCategories = categoryCounts.length;

  const ehrDocuments = parsedDocuments.filter(
    (doc) => doc.isEHR
  ).length;

  const uploadedDocuments =
    parsedDocuments.length - ehrDocuments;

  const documentsWithEntities =
    parsedDocuments.filter(
      (doc) => doc.parsedEntities.length > 0
    ).length;

  const categoryTotal = (label: string) =>
    categoryCounts.find(
      ([category]) => category === label
    )?.[1] || 0;


  /* ---------- FILTERING ---------- */

  const filteredDocuments = useMemo(() => {
    const query = cleanText(search).toLowerCase();

    return parsedDocuments
      .filter((doc) => {
        if (source === "ehr") return doc.isEHR;
        if (source === "upload") return !doc.isEHR;
        return true;
      })
      .map((doc) => ({
        ...doc,
        filteredEntities:
          doc.parsedEntities.filter((entity) => {
            const matchesCategory =
              selectedCategory === "All" ||
              entity.label === selectedCategory;

            const matchesSearch = [
              entity.text,
              formatEntityText(entity),
              entity.label,
              getEntityStyle(entity.label).name,
              doc.filename,
              getDocumentTitle(
                doc.filename,
                doc.parsedEntities
              ),
            ].some((value) =>
              cleanText(value)
                .toLowerCase()
                .includes(query)
            );

            return (
              matchesCategory && matchesSearch
            );
          }),
      }))
      .filter(
        (doc) =>
          doc.filteredEntities.length > 0 ||
          (!query && selectedCategory === "All")
      );
  }, [
    parsedDocuments,
    search,
    selectedCategory,
    source,
  ]);

  const filteredEntityCount =
    filteredDocuments.reduce(
      (total, doc) =>
        total + doc.filteredEntities.length,
      0
    );

  useEffect(() => {
    setDocumentPages({});
  }, [search, selectedCategory, source]);

  useEffect(() => {
    if (
      !isLoading &&
      !error &&
      selectedCategory !== "All" &&
      !categoryCounts.some(
        ([label]) => label === selectedCategory
      )
    ) {
      setSelectedCategory("All");
    }
  }, [
    categoryCounts,
    selectedCategory,
    isLoading,
    error,
  ]);

  const clearFilters = () => {
    setSearch("");
    setSelectedCategory("All");
    setSource("All");
    setDocumentPages({});
  };

  const selectCategory = (label: string) => {
    setSelectedCategory((previous) =>
      previous === label ? "All" : label
    );

    setCollapsedDocs([]);

    libraryRef.current?.scrollIntoView({
      behavior: window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  };


  /* ---------- DOCUMENT CONTROLS ---------- */

  const toggleDocument = (id: string) => {
    setCollapsedDocs((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const changePage = (
    documentId: string,
    page: number
  ) => {
    setDocumentPages((previous) => ({
      ...previous,
      [documentId]: page,
    }));
  };


  /* ---------- ENTITY DETAILS ---------- */

  const closeDialog = useCallback(() => {
    setSelectedEntity(null);
    setCopied(false);
    setCopyError("");
  }, []);

  const openEntity = (
    entity: Entity,
    doc: EntityDoc
  ) => {
    setCopied(false);
    setCopyError("");

    setSelectedEntity({
      ...entity,
      filename: doc.filename,
      documentId: doc.document_id,
    });
  };

  const copyEntity = async () => {
    if (!selectedEntity) return;

    setCopyError("");

    try {
      // Copy original text, not the rounded value.
      await navigator.clipboard.writeText(
        selectedEntity.text
      );

      setCopied(true);
    } catch {
      setCopyError("Unable to copy entity text.");
    }
  };

  useEffect(() => {
    if (!copied) return;

    const timer = window.setTimeout(
      () => setCopied(false),
      2000
    );

    return () => window.clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeDialog();
    };

    window.addEventListener(
      "keydown",
      handleEscape
    );

    return () =>
      window.removeEventListener(
        "keydown",
        handleEscape
      );
  }, [closeDialog]);

  if (!authLoading && !user) return null;


  /* ---------- MAIN UI ---------- */

  return (
    <main className="min-h-screen bg-slate-50/80 p-4 transition-colors duration-300 dark:bg-slate-950 md:p-8">
      <div className="mx-auto max-w-[1600px] space-y-7">

        {/* PAGE HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-teal-600 dark:text-teal-400">
              Clinical NLP / Entities
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Clinical Entities
            </h1>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Explore structured clinical information
              from your medical records.
            </p>
          </div>

          <Button
            variant="outline"
            onClick={fetchEntities}
            disabled={isLoading || !token}
            className="rounded-xl"
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${
                isLoading
                  ? "motion-safe:animate-spin"
                  : ""
              }`}
            />

            {isLoading
              ? "Loading Entities..."
              : "Refresh Entities"}
          </Button>
        </div>


        {/* HERO BANNER */}

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-700 p-7 text-white shadow-lg md:p-10">

          <div className="absolute -right-16 -top-24 h-80 w-80 rounded-full border border-white/10" />

          <div className="absolute -bottom-40 right-16 h-96 w-96 rounded-full border border-white/10" />

          <div className="absolute right-20 top-10 hidden h-36 w-36 rotate-12 items-center justify-center rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md lg:flex">
            <Brain className="h-20 w-20 text-teal-200/60" />
          </div>

          <div className="relative z-10">

            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-medium">
              <Sparkles className="h-4 w-4 text-teal-300" />
              Clinical Information Extraction
            </div>

            <h2 className="text-2xl font-bold tracking-tight md:text-4xl">
              Clinical Entity Intelligence
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-teal-100/80 md:text-base">
              Discover diagnoses, medications,
              laboratory tests and clinical measurements
              extracted from medical documents and
              structured FHIR records.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">

              <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs">
                <Brain className="h-4 w-4 text-teal-300" />
                Hybrid NLP
              </span>

              <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs">
                <Database className="h-4 w-4 text-teal-300" />
                Structured FHIR
              </span>

              <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs">
                <ShieldCheck className="h-4 w-4 text-teal-300" />
                Academic Research
              </span>

            </div>
          </div>
        </section>


        {/* OVERVIEW STATISTICS */}

        <section
          className="space-y-4"
          aria-busy={isLoading}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">

            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Entity Overview
            </h2>

            {isLoading && (
              <div
                role="status"
                className="inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50 px-3 py-1.5 text-xs text-teal-700 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-400"
              >
                <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin" />
                Loading entity statistics...
              </div>
            )}

          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              icon={Brain}
              label="Total Entities"
              value={error ? "—" : totalEntities}
              color="teal"
              loading={isLoading}
            />

            <StatCard
              icon={FileText}
              label="Source Documents"
              value={
                error ? "—" : parsedDocuments.length
              }
              color="blue"
              loading={isLoading}
            />

            <StatCard
              icon={Tags}
              label="Entity Categories"
              value={error ? "—" : totalCategories}
              color="purple"
              loading={isLoading}
            />

            <StatCard
              icon={Activity}
              label="Documents With Entities"
              value={
                error ? "—" : documentsWithEntities
              }
              color="orange"
              loading={isLoading}
            />

          </div>
        </section>


        {/* CLINICAL HIGHLIGHTS */}

        <section className="space-y-3">

          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Clinical Highlights
          </h2>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">

            {[
              "PATIENT_NAME",
              "DIAGNOSIS",
              "MEDICATION",
              "LAB_TEST",
              "MEASUREMENT",
              "DATE",
            ].map((label) => {
              const style = getEntityStyle(label);
              const Icon = style.icon;

              return (
                <button
                  key={label}
                  type="button"
                  disabled={isLoading || !!error}
                  aria-pressed={
                    selectedCategory === label
                  }
                  onClick={() => selectCategory(label)}
                  className={`rounded-2xl border p-4 text-left transition-all duration-300 motion-safe:hover:-translate-y-1 hover:shadow-md ${style.background} ${
                    selectedCategory === label
                      ? "ring-2 ring-teal-500"
                      : ""
                  }`}
                >

                  <div className="flex items-center justify-between">
                    <Icon className="h-5 w-5" />

                    {isLoading ? (
                      <Loader2 className="h-4 w-4 motion-safe:animate-spin" />
                    ) : (
                      <ArrowUpRight className="h-4 w-4 opacity-50" />
                    )}
                  </div>

                  {isLoading ? (
                    <SkeletonBlock className="mt-4 h-8 w-16" />
                  ) : (
                    <p className="mt-4 text-3xl font-bold tabular-nums">
                      {error
                        ? "—"
                        : categoryTotal(label)}
                    </p>
                  )}

                  <p className="mt-2 text-xs font-medium">
                    {style.name}
                  </p>

                </button>
              );
            })}

          </div>
        </section>


        {/* DISTRIBUTION AND CATEGORY EXPLORER */}

        {isLoading ? (
          <DistributionSkeleton />
        ) : !error && totalEntities > 0 ? (

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">

            <Card className={`${panelClass} xl:col-span-3`}>

              <CardHeader>
                <SectionHeader
                  icon={Activity}
                  title="Entity Distribution"
                  description="Category distribution across all source documents"
                />
              </CardHeader>

              <CardContent className="space-y-5">

                {categoryCounts.map(([label, count]) => {
                  const style = getEntityStyle(label);
                  const Icon = style.icon;

                  const percentage =
                    (count / totalEntities) * 100;

                  return (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={
                        selectedCategory === label
                      }
                      onClick={() =>
                        selectCategory(label)
                      }
                      className="group block w-full rounded-lg text-left"
                    >

                      <div className="mb-2 flex items-center justify-between gap-3">

                        <span className="flex items-center gap-2 text-sm font-medium text-slate-700 group-hover:text-teal-600 dark:text-slate-300">

                          <Icon className="h-4 w-4 shrink-0" />

                          {style.name}

                        </span>

                        <span className="shrink-0 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                          {count} · {percentage.toFixed(1)}%
                        </span>

                      </div>

                      <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">

                        <div
                          className={`h-full rounded-full transition-all duration-700 ${style.bar} ${
                            selectedCategory !== "All" &&
                            selectedCategory !== label
                              ? "opacity-30"
                              : ""
                          }`}
                          style={{
                            width: `${percentage}%`,
                          }}
                        />

                      </div>
                    </button>
                  );
                })}

              </CardContent>
            </Card>


            <Card className={`${panelClass} xl:col-span-2`}>

              <CardHeader>
                <SectionHeader
                  icon={Layers}
                  title="Category Explorer"
                  description="Select a category to explore its entities"
                />
              </CardHeader>

              <CardContent className="grid grid-cols-1 content-start gap-3 sm:grid-cols-2">

                {categoryCounts.map(([label, count]) => {
                  const style = getEntityStyle(label);
                  const Icon = style.icon;

                  return (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={
                        selectedCategory === label
                      }
                      onClick={() =>
                        selectCategory(label)
                      }
                      className={`rounded-xl border p-4 text-left transition-all duration-300 motion-safe:hover:-translate-y-1 hover:shadow-md ${style.background} ${
                        selectedCategory === label
                          ? "ring-2 ring-teal-500"
                          : ""
                      }`}
                    >

                      <div className="flex items-center justify-between">
                        <Icon className="h-5 w-5" />
                        <ArrowUpRight className="h-4 w-4 opacity-50" />
                      </div>

                      <p className="mt-3 text-2xl font-bold tabular-nums">
                        {count}
                      </p>

                      <p className="mt-1 text-xs font-medium">
                        {style.name}
                      </p>

                    </button>
                  );
                })}

              </CardContent>
            </Card>

          </div>

        ) : null}


        {/* ENTITY LIBRARY */}

        <div
          ref={libraryRef}
          className="scroll-mt-6"
        >
          <Card className={panelClass}>

            <CardHeader>

              <div className="flex flex-wrap items-center justify-between gap-4">

                <SectionHeader
                  icon={Brain}
                  title="Extracted Entities"
                  description="Explore entities by document, source and category"
                />

                <div className="flex flex-wrap gap-2">

                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isLoading || !!error}
                    onClick={() =>
                      setCollapsedDocs([])
                    }
                    className="rounded-lg"
                  >
                    <ChevronDown className="mr-1 h-4 w-4" />
                    Expand All
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isLoading || !!error}
                    onClick={() =>
                      setCollapsedDocs(
                        parsedDocuments.map((doc) =>
                          String(doc.document_id)
                        )
                      )
                    }
                    className="rounded-lg"
                  >
                    <ChevronUp className="mr-1 h-4 w-4" />
                    Collapse All
                  </Button>

                </div>
              </div>

            </CardHeader>


            <CardContent className="space-y-5">

              {/* SOURCE FILTER */}

              <div className="flex flex-wrap gap-2">

                {[
                  {
                    value: "All",
                    label: "All Sources",
                    count: parsedDocuments.length,
                    icon: Layers,
                  },
                  {
                    value: "ehr",
                    label: "EHR Records",
                    count: ehrDocuments,
                    icon: Database,
                  },
                  {
                    value: "upload",
                    label: "Uploaded Reports",
                    count: uploadedDocuments,
                    icon: FileUp,
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.value}
                      type="button"
                      disabled={isLoading || !!error}
                      aria-pressed={
                        source === item.value
                      }
                      onClick={() =>
                        setSource(
                          item.value as SourceType
                        )
                      }
                      className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium transition-all ${
                        source === item.value
                          ? "border-teal-600 bg-teal-600 text-white shadow-sm"
                          : "border-slate-200 bg-slate-50 text-slate-600 hover:border-teal-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                      }`}
                    >

                      <Icon className="h-4 w-4" />

                      {item.label}

                      <span className="rounded-full bg-black/10 px-2 py-0.5">
                        {isLoading || error
                          ? "—"
                          : item.count}
                      </span>

                    </button>
                  );
                })}

              </div>


              {/* SEARCH AND FILTERS */}

              <div className="flex flex-col gap-3 lg:flex-row">

                <div className="relative flex-1">

                  <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                  <input
                    type="text"
                    value={search}
                    onChange={(event) =>
                      setSearch(event.target.value)
                    }
                    placeholder="Search entities, categories or documents..."
                    aria-label="Search entities"
                    className={`${inputClass} w-full pl-11 pr-10`}
                  />

                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}

                </div>

                <div className="flex flex-wrap items-center gap-3">

                  <div className="relative min-w-0 flex-1">

                    <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                    <select
                      value={selectedCategory}
                      onChange={(event) =>
                        setSelectedCategory(
                          event.target.value
                        )
                      }
                      aria-label="Filter entity category"
                      disabled={isLoading || !!error}
                      className={`${inputClass} w-full pl-10`}
                    >

                      <option value="All">
                        All Categories
                      </option>

                      {categoryCounts.map(([label]) => (
                        <option
                          key={label}
                          value={label}
                        >
                          {getEntityStyle(label).name}
                        </option>
                      ))}

                    </select>
                  </div>

                  <div className="flex gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-950">

                    {[
                      {
                        value: "grid",
                        icon: LayoutGrid,
                      },
                      {
                        value: "list",
                        icon: List,
                      },
                    ].map((item) => {
                      const Icon = item.icon;

                      return (
                        <button
                          key={item.value}
                          type="button"
                          aria-label={`${item.value} view`}
                          aria-pressed={
                            view === item.value
                          }
                          onClick={() =>
                            setView(
                              item.value as ViewType
                            )
                          }
                          className={`rounded-lg p-2.5 transition-all ${
                            view === item.value
                              ? "bg-teal-600 text-white shadow-sm"
                              : "text-slate-400 hover:text-teal-600"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </button>
                      );
                    })}

                  </div>
                </div>
              </div>


              {/* RESULT COUNT */}

              {!isLoading && !error && (

                <div className="flex flex-wrap items-center justify-between gap-3">

                  <p className="text-sm text-slate-500 dark:text-slate-400">

                    <span className="font-semibold text-slate-900 dark:text-white">
                      {filteredEntityCount}
                    </span>

                    {" matching entities across "}

                    {filteredDocuments.length}

                    {" documents"}

                  </p>

                  {(
                    search ||
                    selectedCategory !== "All" ||
                    source !== "All"
                  ) && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="text-xs font-medium text-teal-600 hover:underline dark:text-teal-400"
                    >
                      Clear all filters
                    </button>
                  )}

                </div>

              )}


              {/* ENTITY CONTENT */}

              <div aria-busy={isLoading}>

                {isLoading ? (

                  <EntityLibrarySkeleton view={view} />

                ) : error ? (

                  <div
                    role="alert"
                    className="flex flex-col items-center rounded-2xl border border-dashed border-red-200 bg-red-50/30 px-5 py-14 text-center dark:border-red-900 dark:bg-red-950/10"
                  >

                    <AlertCircle className="mb-4 h-10 w-10 text-red-500" />

                    <h3 className="font-semibold text-slate-900 dark:text-white">
                      Unable to load entities
                    </h3>

                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                      {error}
                    </p>

                    {token ? (
                      <Button
                        onClick={fetchEntities}
                        className="mt-5 rounded-xl bg-teal-600 text-white hover:bg-teal-700"
                      >
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Try Again
                      </Button>
                    ) : (
                      <Link
                        href="/login"
                        className="mt-5 rounded-xl bg-teal-600 px-5 py-3 text-sm text-white"
                      >
                        Sign In
                      </Link>
                    )}

                  </div>

                ) : filteredDocuments.length === 0 ? (

                  <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 px-5 py-16 text-center dark:border-slate-700 dark:bg-slate-950/50">

                    <div className="mb-5 rounded-3xl bg-teal-50 p-6 dark:bg-teal-950">
                      <Brain className="h-12 w-12 text-teal-500" />
                    </div>

                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                      {entitiesData.length === 0
                        ? "No entities extracted yet"
                        : "No matching entities"}
                    </h3>

                    <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                      {entitiesData.length === 0
                        ? "Upload a clinical report or import an EHR record to begin."
                        : "Try another search term or filter."}
                    </p>

                    {entitiesData.length === 0 ? (

                      <div className="mt-5 flex flex-wrap justify-center gap-3">

                        <Link
                          href="/dashboard"
                          className="rounded-xl bg-teal-600 px-5 py-3 text-sm text-white"
                        >
                          Upload Report
                        </Link>

                        <Link
                          href="/dashboard/ehr"
                          className="rounded-xl border border-teal-600 px-5 py-3 text-sm text-teal-600 dark:text-teal-400"
                        >
                          Explore EHR
                        </Link>

                      </div>

                    ) : (

                      <Button
                        variant="outline"
                        onClick={clearFilters}
                        className="mt-5 rounded-xl"
                      >
                        Clear Filters
                      </Button>

                    )}

                  </div>

                ) : (

                  <div className="space-y-5">

                    {filteredDocuments.map((doc) => {

                      const docId = String(
                        doc.document_id
                      );

                      const isCollapsed =
                        collapsedDocs.includes(docId);

                      const totalPages = Math.max(
                        1,
                        Math.ceil(
                          doc.filteredEntities.length /
                          PAGE_SIZE
                        )
                      );

                      const currentPage = Math.min(
                        documentPages[docId] || 1,
                        totalPages
                      );

                      const startIndex =
                        (currentPage - 1) * PAGE_SIZE;

                      const visibleEntities =
                        doc.filteredEntities.slice(
                          startIndex,
                          startIndex + PAGE_SIZE
                        );

                      const SourceIcon = doc.isEHR
                        ? Database
                        : FileText;

                      return (

                        <div
                          key={docId}
                          className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-300 hover:border-teal-300 dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-teal-800"
                        >

                          {/* DOCUMENT HEADER */}

                          <button
                            type="button"
                            onClick={() =>
                              toggleDocument(docId)
                            }
                            aria-expanded={!isCollapsed}
                            className="flex w-full items-center justify-between gap-3 bg-slate-50/70 p-5 text-left dark:bg-slate-900/70"
                          >

                            <div className="flex min-w-0 items-center gap-3">

                              <div className={`shrink-0 rounded-xl p-3 ${
                                doc.isEHR
                                  ? "bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400"
                                  : "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400"
                              }`}>
                                <SourceIcon className="h-6 w-6" />
                              </div>

                              <div className="min-w-0">

                                <h3
                                  title={doc.filename}
                                  className="truncate text-sm font-semibold text-slate-900 dark:text-white"
                                >
                                  {getDocumentTitle(
                                    doc.filename,
                                    doc.parsedEntities
                                  )}
                                </h3>

                                <div className="mt-2 flex flex-wrap items-center gap-2">

                                  <span className="rounded-md bg-teal-50 px-2 py-1 text-[10px] font-semibold text-teal-700 dark:bg-teal-950 dark:text-teal-400">
                                    {doc.isEHR
                                      ? "EHR Record"
                                      : "Uploaded Report"}
                                  </span>

                                  <span className="text-xs text-slate-500 dark:text-slate-400">
                                    {doc.filteredEntities.length}
                                    {" of "}
                                    {doc.parsedEntities.length}
                                    {" entities"}
                                  </span>

                                </div>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-3">

                              <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 dark:bg-teal-950 dark:text-teal-400">
                                {doc.filteredEntities.length}
                              </span>

                              {isCollapsed ? (
                                <ChevronDown className="h-4 w-4 text-slate-400" />
                              ) : (
                                <ChevronUp className="h-4 w-4 text-slate-400" />
                              )}

                            </div>
                          </button>


                          {/* DOCUMENT ENTITIES */}

                          {!isCollapsed && (

                            <div className="animate-in fade-in border-t border-slate-100 p-4 duration-300 dark:border-slate-800 md:p-5">

                              {visibleEntities.length === 0 ? (

                                <p className="py-8 text-center text-sm text-slate-400">
                                  No entities extracted.
                                </p>

                              ) : (

                                <div className={
                                  view === "grid"
                                    ? "grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3"
                                    : "space-y-2"
                                }>

                                  {visibleEntities.map(
                                    (entity, index) => (

                                      <EntityItem
                                        key={`${docId}-${startIndex + index}`}
                                        entity={entity}
                                        view={view}
                                        onClick={() =>
                                          openEntity(
                                            entity,
                                            doc
                                          )
                                        }
                                      />

                                    )
                                  )}

                                </div>

                              )}


                              {/* PAGINATION */}

                              {totalPages > 1 && (

                                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">

                                  <p className="text-xs text-slate-500 dark:text-slate-400">

                                    Showing {startIndex + 1}
                                    {"–"}
                                    {Math.min(
                                      startIndex + PAGE_SIZE,
                                      doc.filteredEntities.length
                                    )}
                                    {" of "}
                                    {doc.filteredEntities.length}

                                  </p>

                                  <div className="flex items-center gap-2">

                                    <Button
                                      variant="outline"
                                      size="sm"
                                      aria-label="Previous page"
                                      disabled={currentPage === 1}
                                      onClick={() =>
                                        changePage(
                                          docId,
                                          currentPage - 1
                                        )
                                      }
                                      className="rounded-lg"
                                    >
                                      <ChevronLeft className="h-4 w-4" />
                                    </Button>

                                    <span className="px-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                                      {currentPage} / {totalPages}
                                    </span>

                                    <Button
                                      variant="outline"
                                      size="sm"
                                      aria-label="Next page"
                                      disabled={
                                        currentPage === totalPages
                                      }
                                      onClick={() =>
                                        changePage(
                                          docId,
                                          currentPage + 1
                                        )
                                      }
                                      className="rounded-lg"
                                    >
                                      <ChevronRight className="h-4 w-4" />
                                    </Button>

                                  </div>
                                </div>

                              )}

                            </div>

                          )}

                        </div>

                      );
                    })}

                  </div>

                )}

              </div>
            </CardContent>
          </Card>
        </div>


        {/* CLINICAL NOTICE */}

        <div className="flex items-start gap-3 rounded-2xl border border-teal-100 bg-teal-50/50 p-4 dark:border-teal-900 dark:bg-teal-950/20">

          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-600 dark:text-teal-400" />

          <div>

            <p className="text-sm font-semibold text-teal-800 dark:text-teal-300">
              Clinical Information Notice
            </p>

            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Extracted entities represent information
              recorded in source documents. They do not
              establish current diagnoses or medical advice.
              Measurement values may be rounded for display.
              Original extracted values remain available
              in entity details.
            </p>

          </div>
        </div>


        {/* FOOTER */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">

          <p>
            Clinical NLP — Healthcare Intelligence Platform
          </p>

          <p>Clinical Entity Intelligence</p>

        </div>

      </div>


      {/* ENTITY DETAILS DIALOG */}

      {selectedEntity && (

        <EntityDetailsDialog
          entity={selectedEntity}
          copied={copied}
          copyError={copyError}
          onCopy={copyEntity}
          onClose={closeDialog}
        />

      )}

    </main>
  );
}


/* ---------- ENTITY ITEM ---------- */

function EntityItem({
  entity,
  view,
  onClick,
}: {
  entity: Entity;
  view: ViewType;
  onClick: () => void;
}) {
  const style = getEntityStyle(entity.label);
  const Icon = style.icon;

  return (
    <button
      type="button"
      onClick={onClick}
      title={entity.text}
      className={`group flex w-full min-w-0 items-start gap-3 rounded-xl border p-3.5 text-left transition-all duration-200 motion-safe:hover:-translate-y-0.5 hover:shadow-md ${style.background} ${
        view === "grid" ? "min-h-[100px]" : ""
      }`}
    >

      <div className="shrink-0 rounded-lg bg-current/5 p-2">
        <Icon className="h-4 w-4" />
      </div>

      <div className="min-w-0 flex-1">

        <p className="break-words text-sm font-semibold leading-relaxed">
          {formatEntityText(entity)}
        </p>

        <p className="mt-1.5 text-[10px] font-medium uppercase tracking-wide opacity-70">
          {style.name}
        </p>

      </div>

      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-40 transition-opacity group-hover:opacity-100" />

    </button>
  );
}


/* ---------- ENTITY DETAILS DIALOG ---------- */

function EntityDetailsDialog({
  entity,
  copied,
  copyError,
  onCopy,
  onClose,
}: {
  entity: SelectedEntity;
  copied: boolean;
  copyError: string;
  onCopy: () => void;
  onClose: () => void;
}) {
  const style = getEntityStyle(entity.label);
  const Icon = style.icon;

  const formatted = formatEntityText(entity);

  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previousFocus =
      document.activeElement as HTMLElement | null;

    const dialog = dialogRef.current;

    const focusable = () =>
      Array.from(
        dialog?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input, select, textarea, [tabindex="0"]'
        ) || []
      );

    focusable()[0]?.focus();

    const handleTab = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;

      const elements = focusable();

      const first = elements[0];
      const last = elements[elements.length - 1];

      if (!first || !last) return;

      if (
        event.shiftKey &&
        document.activeElement === first
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === last
      ) {
        event.preventDefault();
        first.focus();
      }
    };

    dialog?.addEventListener("keydown", handleTab);

    return () => {
      dialog?.removeEventListener(
        "keydown",
        handleTab
      );

      previousFocus?.focus();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="entity-dialog-title"
        onClick={(event) => event.stopPropagation()}
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto animate-in fade-in zoom-in-95 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl duration-200 dark:border-slate-800 dark:bg-slate-900"
      >

        <div className="flex items-start justify-between gap-4">

          <div className={`rounded-2xl border p-4 ${style.background}`}>
            <Icon className="h-7 w-7" />
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close entity details"
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>

        </div>

        <h2
          id="entity-dialog-title"
          className="mt-5 text-xl font-bold text-slate-900 dark:text-white"
        >
          Entity Details
        </h2>

        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Review the selected clinical entity.
        </p>

        <div className="mt-6 space-y-3">

          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950">

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Extracted Information
            </p>

            <div className="mt-2 flex items-start justify-between gap-3">

              <p className="min-w-0 break-words text-lg font-semibold text-slate-900 dark:text-white">
                {formatted}
              </p>

              <button
                type="button"
                onClick={onCopy}
                aria-label="Copy original entity text"
                title={copied ? "Copied" : "Copy original"}
                className="shrink-0 rounded-lg p-2 text-slate-400 hover:bg-teal-50 hover:text-teal-600 dark:hover:bg-teal-950"
              >
                {copied ? (
                  <Check className="h-5 w-5 text-emerald-500" />
                ) : (
                  <Copy className="h-5 w-5" />
                )}
              </button>

            </div>

            {copied && (
              <p
                role="status"
                className="mt-2 text-xs text-emerald-600"
              >
                Original entity copied successfully.
              </p>
            )}

            {copyError && (
              <p
                role="alert"
                className="mt-2 text-xs text-red-500"
              >
                {copyError}
              </p>
            )}

          </div>

          {formatted !== entity.text && (

            <DetailRow
              label="Original Extracted Value"
              value={entity.text}
            />

          )}

          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950">

            <p className="mb-2 text-xs text-slate-500 dark:text-slate-400">
              Entity Category
            </p>

            <span className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold ${style.background}`}>
              <Icon className="h-4 w-4" />
              {style.name}
            </span>

            <p className="mt-2 text-[10px] text-slate-400">
              {entity.label}
            </p>

          </div>

          <DetailRow
            label="Document Source"
            value={
              isEHRDocument(entity.filename)
                ? "EHR Record"
                : "Uploaded Report"
            }
          />

          <DetailRow
            label="Source Document"
            value={entity.filename}
          />

          <DetailRow
            label="Document ID"
            value={String(entity.documentId)}
          />

        </div>

        <Button
          onClick={onClose}
          className="mt-6 w-full rounded-xl bg-teal-600 text-white hover:bg-teal-700"
        >
          Close Details
        </Button>

      </div>
    </div>
  );
}


/* ---------- SECTION HEADER ---------- */

function SectionHeader({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-center gap-3">

      <div className="shrink-0 rounded-xl bg-teal-50 p-3 text-teal-600 dark:bg-teal-950 dark:text-teal-400">
        <Icon className="h-5 w-5" />
      </div>

      <div>
        <CardTitle className="text-lg">
          {title}
        </CardTitle>

        <CardDescription className="mt-1">
          {description}
        </CardDescription>
      </div>

    </div>
  );
}


/* ---------- SHIMMER BLOCK ---------- */

function SkeletonBlock({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`clinical-shimmer rounded-lg bg-slate-200 dark:bg-slate-800 ${className}`}
    />
  );
}


/* ---------- STATISTICS CARD ---------- */

function StatCard({
  icon: Icon,
  label,
  value,
  color,
  loading = false,
}: {
  icon: LucideIcon;
  label: string;
  value: number | string;
  color: string;
  loading?: boolean;
}) {
  const colors: Record<string, string> = {
    teal: "bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400",
    blue: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400",
    purple: "bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400",
    orange: "bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400",
  };

  return (
    <Card
      aria-busy={loading}
      className={`${panelClass} group transition-all duration-300 motion-safe:hover:-translate-y-1 hover:shadow-lg`}
    >

      <CardContent className="p-5">

        <div className="flex items-center justify-between">

          <div className={`rounded-xl p-3 ${colors[color]}`}>
            <Icon className="h-6 w-6" />
          </div>

          {loading ? (
            <Loader2 className="h-5 w-5 text-teal-500 motion-safe:animate-spin" />
          ) : (
            <Activity className="h-5 w-5 text-slate-300 group-hover:text-teal-500 dark:text-slate-600" />
          )}

        </div>

        {loading ? (

          <SkeletonBlock className="mt-5 h-9 w-24" />

        ) : (

          <p className="mt-5 text-4xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
            {value}
          </p>

        )}

        <p className="mt-2 text-sm font-medium text-slate-500 dark:text-slate-400">
          {label}
        </p>

      </CardContent>
    </Card>
  );
}


/* ---------- LOADING MESSAGE ---------- */

function LoadingMessage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div
      role="status"
      className="flex items-center gap-3 rounded-xl border border-teal-100 bg-teal-50/70 p-4 dark:border-teal-900 dark:bg-teal-950/30"
    >

      <div className="rounded-xl bg-teal-100 p-2.5 dark:bg-teal-900">
        <Loader2 className="h-5 w-5 text-teal-600 motion-safe:animate-spin dark:text-teal-400" />
      </div>

      <div>

        <p className="text-sm font-semibold text-teal-700 dark:text-teal-400">
          {title}
        </p>

        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {description}
        </p>

      </div>
    </div>
  );
}


/* ---------- DISTRIBUTION SKELETON ---------- */

function DistributionSkeleton() {
  return (
    <div
      className="grid grid-cols-1 gap-5 xl:grid-cols-5"
      aria-busy="true"
    >

      <Card className={`${panelClass} xl:col-span-3`}>

        <CardHeader>
          <SectionHeader
            icon={Activity}
            title="Entity Distribution"
            description="Loading extracted entity categories"
          />
        </CardHeader>

        <CardContent className="space-y-5">

          {[72, 54, 86, 43, 61, 38].map(
            (width, index) => (

              <div key={index} aria-hidden="true">

                <div className="mb-3 flex items-center justify-between">
                  <SkeletonBlock className="h-3.5 w-28" />
                  <SkeletonBlock className="h-3 w-20" />
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">

                  <div
                    className="clinical-shimmer h-full rounded-full bg-slate-200 dark:bg-slate-700"
                    style={{
                      width: `${width}%`,
                    }}
                  />

                </div>
              </div>

            )
          )}

          <div
            role="status"
            className="flex items-center justify-center gap-2 pt-2 text-xs text-teal-600 dark:text-teal-400"
          >
            <Loader2 className="h-4 w-4 motion-safe:animate-spin" />
            Loading entity distribution...
          </div>

        </CardContent>
      </Card>

      <Card className={`${panelClass} xl:col-span-2`}>

        <CardHeader>
          <SectionHeader
            icon={Layers}
            title="Category Explorer"
            description="Loading clinical categories"
          />
        </CardHeader>

        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">

          {Array.from({ length: 6 }).map(
            (_, index) => (

              <div
                key={index}
                aria-hidden="true"
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50"
              >

                <div className="flex items-center justify-between">
                  <SkeletonBlock className="h-6 w-6" />
                  <SkeletonBlock className="h-4 w-4" />
                </div>

                <SkeletonBlock className="mt-4 h-7 w-14" />
                <SkeletonBlock className="mt-3 h-3 w-24 max-w-full" />

              </div>

            )
          )}

        </CardContent>
      </Card>

    </div>
  );
}


/* ---------- ENTITY LIBRARY SKELETON ---------- */

function EntityLibrarySkeleton({
  view,
}: {
  view: ViewType;
}) {
  return (
    <div className="space-y-5">

      <LoadingMessage
        title="Fetching clinical entities..."
        description="Please wait while your extracted clinical information loads."
      />

      {Array.from({ length: 2 }).map(
        (_, documentIndex) => (

          <div
            key={documentIndex}
            aria-hidden="true"
            className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800"
          >

            <div className="flex items-center justify-between gap-3 bg-slate-50/70 p-5 dark:bg-slate-900/70">

              <div className="flex min-w-0 flex-1 items-center gap-3">

                <SkeletonBlock className="h-12 w-12 shrink-0 rounded-xl" />

                <div className="min-w-0 flex-1 space-y-3">
                  <SkeletonBlock className="h-4 w-40 max-w-full" />
                  <SkeletonBlock className="h-3 w-24 max-w-full" />
                </div>

              </div>

              <SkeletonBlock className="h-6 w-10 rounded-full" />

            </div>

            <div className={`border-t border-slate-100 p-5 dark:border-slate-800 ${
              view === "grid"
                ? "grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3"
                : "space-y-3"
            }`}>

              {Array.from({
                length: view === "grid" ? 6 : 4,
              }).map((_, index) => (

                <div
                  key={index}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 p-4 dark:border-slate-800"
                >

                  <SkeletonBlock className="h-9 w-9 shrink-0" />

                  <div className="min-w-0 flex-1 space-y-3">
                    <SkeletonBlock className="h-4 w-full" />
                    <SkeletonBlock className="h-3 w-20 max-w-full" />
                  </div>

                </div>

              ))}

            </div>
          </div>

        )
      )}

      <div className="flex items-center justify-center gap-2 py-3 text-xs font-medium text-teal-600 dark:text-teal-400">

        <div
          aria-hidden="true"
          className="flex items-center gap-1.5"
        >

          {[0, 1, 2].map((index) => (

            <span
              key={index}
              className="h-1.5 w-1.5 rounded-full bg-teal-500 motion-safe:animate-bounce"
              style={{
                animationDelay: `${index * 150}ms`,
              }}
            />

          ))}

        </div>

        Loading clinical intelligence

      </div>
    </div>
  );
}


/* ---------- DETAIL ROW ---------- */

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950">

      <p className="text-xs text-slate-500 dark:text-slate-400">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-medium text-slate-800 dark:text-slate-200">
        {value}
      </p>

    </div>
  );
}
