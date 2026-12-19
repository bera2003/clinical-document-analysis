
"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  Brain, FileText, Search, Activity, Sparkles, Layers,
  Tags, ChevronDown, ChevronUp, RefreshCw, LayoutGrid,
  List, X, Copy, Check, AlertCircle, Pill, Calendar,
  User, Hash, HeartPulse, ArrowUpRight, Loader2,
  type LucideIcon,
} from "lucide-react";

import {
  Card, CardContent, CardHeader, CardTitle, CardDescription,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";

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

type SelectedEntity = {
  text: string;
  label: string;
  filename: string;
  documentId: number | string;
};

type ViewType = "grid" | "list";

/* ---------- ENTITY STYLES ---------- */

const entityStyles: Record<string, {
  background: string;
  bar: string;
  icon: LucideIcon;
}> = {
  PERSON: {
    background: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-900",
    bar: "bg-blue-500",
    icon: User,
  },
  DATE: {
    background: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-300 dark:border-purple-900",
    bar: "bg-purple-500",
    icon: Calendar,
  },
  MEDICATION: {
    background: "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950 dark:text-teal-300 dark:border-teal-900",
    bar: "bg-teal-500",
    icon: Pill,
  },
  MEDICATIONS: {
    background: "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950 dark:text-teal-300 dark:border-teal-900",
    bar: "bg-teal-500",
    icon: Pill,
  },
  PRODUCT: {
    background: "bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950 dark:text-cyan-300 dark:border-cyan-900",
    bar: "bg-cyan-500",
    icon: Tags,
  },
  SYMPTOM: {
    background: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-900",
    bar: "bg-rose-500",
    icon: HeartPulse,
  },
  SYMPTOMS: {
    background: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-900",
    bar: "bg-rose-500",
    icon: HeartPulse,
  },
  CARDINAL: {
    background: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-900",
    bar: "bg-amber-500",
    icon: Hash,
  },
  NUMBER: {
    background: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-900",
    bar: "bg-amber-500",
    icon: Hash,
  },
  DISEASE: {
    background: "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950 dark:text-orange-300 dark:border-orange-900",
    bar: "bg-orange-500",
    icon: Activity,
  },
  ORG: {
    background: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-300 dark:border-indigo-900",
    bar: "bg-indigo-500",
    icon: Layers,
  },
  DEFAULT: {
    background: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
    bar: "bg-slate-500",
    icon: Tags,
  },
};

function getEntityStyle(label: string) {
  return entityStyles[label.toUpperCase()] || entityStyles.DEFAULT;
}

/* ---------- EXISTING ENTITY PARSER ---------- */

function parseEntities(
  raw: string | Entity[] | null | undefined
): Entity[] {
  if (!raw) return [];

  let parsed: unknown = raw;

  if (typeof raw === "string") {
    try {
      parsed = JSON.parse(raw);
    } catch {
      try {
        const fixed = raw
          .replace(/'/g, '"')
          .replace(/None/g, "null");

        parsed = JSON.parse(fixed);
      } catch {
        console.error("Entity parse failed");
        return [];
      }
    }
  }

  if (!Array.isArray(parsed)) return [];

  return parsed.filter(
    (entity): entity is Entity =>
      entity !== null &&
      typeof entity === "object" &&
      typeof entity.text === "string" &&
      typeof entity.label === "string"
  );
}

/* ---------- MAIN COMPONENT ---------- */

export default function EntitiesPage() {
  const { user, token, loading: authLoading } = useAuth();
  const router = useRouter();

  const [entitiesData, setEntitiesData] = useState<EntityDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [view, setView] = useState<ViewType>("grid");
  const [collapsedDocs, setCollapsedDocs] = useState<string[]>([]);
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

  const fetchEntities = useCallback(async (signal?: AbortSignal) => {
    if (!user || !token) {
      setLoading(false);
      setError("Your session is unavailable. Please sign in again.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/entities`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal,
        }
      );

      if (!res.ok) {
        throw new Error(
          res.status === 401
            ? "Your session has expired. Please sign in again."
            : "Unable to load clinical entities. Please try again."
        );
      }

      const data = await res.json();

      if (signal?.aborted) return;

      if (Array.isArray(data)) {
        setEntitiesData(data);
      } else if (Array.isArray(data?.entities)) {
        setEntitiesData(data.entities);
      } else {
        throw new Error("Unexpected entity data received.");
      }
    } catch (err) {
      if (signal?.aborted) return;

      console.error("Failed to fetch entities:", err);
      setEntitiesData([]);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load clinical entities. Please try again."
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [user, token]);

  useEffect(() => {
    if (authLoading || !user) return;

    const controller = new AbortController();

    fetchEntities(controller.signal);

    return () => controller.abort();
  }, [authLoading, user, fetchEntities]);

  /* ---------- PARSED DOCUMENTS ---------- */

  const parsedDocuments = useMemo(() => {
    return entitiesData.map((doc) => ({
      ...doc,
      parsedEntities: parseEntities(doc.entities),
    }));
  }, [entitiesData]);

  const allEntities = useMemo(() => {
    return parsedDocuments.flatMap((doc) =>
      doc.parsedEntities.map((entity) => ({
        ...entity,
        filename: doc.filename,
        documentId: doc.document_id,
      }))
    );
  }, [parsedDocuments]);

  /* ---------- STATISTICS ---------- */

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = Object.create(null);

    allEntities.forEach((entity) => {
      counts[entity.label] = (counts[entity.label] || 0) + 1;
    });

    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [allEntities]);

  const totalEntities = allEntities.length;
  const totalCategories = categoryCounts.length;

  const documentsWithEntities = parsedDocuments.filter(
    (doc) => doc.parsedEntities.length > 0
  ).length;

  useEffect(() => {
    if (
      !isLoading &&
      !error &&
      selectedCategory !== "All" &&
      !categoryCounts.some(([label]) => label === selectedCategory)
    ) {
      setSelectedCategory("All");
    }
  }, [categoryCounts, selectedCategory, isLoading, error]);

  /* ---------- SEARCH AND FILTER ---------- */

  const filteredDocuments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return parsedDocuments
      .map((doc) => ({
        ...doc,
        filteredEntities: doc.parsedEntities.filter((entity) => {
          const matchesCategory =
            selectedCategory === "All" ||
            entity.label === selectedCategory;

          const matchesSearch =
            entity.text.toLowerCase().includes(query) ||
            entity.label.toLowerCase().includes(query) ||
            doc.filename.toLowerCase().includes(query);

          return matchesCategory && matchesSearch;
        }),
      }))
      .filter((doc) => {
        if (!query && selectedCategory === "All") return true;
        return doc.filteredEntities.length > 0;
      });
  }, [parsedDocuments, search, selectedCategory]);

  const filteredEntityCount = filteredDocuments.reduce(
    (total, doc) => total + doc.filteredEntities.length,
    0
  );

  /* ---------- EXPAND / COLLAPSE ---------- */

  const toggleDocument = (id: string) => {
    setCollapsedDocs((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const expandAll = () => setCollapsedDocs([]);

  const collapseAll = () => {
    setCollapsedDocs(
      parsedDocuments.map((doc) => String(doc.document_id))
    );
  };

  const clearFilters = () => {
    setSearch("");
    setSelectedCategory("All");
  };

  /* ---------- COPY ENTITY ---------- */

  const copyEntity = async () => {
    if (!selectedEntity) return;

    setCopyError("");

    try {
      await navigator.clipboard.writeText(selectedEntity.text);
      setCopied(true);
    } catch (err) {
      console.error("Unable to copy entity:", err);
      setCopyError("Unable to copy text. Please try again.");
    }
  };

  useEffect(() => {
    if (!copied) return;

    const timer = window.setTimeout(() => {
      setCopied(false);
    }, 2000);

    return () => window.clearTimeout(timer);
  }, [copied]);

  const closeDialog = useCallback(() => {
    setSelectedEntity(null);
    setCopied(false);
    setCopyError("");
  }, []);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeDialog();
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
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
              Explore and analyze extracted clinical information.
            </p>
          </div>

          <Button
            variant="outline"
            onClick={() => fetchEntities()}
            disabled={isLoading || !token}
            className="rounded-xl border-slate-200 dark:border-slate-700"
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${
                isLoading ? "motion-safe:animate-spin" : ""
              }`}
            />
            {isLoading ? "Loading Entities..." : "Refresh Entities"}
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
              Natural Language Processing
            </div>
            <h2 className="text-2xl font-bold tracking-tight md:text-4xl">
              Clinical Entity Intelligence
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-teal-100/80 md:text-base">
              Discover meaningful clinical information extracted
              from medical documents using intelligent natural
              language processing.
            </p>
          </div>
        </section>

        {/* STATISTICS CARDS */}

        <section className="space-y-3" aria-busy={isLoading}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Entity Overview
            </h2>

            {isLoading && (
              <div role="status" className="inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-700 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-400">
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
              value={error ? "—" : entitiesData.length}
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
              value={error ? "—" : documentsWithEntities}
              color="orange"
              loading={isLoading}
            />
          </div>
        </section>

        {/* ENTITY DISTRIBUTION */}

        {isLoading ? (
          <DistributionSkeleton />
        ) : !error && totalEntities > 0 ? (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">

            {/* DISTRIBUTION CHART */}

            <Card className="rounded-2xl border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 xl:col-span-3">
              <CardHeader>
                <SectionHeader
                  icon={Activity}
                  title="Entity Distribution"
                  description="Breakdown of extracted entity categories"
                />
              </CardHeader>

              <CardContent className="space-y-5">
                {categoryCounts.map(([label, count]) => {
                  const percentage = (count / totalEntities) * 100;
                  const style = getEntityStyle(label);

                  return (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={selectedCategory === label}
                      onClick={() =>
                        setSelectedCategory(
                          selectedCategory === label ? "All" : label
                        )
                      }
                      className="group block w-full rounded-lg text-left"
                    >
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <span className="text-sm font-medium text-slate-700 group-hover:text-teal-600 dark:text-slate-300 dark:group-hover:text-teal-400">
                          {label}
                        </span>
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {count} entities · {percentage.toFixed(1)}%
                        </span>
                      </div>

                      <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${style.bar} ${
                            selectedCategory !== "All" &&
                            selectedCategory !== label
                              ? "opacity-30"
                              : "opacity-100"
                          }`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </CardContent>
            </Card>

            {/* CATEGORY EXPLORER */}

            <Card className="rounded-2xl border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 xl:col-span-2">
              <CardHeader>
                <SectionHeader
                  icon={Layers}
                  title="Category Explorer"
                  description="Select a category to filter entities"
                  purple
                />
              </CardHeader>

              <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {categoryCounts.map(([label, count]) => {
                  const style = getEntityStyle(label);
                  const Icon = style.icon;

                  return (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={selectedCategory === label}
                      onClick={() =>
                        setSelectedCategory(
                          selectedCategory === label ? "All" : label
                        )
                      }
                      className={`rounded-xl border p-4 text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${style.background} ${
                        selectedCategory === label
                          ? "ring-2 ring-teal-500"
                          : ""
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Icon className="h-5 w-5" />
                        <ArrowUpRight className="h-4 w-4 opacity-50" />
                      </div>
                      <p className="mt-3 text-2xl font-bold">{count}</p>
                      <p className="mt-1 break-all text-xs font-medium">
                        {label}
                      </p>
                    </button>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        ) : null}

        {/* ENTITY LIBRARY */}

        <Card className="rounded-2xl border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <SectionHeader
                icon={Brain}
                title="Extracted Entities"
                description="Browse entities grouped by clinical document"
              />

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={expandAll}
                  disabled={isLoading || !!error}
                  className="rounded-lg"
                >
                  <ChevronDown className="mr-1 h-4 w-4" />
                  Expand All
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={collapseAll}
                  disabled={isLoading || !!error}
                  className="rounded-lg"
                >
                  <ChevronUp className="mr-1 h-4 w-4" />
                  Collapse All
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-5">

            {/* SEARCH AND FILTER */}

            <div className="flex flex-col gap-3 lg:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search entities, categories or documents..."
                  aria-label="Search entities"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-10 text-sm text-slate-800 outline-none transition-all focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  aria-label="Filter entity category"
                  disabled={isLoading || !!error}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                >
                  <option value="All">All Categories</option>

                  {categoryCounts.map(([label]) => (
                    <option key={label} value={label}>
                      {label}
                    </option>
                  ))}
                </select>

                {/* VIEW SWITCHER */}

                <div className="flex gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-950">
                  <button
                    type="button"
                    onClick={() => setView("grid")}
                    title="Grid view"
                    aria-label="Grid view"
                    aria-pressed={view === "grid"}
                    className={`rounded-lg p-2.5 transition-all ${
                      view === "grid"
                        ? "bg-teal-600 text-white shadow-sm"
                        : "text-slate-400 hover:text-teal-600"
                    }`}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setView("list")}
                    title="List view"
                    aria-label="List view"
                    aria-pressed={view === "list"}
                    className={`rounded-lg p-2.5 transition-all ${
                      view === "list"
                        ? "bg-teal-600 text-white shadow-sm"
                        : "text-slate-400 hover:text-teal-600"
                    }`}
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* RESULTS COUNT */}

            {!isLoading && !error && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Showing{" "}
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {filteredEntityCount}
                  </span>{" "}
                  of {totalEntities} entities
                </p>

                {(search || selectedCategory !== "All") && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-xs font-medium text-teal-600 hover:underline dark:text-teal-400"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}

            {/* ENTITY CONTENT */}

            <div aria-busy={isLoading}>
              {isLoading ? (
                <EntityLibrarySkeleton view={view} />
              ) : error ? (

                /* ERROR STATE */

                <div role="alert" className="flex flex-col items-center rounded-2xl border border-dashed border-red-200 bg-red-50/30 px-5 py-14 text-center dark:border-red-900 dark:bg-red-950/10">
                  <div className="mb-4 rounded-2xl bg-red-100 p-4 dark:bg-red-950">
                    <AlertCircle className="h-9 w-9 text-red-500" />
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    Unable to load entities
                  </h3>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    {error}
                  </p>
                  {token ? (
                    <Button
                      onClick={() => fetchEntities()}
                      className="mt-5 rounded-xl bg-teal-600 text-white hover:bg-teal-700"
                    >
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Try Again
                    </Button>
                  ) : (
                    <Link
                      href="/login"
                      className="mt-5 rounded-xl bg-teal-600 px-5 py-3 text-sm font-medium text-white hover:bg-teal-700"
                    >
                      Sign In
                    </Link>
                  )}
                </div>

              ) : filteredDocuments.length === 0 ? (

                /* EMPTY STATE */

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
                      ? "Upload and process a clinical document to discover extracted entities."
                      : "Try a different search term or category filter."}
                  </p>

                  {entitiesData.length === 0 ? (
                    <Link
                      href="/dashboard"
                      className="mt-5 rounded-xl bg-teal-600 px-5 py-3 text-sm font-medium text-white hover:bg-teal-700"
                    >
                      Go to Dashboard
                    </Link>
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

                /* DOCUMENT CARDS */

                <div className={
                  view === "grid"
                    ? "grid grid-cols-1 gap-4 xl:grid-cols-2"
                    : "space-y-4"
                }>
                  {filteredDocuments.map((doc, index) => {
                    const docId = String(doc.document_id ?? index);
                    const isCollapsed = collapsedDocs.includes(docId);

                    return (
                      <div
                        key={docId}
                        className="self-start overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-300 hover:border-teal-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-teal-800"
                      >
                        <button
                          type="button"
                          onClick={() => toggleDocument(docId)}
                          aria-expanded={!isCollapsed}
                          className="flex w-full items-center justify-between gap-3 bg-slate-50/70 p-5 text-left dark:bg-slate-900/70"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="shrink-0 rounded-xl bg-blue-50 p-3 dark:bg-blue-950">
                              <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div className="min-w-0">
                              <h3
                                title={doc.filename}
                                className="truncate text-sm font-semibold text-slate-900 dark:text-white"
                              >
                                {doc.filename}
                              </h3>
                              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                {doc.filteredEntities.length} of{" "}
                                {doc.parsedEntities.length} entities
                              </p>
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

                        {!isCollapsed && (
                          <div className="animate-in fade-in border-t border-slate-100 p-5 duration-300 dark:border-slate-800">
                            {doc.filteredEntities.length === 0 ? (
                              <div className="py-6 text-center text-sm text-slate-400">
                                No entities extracted
                              </div>
                            ) : (
                              <div className="flex flex-wrap gap-2.5">
                                {doc.filteredEntities.map((entity, idx) => {
                                  const style = getEntityStyle(entity.label);
                                  const Icon = style.icon;

                                  return (
                                    <button
                                      key={`${docId}-${idx}`}
                                      type="button"
                                      onClick={() => {
                                        setCopied(false);
                                        setCopyError("");
                                        setSelectedEntity({
                                          ...entity,
                                          filename: doc.filename,
                                          documentId: doc.document_id,
                                        });
                                      }}
                                      className={`inline-flex max-w-full flex-wrap items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${style.background}`}
                                    >
                                      <Icon className="h-3.5 w-3.5 shrink-0" />
                                      <span className="min-w-0 break-all">
                                        {entity.text}
                                      </span>
                                      <span className="break-all border-l border-current/20 pl-2 text-[10px] opacity-70">
                                        {entity.label}
                                      </span>
                                    </button>
                                  );
                                })}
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

        {/* FOOTER */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <p>Clinical NLP — Healthcare Intelligence Platform</p>
          <p>Clinical Entity Intelligence</p>
        </div>
      </div>

      {/* ENTITY DETAILS DIALOG */}

      {selectedEntity && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={closeDialog}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="entity-dialog-title"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90dvh] w-full max-w-lg overflow-y-auto animate-in fade-in zoom-in-95 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl duration-200 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="rounded-2xl bg-teal-50 p-4 dark:bg-teal-950">
                <Brain className="h-7 w-7 text-teal-600 dark:text-teal-400" />
              </div>

              <button
                type="button"
                autoFocus
                onClick={closeDialog}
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
              Information about the selected extracted entity.
            </p>

            <div className="mt-6 space-y-3">
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Extracted Text
                </p>

                <div className="mt-2 flex items-center justify-between gap-3">
                  <p className="min-w-0 break-all text-lg font-semibold text-slate-900 dark:text-white">
                    {selectedEntity.text}
                  </p>

                  <button
                    type="button"
                    onClick={copyEntity}
                    aria-label="Copy entity text"
                    title={copied ? "Copied" : "Copy text"}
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
                  <p role="status" className="mt-2 text-xs text-emerald-600 dark:text-emerald-400">
                    Entity copied successfully!
                  </p>
                )}

                {copyError && (
                  <p role="alert" className="mt-2 text-xs text-red-500">
                    {copyError}
                  </p>
                )}
              </div>

              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950">
                <p className="mb-2 text-xs text-slate-500 dark:text-slate-400">
                  Entity Category
                </p>
                <span className={`inline-block rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                  getEntityStyle(selectedEntity.label).background
                }`}>
                  {selectedEntity.label}
                </span>
              </div>

              <DetailRow
                label="Source Document"
                value={selectedEntity.filename}
              />
              <DetailRow
                label="Document ID"
                value={String(selectedEntity.documentId)}
              />
            </div>

            <Button
              onClick={closeDialog}
              className="mt-6 w-full rounded-xl bg-teal-600 text-white hover:bg-teal-700"
            >
              Close Details
            </Button>
          </div>
        </div>
      )}
    </main>
  );
}

/* ---------- SECTION HEADER ---------- */

function SectionHeader({
  icon: Icon,
  title,
  description,
  purple = false,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  purple?: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className={`rounded-xl p-3 ${
        purple
          ? "bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400"
          : "bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400"
      }`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <CardTitle className="text-lg">{title}</CardTitle>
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

/* ---------- LOADING MESSAGE ---------- */

function LoadingMessage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div role="status" className="flex items-center gap-3 rounded-xl border border-teal-100 bg-teal-50/70 p-4 dark:border-teal-900 dark:bg-teal-950/30">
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
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-5" aria-busy="true">

      {/* CHART SKELETON */}

      <Card className="rounded-2xl border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 xl:col-span-3">
        <CardHeader>
          <SectionHeader
            icon={Activity}
            title="Entity Distribution"
            description="Loading extracted entity categories"
          />
        </CardHeader>

        <CardContent className="space-y-5">
          {[72, 54, 86, 43, 61].map((width, index) => (
            <div key={index} aria-hidden="true">
              <div className="mb-3 flex items-center justify-between gap-3">
                <SkeletonBlock className="h-3.5 w-24" />
                <SkeletonBlock className="h-3 w-28" />
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800/50">
                <div
                  className="clinical-shimmer h-full rounded-full bg-slate-200 dark:bg-slate-700"
                  style={{ width: `${width}%` }}
                />
              </div>
            </div>
          ))}

          <div role="status" className="flex items-center justify-center gap-2 pt-2 text-xs text-teal-600 dark:text-teal-400">
            <Loader2 className="h-4 w-4 motion-safe:animate-spin" />
            Loading entity distribution...
          </div>
        </CardContent>
      </Card>

      {/* CATEGORY SKELETON */}

      <Card className="rounded-2xl border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 xl:col-span-2">
        <CardHeader>
          <SectionHeader
            icon={Layers}
            title="Category Explorer"
            description="Loading entity categories"
            purple
          />
        </CardHeader>

        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[0, 1, 2, 3].map((index) => (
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
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

/* ---------- ENTITY LIBRARY SKELETON ---------- */

function EntityLibrarySkeleton({ view }: { view: ViewType }) {
  return (
    <div className="space-y-5">
      <LoadingMessage
        title="Fetching clinical entities..."
        description="Please wait while your extracted clinical information loads."
      />

      <div
        aria-hidden="true"
        className={
          view === "grid"
            ? "grid grid-cols-1 gap-4 xl:grid-cols-2"
            : "space-y-4"
        }
      >
        {Array.from({
          length: view === "grid" ? 4 : 3,
        }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950/50"
          >
            {/* DOCUMENT HEADER SKELETON */}

            <div className="flex items-center justify-between gap-3 bg-slate-50/70 p-5 dark:bg-slate-900/70">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <SkeletonBlock className="h-11 w-11 shrink-0 rounded-xl" />

                <div className="min-w-0 flex-1 space-y-3">
                  <SkeletonBlock className="h-3.5 w-40 max-w-full" />
                  <SkeletonBlock className="h-2.5 w-24 max-w-full" />
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <SkeletonBlock className="h-6 w-10 rounded-full" />
                <SkeletonBlock className="h-4 w-4" />
              </div>
            </div>

            {/* ENTITY CHIP SKELETON */}

            <div className="flex flex-wrap gap-2.5 border-t border-slate-100 p-5 dark:border-slate-800">
              {(view === "grid"
                ? [100, 125, 85, 110, 95]
                : [110, 145, 90, 130, 100, 120, 80]
              ).map((width, chip) => (
                <div
                  key={chip}
                  className="clinical-shimmer h-9 max-w-full rounded-xl bg-slate-200 dark:bg-slate-800"
                  style={{ width: `${width}px` }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* ANIMATED LOADING FOOTER */}

      <div className="flex items-center justify-center gap-2 py-3 text-xs font-medium text-teal-600 dark:text-teal-400">
        <div aria-hidden="true" className="flex items-center gap-1.5">
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className="h-1.5 w-1.5 rounded-full bg-teal-500 motion-safe:animate-bounce"
              style={{ animationDelay: `${index * 150}ms` }}
            />
          ))}
        </div>
        Loading clinical intelligence
      </div>
    </div>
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
      className="group rounded-2xl border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
    >
      <CardContent>
        <div className="flex items-center justify-between">
          <div className={`rounded-xl p-3 ${colors[color]}`}>
            <Icon className="h-6 w-6" />
          </div>

          {loading ? (
            <Loader2 className="h-5 w-5 text-teal-500 motion-safe:animate-spin" />
          ) : (
            <Activity className="h-5 w-5 text-slate-300 transition-colors group-hover:text-teal-500 dark:text-slate-600" />
          )}
        </div>

        {loading ? (
          <div className="mt-5 flex h-10 items-center">
            <SkeletonBlock className="h-9 w-24" />
          </div>
        ) : (
          <p className="mt-5 text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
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
      <p className="mt-1 break-all text-sm font-medium text-slate-800 dark:text-slate-200">
        {value}
      </p>
    </div>
  );
}
