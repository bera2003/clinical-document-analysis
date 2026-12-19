
"use client";

import { useEffect, useState, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  Brain,
  FileText,
  Search,
  Activity,
  Sparkles,
  Layers,
  Tags,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  LayoutGrid,
  List,
  X,
  Copy,
  Check,
  AlertCircle,
  Pill,
  Calendar,
  User,
  Hash,
  HeartPulse,
  ArrowUpRight,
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

const entityStyles: Record<
  string,
  {
    background: string;
    bar: string;
    icon: LucideIcon;
  }
> = {
  PERSON: {
    background:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-900",
    bar: "bg-blue-500",
    icon: User,
  },

  DATE: {
    background:
      "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-300 dark:border-purple-900",
    bar: "bg-purple-500",
    icon: Calendar,
  },

  MEDICATION: {
    background:
      "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950 dark:text-teal-300 dark:border-teal-900",
    bar: "bg-teal-500",
    icon: Pill,
  },

  MEDICATIONS: {
    background:
      "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950 dark:text-teal-300 dark:border-teal-900",
    bar: "bg-teal-500",
    icon: Pill,
  },

  PRODUCT: {
    background:
      "bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950 dark:text-cyan-300 dark:border-cyan-900",
    bar: "bg-cyan-500",
    icon: Tags,
  },

  SYMPTOM: {
    background:
      "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-900",
    bar: "bg-rose-500",
    icon: HeartPulse,
  },

  SYMPTOMS: {
    background:
      "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-900",
    bar: "bg-rose-500",
    icon: HeartPulse,
  },

  CARDINAL: {
    background:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-900",
    bar: "bg-amber-500",
    icon: Hash,
  },

  NUMBER: {
    background:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-900",
    bar: "bg-amber-500",
    icon: Hash,
  },

  DISEASE: {
    background:
      "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950 dark:text-orange-300 dark:border-orange-900",
    bar: "bg-orange-500",
    icon: Activity,
  },

  ORG: {
    background:
      "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-300 dark:border-indigo-900",
    bar: "bg-indigo-500",
    icon: Layers,
  },

  DEFAULT: {
    background:
      "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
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

  /* ---------- AUTHENTICATION ---------- */

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  /* ---------- EXISTING API ---------- */

  const fetchEntities = async () => {
    if (!user || !token) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/entities`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) {
        throw new Error("Unable to fetch entities.");
      }

      const data = await res.json();

      if (Array.isArray(data)) {
        setEntitiesData(data);
      } else if (Array.isArray(data?.entities)) {
        setEntitiesData(data.entities);
      } else {
        setEntitiesData([]);
      }
    } catch (err) {
      console.error("Failed to fetch entities:", err);
      setEntitiesData([]);
      setError("Unable to load clinical entities. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user || !token) return;

    fetchEntities();
  }, [user, token]);

  /* ---------- PARSED DOCUMENTS ---------- */

  const parsedDocuments = useMemo(() => {
    return entitiesData.map((doc) => ({
      ...doc,
      parsedEntities: parseEntities(doc.entities),
    }));
  }, [entitiesData]);

  /* ---------- ALL ENTITIES ---------- */

  const allEntities = useMemo(() => {
    return parsedDocuments.flatMap((doc) =>
      doc.parsedEntities.map((entity) => ({
        ...entity,
        filename: doc.filename,
        documentId: doc.document_id,
      }))
    );
  }, [parsedDocuments]);

  /* ---------- ENTITY STATISTICS ---------- */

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
        if (!query && selectedCategory === "All") {
          return true;
        }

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

  const expandAll = () => {
    setCollapsedDocs([]);
  };

  const collapseAll = () => {
    setCollapsedDocs(
      parsedDocuments.map((doc) => String(doc.document_id))
    );
  };

  /* ---------- COPY ENTITY ---------- */

  const copyEntity = async () => {
    if (!selectedEntity) return;

    try {
      await navigator.clipboard.writeText(selectedEntity.text);

      setCopied(true);

      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Unable to copy entity:", error);
    }
  };

  /* ---------- CLOSE DIALOG ---------- */

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedEntity(null);
        setCopied(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  if (!authLoading && !user) return null;

  /* ---------- MAIN UI ---------- */

  return (
    <main className="min-h-screen bg-slate-50/80 dark:bg-slate-950 p-4 md:p-8 transition-colors duration-300">

      <div className="max-w-[1600px] mx-auto space-y-7">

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
            onClick={fetchEntities}
            disabled={loading || authLoading || !token}
            className="rounded-xl border-slate-200 dark:border-slate-700"
          >

            <RefreshCw
              className={`mr-2 h-4 w-4 ${
                loading ? "animate-spin" : ""
              }`}
            />

            Refresh Entities

          </Button>

        </div>

        {/* HERO BANNER */}

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-700 p-7 md:p-10 text-white shadow-lg">

          <div className="absolute -right-16 -top-24 h-80 w-80 rounded-full border border-white/10" />

          <div className="absolute right-16 -bottom-40 h-96 w-96 rounded-full border border-white/10" />

          <div className="absolute right-20 top-10 hidden lg:flex h-36 w-36 items-center justify-center rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md rotate-12">

            <Brain className="h-20 w-20 text-teal-200/60" />

          </div>

          <div className="relative z-10">

            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-medium">

              <Sparkles className="h-4 w-4 text-teal-300" />

              Natural Language Processing

            </div>

            <h2 className="text-2xl md:text-4xl font-bold tracking-tight">

              Clinical Entity Intelligence

            </h2>

            <p className="mt-3 max-w-xl text-sm md:text-base leading-relaxed text-teal-100/80">

              Discover meaningful clinical information extracted
              from medical documents using intelligent natural
              language processing.

            </p>

          </div>

        </section>

        {/* STATISTICS CARDS */}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

          <StatCard
            icon={Brain}
            label="Total Entities"
            value={loading ? "—" : totalEntities}
            color="teal"
          />

          <StatCard
            icon={FileText}
            label="Source Documents"
            value={loading ? "—" : entitiesData.length}
            color="blue"
          />

          <StatCard
            icon={Tags}
            label="Entity Categories"
            value={loading ? "—" : totalCategories}
            color="purple"
          />

          <StatCard
            icon={Activity}
            label="Documents With Entities"
            value={loading ? "—" : documentsWithEntities}
            color="orange"
          />

        </div>

        {/* ENTITY DISTRIBUTION */}

        {!loading && !error && totalEntities > 0 && (

          <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">

            {/* DISTRIBUTION CHART */}

            <Card className="xl:col-span-3 rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">

              <CardHeader>

                <div className="flex items-center gap-3">

                  <div className="rounded-xl bg-teal-50 dark:bg-teal-950 p-3">

                    <Activity className="h-5 w-5 text-teal-600 dark:text-teal-400" />

                  </div>

                  <div>

                    <CardTitle className="text-lg">

                      Entity Distribution

                    </CardTitle>

                    <CardDescription className="mt-1">

                      Breakdown of extracted entity categories

                    </CardDescription>

                  </div>

                </div>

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

                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300 group-hover:text-teal-600 dark:group-hover:text-teal-400">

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

            <Card className="xl:col-span-2 rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">

              <CardHeader>

                <div className="flex items-center gap-3">

                  <div className="rounded-xl bg-purple-50 dark:bg-purple-950 p-3">

                    <Layers className="h-5 w-5 text-purple-600 dark:text-purple-400" />

                  </div>

                  <div>

                    <CardTitle className="text-lg">

                      Category Explorer

                    </CardTitle>

                    <CardDescription className="mt-1">

                      Select a category to filter entities

                    </CardDescription>

                  </div>

                </div>

              </CardHeader>

              <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">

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

                      <p className="mt-3 text-2xl font-bold">

                        {count}

                      </p>

                      <p className="mt-1 break-all text-xs font-medium">

                        {label}

                      </p>

                    </button>

                  );
                })}

              </CardContent>

            </Card>

          </div>

        )}

        {/* ENTITY LIBRARY */}

        <Card className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">

          <CardHeader>

            <div className="flex flex-wrap items-center justify-between gap-4">

              <div className="flex items-center gap-3">

                <div className="rounded-xl bg-teal-50 dark:bg-teal-950 p-3">

                  <Brain className="h-5 w-5 text-teal-600 dark:text-teal-400" />

                </div>

                <div>

                  <CardTitle className="text-xl">

                    Extracted Entities

                  </CardTitle>

                  <CardDescription className="mt-1">

                    Browse entities grouped by clinical document

                  </CardDescription>

                </div>

              </div>

              <div className="flex flex-wrap gap-2">

                <Button
                  size="sm"
                  variant="outline"
                  onClick={expandAll}
                  className="rounded-lg"
                >

                  <ChevronDown className="mr-1 h-4 w-4" />

                  Expand All

                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={collapseAll}
                  className="rounded-lg"
                >

                  <ChevronUp className="mr-1 h-4 w-4" />

                  Collapse All

                </Button>

              </div>

            </div>

          </CardHeader>

          <CardContent className="space-y-5">

            {/* SEARCH AND FILTER CONTROLS */}

            <div className="flex flex-col lg:flex-row gap-3">

              <div className="relative flex-1">

                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search entities, categories or documents..."
                  aria-label="Search entities"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 py-3 pl-11 pr-10 text-sm text-slate-800 dark:text-slate-200 outline-none transition-all focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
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
                  onChange={(e) =>
                    setSelectedCategory(e.target.value)
                  }
                  aria-label="Filter entity category"
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-sm text-slate-700 dark:text-slate-300 outline-none focus:border-teal-500"
                >

                  <option value="All">All Categories</option>

                  {categoryCounts.map(([label]) => (

                    <option key={label} value={label}>

                      {label}

                    </option>

                  ))}

                </select>

                {/* VIEW SWITCHER */}

                <div className="flex gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-1">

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

            {!loading && !error && (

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
                    onClick={() => {
                      setSearch("");
                      setSelectedCategory("All");
                    }}
                    className="text-xs font-medium text-teal-600 dark:text-teal-400 hover:underline"
                  >

                    Clear filters

                  </button>

                )}

              </div>

            )}

            {/* LOADING STATE */}

            {loading || authLoading ? (

              <div className="space-y-4">

                {[1, 2, 3].map((item) => (

                  <div
                    key={item}
                    className="animate-pulse rounded-2xl border border-slate-100 dark:border-slate-800 p-5"
                  >

                    <div className="flex items-center gap-3">

                      <div className="h-10 w-10 rounded-xl bg-slate-200 dark:bg-slate-800" />

                      <div className="h-4 w-40 rounded bg-slate-200 dark:bg-slate-800" />

                    </div>

                    <div className="mt-5 flex flex-wrap gap-3">

                      {[1, 2, 3, 4].map((chip) => (

                        <div
                          key={chip}
                          className="h-8 w-24 rounded-full bg-slate-100 dark:bg-slate-800"
                        />

                      ))}

                    </div>

                  </div>

                ))}

              </div>

            ) : error ? (

              /* ERROR STATE */

              <div className="flex flex-col items-center rounded-2xl border border-dashed border-red-200 dark:border-red-900 py-14 text-center">

                <AlertCircle className="mb-4 h-10 w-10 text-red-500" />

                <h3 className="font-semibold text-slate-900 dark:text-white">

                  Unable to load entities

                </h3>

                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">

                  {error}

                </p>

                <Button
                  onClick={fetchEntities}
                  className="mt-5 rounded-xl bg-teal-600 text-white hover:bg-teal-700"
                >

                  <RefreshCw className="mr-2 h-4 w-4" />

                  Try Again

                </Button>

              </div>

            ) : filteredDocuments.length === 0 ? (

              /* EMPTY STATE */

              <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950/50 px-5 py-16 text-center">

                <div className="mb-5 rounded-3xl bg-teal-50 dark:bg-teal-950 p-6">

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
                    onClick={() => {
                      setSearch("");
                      setSelectedCategory("All");
                    }}
                    className="mt-5 rounded-xl"
                  >

                    Clear Filters

                  </Button>

                )}

              </div>

            ) : (

              /* DOCUMENT CARDS */

              <div
                className={
                  view === "grid"
                    ? "grid grid-cols-1 xl:grid-cols-2 gap-4"
                    : "space-y-4"
                }
              >

                {filteredDocuments.map((doc, index) => {
                  const docId = String(doc.document_id ?? index);

                  const isCollapsed = collapsedDocs.includes(docId);

                  return (

                    <div
                      key={docId}
                      className="self-start overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/50 transition-all duration-300 hover:border-teal-300 dark:hover:border-teal-800 hover:shadow-md"
                    >

                      {/* DOCUMENT HEADER */}

                      <button
                        type="button"
                        onClick={() => toggleDocument(docId)}
                        aria-expanded={!isCollapsed}
                        className="flex w-full items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-900/70 p-5 text-left"
                      >

                        <div className="flex min-w-0 items-center gap-3">

                          <div className="shrink-0 rounded-xl bg-blue-50 dark:bg-blue-950 p-3">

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

                          <span className="rounded-full bg-teal-50 dark:bg-teal-950 px-3 py-1 text-xs font-semibold text-teal-700 dark:text-teal-400">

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

                        <div className="animate-in fade-in duration-300 border-t border-slate-100 dark:border-slate-800 p-5">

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

                                      setSelectedEntity({
                                        ...entity,
                                        filename: doc.filename,
                                        documentId: doc.document_id,
                                      });
                                    }}
                                    className={`inline-flex max-w-full items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${style.background}`}
                                  >

                                    <Icon className="h-3.5 w-3.5 shrink-0" />

                                    <span className="break-all">

                                      {entity.text}

                                    </span>

                                    <span className="shrink-0 border-l border-current/20 pl-2 text-[10px] opacity-70">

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

          </CardContent>

        </Card>

        {/* FOOTER */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 pt-5 text-xs text-slate-500 dark:text-slate-400">

          <p>Clinical NLP — Healthcare Intelligence Platform</p>

          <p>Clinical Entity Intelligence</p>

        </div>

      </div>

      {/* ENTITY DETAILS DIALOG */}

      {selectedEntity && (

        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => {
            setSelectedEntity(null);
            setCopied(false);
          }}
        >

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="entity-dialog-title"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto animate-in fade-in zoom-in-95 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl duration-200"
          >

            <div className="flex items-start justify-between gap-4">

              <div className="rounded-2xl bg-teal-50 dark:bg-teal-950 p-4">

                <Brain className="h-7 w-7 text-teal-600 dark:text-teal-400" />

              </div>

              <button
                type="button"
                autoFocus
                onClick={() => {
                  setSelectedEntity(null);
                  setCopied(false);
                }}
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

              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-4">

                <p className="text-xs text-slate-500 dark:text-slate-400">

                  Extracted Text

                </p>

                <div className="mt-2 flex items-center justify-between gap-3">

                  <p className="break-all text-lg font-semibold text-slate-900 dark:text-white">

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

                  <p
                    role="status"
                    className="mt-2 text-xs text-emerald-600 dark:text-emerald-400"
                  >

                    Entity copied successfully!

                  </p>

                )}

              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-4">

                <p className="mb-2 text-xs text-slate-500 dark:text-slate-400">

                  Entity Category

                </p>

                <span
                  className={`inline-block rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                    getEntityStyle(selectedEntity.label).background
                  }`}
                >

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
              onClick={() => {
                setSelectedEntity(null);
                setCopied(false);
              }}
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

/* ---------- STATISTICS CARD ---------- */

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: LucideIcon;
  label: string;
  value: number | string;
  color: string;
}) {

  const colors: Record<string, string> = {
    teal: "bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400",
    blue: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400",
    purple: "bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400",
    orange: "bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400",
  };

  return (

    <Card className="group rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">

      <CardContent>

        <div className="flex items-center justify-between">

          <div className={`rounded-xl p-3 ${colors[color]}`}>

            <Icon className="h-6 w-6" />

          </div>

          <Activity className="h-5 w-5 text-slate-300 dark:text-slate-600 transition-colors group-hover:text-teal-500" />

        </div>

        <p className="mt-5 text-4xl font-bold tracking-tight text-slate-900 dark:text-white">

          {value}

        </p>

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

    <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-4">

      <p className="text-xs text-slate-500 dark:text-slate-400">

        {label}

      </p>

      <p className="mt-1 break-all text-sm font-medium text-slate-800 dark:text-slate-200">

        {value}

      </p>

    </div>

  );
}
