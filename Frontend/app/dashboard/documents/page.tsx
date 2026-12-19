
"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";

import {
  Eye,
  Brain,
  Trash2,
  FileText,
  Search,
  LayoutGrid,
  List,
  Upload,
  CheckCircle2,
  Clock,
  FolderOpen,
  RefreshCw,
  FileJson,
  File,
  X,
  Calendar,
  Sparkles,
  ArrowUpRight,
  AlertCircle,
  Loader2,
  type LucideIcon,
} from "lucide-react";

/* ---------- TYPES ---------- */

interface Document {
  id: number;
  filename: string;
  created_at: string;
  status: "Processed" | "Pending";
}

type FilterType = "All" | "Processed" | "Pending";
type SortType = "newest" | "oldest" | "name";
type ViewType = "list" | "grid";

/* ---------- MAIN COMPONENT ---------- */

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("All");
  const [sort, setSort] = useState<SortType>("newest");
  const [view, setView] = useState<ViewType>("list");

  const [selectedDocument, setSelectedDocument] =
    useState<Document | null>(null);

  /* ---------- FETCH DOCUMENTS ---------- */

  const fetchDocuments = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Your session is unavailable. Please sign in again.");
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/documents`,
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
            : "Unable to load documents. Please try again."
        );
      }

      const data = await res.json();

      if (!Array.isArray(data)) {
        throw new Error("Unexpected document data received.");
      }

      if (!signal?.aborted) {
        setDocuments(data);
      }
    } catch (error) {
      if (!signal?.aborted) {
        console.error("Fetch documents error:", error);

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load documents. Please try again."
        );
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetchDocuments(controller.signal);

    return () => controller.abort();
  }, [fetchDocuments]);

  /* ---------- STATISTICS ---------- */

  const processedCount = documents.filter(
    (doc) => doc.status === "Processed"
  ).length;

  const pendingCount = documents.filter(
    (doc) => doc.status === "Pending"
  ).length;

  /* ---------- SEARCH, FILTER AND SORT ---------- */

  const filteredDocuments = useMemo(() => {
    const result = documents.filter((doc) => {
      const matchesSearch = doc.filename
        .toLowerCase()
        .includes(search.toLowerCase().trim());

      const matchesFilter =
        filter === "All" || doc.status === filter;

      return matchesSearch && matchesFilter;
    });

    return [...result].sort((a, b) => {
      if (sort === "name") {
        return a.filename.localeCompare(b.filename);
      }

      if (sort === "oldest") {
        return (
          new Date(a.created_at).getTime() -
          new Date(b.created_at).getTime()
        );
      }

      return (
        new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime()
      );
    });
  }, [documents, search, filter, sort]);

  /* ---------- CLOSE PREVIEW WITH ESCAPE ---------- */

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedDocument(null);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  /* ---------- MAIN UI ---------- */

  return (
    <main className="min-h-screen bg-slate-50/80 p-4 transition-colors duration-300 dark:bg-slate-950 md:p-8">
      <div className="mx-auto max-w-[1600px] space-y-7">

        {/* PAGE HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-teal-600 dark:text-teal-400">
              Clinical NLP / Documents
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Clinical Documents
            </h1>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Manage and explore your clinical document collection.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-medium text-white shadow-sm transition-all hover:bg-teal-700 hover:shadow-md"
          >
            <Upload className="h-4 w-4" />
            Upload Document
          </Link>
        </div>

        {/* HERO BANNER */}

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-700 p-7 text-white shadow-lg md:p-10">
          <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full border border-white/10" />

          <div className="absolute -bottom-40 right-16 h-96 w-96 rounded-full border border-white/10" />

          <div className="absolute right-20 top-10 hidden h-32 w-32 rotate-12 items-center justify-center rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md md:flex">
            <FolderOpen className="h-16 w-16 text-teal-200/60" />
          </div>

          <div className="relative z-10">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-medium">
              <Sparkles className="h-4 w-4 text-teal-300" />
              Intelligent Document Management
            </div>

            <h2 className="text-2xl font-bold tracking-tight md:text-4xl">
              Your clinical document library
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-teal-100/80 md:text-base">
              Organize medical reports, monitor processing status,
              and access your clinical documentation from one workspace.
            </p>
          </div>
        </section>

        {/* INTERACTIVE STATISTICS */}

        <section className="space-y-3" aria-busy={loading}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Document Overview
            </h2>

            {loading && (
              <div
                role="status"
                className="inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-700 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-400"
              >
                <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin" />
                Loading document statistics...
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <StatCard
              icon={FileText}
              label="Total Documents"
              value={error ? "—" : documents.length}
              description="All uploaded documents"
              color="blue"
              active={filter === "All"}
              onClick={() => setFilter("All")}
              loading={loading}
            />

            <StatCard
              icon={CheckCircle2}
              label="Processed"
              value={error ? "—" : processedCount}
              description="Successfully processed"
              color="teal"
              active={filter === "Processed"}
              onClick={() => setFilter("Processed")}
              loading={loading}
            />

            <StatCard
              icon={Clock}
              label="Pending"
              value={error ? "—" : pendingCount}
              description="Awaiting processing"
              color="orange"
              active={filter === "Pending"}
              onClick={() => setFilter("Pending")}
              loading={loading}
            />
          </div>
        </section>

        {/* DOCUMENT WORKSPACE */}

        <Card className="rounded-2xl border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-teal-50 p-3 dark:bg-teal-950">
                  <FolderOpen className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                </div>

                <div>
                  <CardTitle className="text-xl">
                    Document Library
                  </CardTitle>

                  <CardDescription className="mt-1">
                    Browse and manage uploaded clinical files.
                  </CardDescription>
                </div>
              </div>

              <Button
                variant="outline"
                onClick={() => fetchDocuments()}
                disabled={loading}
                className="rounded-xl border-slate-200 dark:border-slate-700"
              >
                <RefreshCw
                  className={`mr-2 h-4 w-4 ${
                    loading ? "motion-safe:animate-spin" : ""
                  }`}
                />

                {loading ? "Loading..." : "Refresh"}
              </Button>
            </div>
          </CardHeader>

          <CardContent className="space-y-5">

            {/* SEARCH AND CONTROLS */}

            <div className="flex flex-col gap-3 xl:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search documents by filename..."
                  aria-label="Search documents"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-10 text-sm text-slate-800 outline-none transition-all focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={filter}
                  onChange={(e) =>
                    setFilter(e.target.value as FilterType)
                  }
                  aria-label="Filter documents"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                >
                  <option value="All">All Status</option>
                  <option value="Processed">Processed</option>
                  <option value="Pending">Pending</option>
                </select>

                <select
                  value={sort}
                  onChange={(e) =>
                    setSort(e.target.value as SortType)
                  }
                  aria-label="Sort documents"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="name">Name A-Z</option>
                </select>

                {/* VIEW SWITCHER */}

                <div className="flex gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-950">
                  <button
                    type="button"
                    title="List view"
                    aria-label="List view"
                    aria-pressed={view === "list"}
                    onClick={() => setView("list")}
                    className={`rounded-lg p-2.5 transition-all ${
                      view === "list"
                        ? "bg-teal-600 text-white shadow-sm"
                        : "text-slate-400 hover:text-teal-600"
                    }`}
                  >
                    <List className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    title="Grid view"
                    aria-label="Grid view"
                    aria-pressed={view === "grid"}
                    onClick={() => setView("grid")}
                    className={`rounded-lg p-2.5 transition-all ${
                      view === "grid"
                        ? "bg-teal-600 text-white shadow-sm"
                        : "text-slate-400 hover:text-teal-600"
                    }`}
                  >
                    <LayoutGrid className="h-4 w-4" />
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
                    {filteredDocuments.length}
                  </span>{" "}
                  of {documents.length} documents
                </p>

                {(search || filter !== "All") && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setFilter("All");
                    }}
                    className="text-xs font-medium text-teal-600 hover:underline dark:text-teal-400"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}

            {/* DOCUMENT CONTENT */}

            <div aria-busy={loading}>
              {loading ? (
                <DocumentSkeleton view={view} />
              ) : error ? (

                /* ERROR STATE */

                <div
                  role="alert"
                  className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-red-200 bg-red-50/30 px-5 py-14 text-center dark:border-red-900 dark:bg-red-950/10"
                >
                  <div className="mb-4 rounded-2xl bg-red-100 p-4 dark:bg-red-950">
                    <AlertCircle className="h-9 w-9 text-red-500" />
                  </div>

                  <h3 className="font-semibold text-slate-800 dark:text-white">
                    Something went wrong
                  </h3>

                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    {error}
                  </p>

                  <Button
                    onClick={() => fetchDocuments()}
                    className="mt-5 rounded-xl bg-teal-600 text-white hover:bg-teal-700"
                  >
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Try Again
                  </Button>
                </div>

              ) : filteredDocuments.length === 0 ? (

                /* EMPTY STATE */

                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 px-5 py-16 text-center dark:border-slate-700 dark:bg-slate-950/50">
                  <div className="mb-5 rounded-3xl bg-teal-50 p-6 dark:bg-teal-950">
                    <FolderOpen className="h-12 w-12 text-teal-500" />
                  </div>

                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                    {documents.length === 0
                      ? "No documents uploaded yet"
                      : "No matching documents"}
                  </h3>

                  <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                    {documents.length === 0
                      ? "Upload your first clinical document to start building your document library."
                      : "Try changing your search or selecting a different status filter."}
                  </p>

                  {documents.length === 0 ? (
                    <Link
                      href="/dashboard"
                      className="mt-5 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-medium text-white hover:bg-teal-700"
                    >
                      <Upload className="h-4 w-4" />
                      Upload Document
                    </Link>
                  ) : (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSearch("");
                        setFilter("All");
                      }}
                      className="mt-5 rounded-xl"
                    >
                      Clear Filters
                    </Button>
                  )}
                </div>

              ) : view === "list" ? (

                /* LIST VIEW */

                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full min-w-[720px] text-sm">
                    <thead className="bg-slate-50 text-slate-500 dark:bg-slate-950 dark:text-slate-400">
                      <tr>
                        <th className="px-5 py-4 text-left font-medium">
                          File Name
                        </th>

                        <th className="px-5 py-4 text-left font-medium">
                          Upload Date
                        </th>

                        <th className="px-5 py-4 text-left font-medium">
                          Status
                        </th>

                        <th className="px-5 py-4 text-right font-medium">
                          Actions
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredDocuments.map((doc) => (
                        <tr
                          key={doc.id}
                          className="group transition-colors hover:bg-teal-50/40 dark:hover:bg-teal-950/20"
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <DocumentIcon filename={doc.filename} />

                              <div className="min-w-0">
                                <p
                                  title={doc.filename}
                                  className="max-w-[260px] truncate font-medium text-slate-800 dark:text-slate-200"
                                >
                                  {doc.filename}
                                </p>

                                <p className="mt-1 text-xs text-slate-400">
                                  {getFileType(doc.filename)} Document
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="whitespace-nowrap px-5 py-4 text-slate-500 dark:text-slate-400">
                            {formatDate(doc.created_at)}
                          </td>

                          <td className="px-5 py-4">
                            <StatusBadge status={doc.status} />
                          </td>

                          <td className="px-5 py-4">
                            <DocumentActions
                              doc={doc}
                              onView={() => setSelectedDocument(doc)}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

              ) : (

                /* GRID VIEW */

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredDocuments.map((doc) => (
                    <div
                      key={doc.id}
                      className="group flex flex-col rounded-2xl border border-slate-200 bg-slate-50/50 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-teal-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-teal-800"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <DocumentIcon filename={doc.filename} />
                        <StatusBadge status={doc.status} />
                      </div>

                      <h3
                        title={doc.filename}
                        className="mt-5 truncate text-sm font-semibold text-slate-900 dark:text-white"
                      >
                        {doc.filename}
                      </h3>

                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        {getFileType(doc.filename)} Document
                      </p>

                      <div className="mt-4 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <Calendar className="h-4 w-4" />
                        {formatDate(doc.created_at)}
                      </div>

                      <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
                        <DocumentActions
                          doc={doc}
                          onView={() => setSelectedDocument(doc)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* FOOTER */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <p>Clinical NLP — Healthcare Intelligence Platform</p>
          <p>Clinical Document Management</p>
        </div>
      </div>

      {/* DOCUMENT DETAILS DIALOG */}

      {selectedDocument && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedDocument(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="document-dialog-title"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl duration-200 animate-in fade-in zoom-in-95 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between gap-4">
              <DocumentIcon filename={selectedDocument.filename} />

              <button
                type="button"
                autoFocus
                onClick={() => setSelectedDocument(null)}
                aria-label="Close document details"
                className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <h2
              id="document-dialog-title"
              className="mt-5 text-xl font-bold text-slate-900 dark:text-white"
            >
              Document Details
            </h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Information about the selected clinical document.
            </p>

            <div className="mt-6 space-y-3">
              <DetailRow
                label="File Name"
                value={selectedDocument.filename}
              />

              <DetailRow
                label="Document ID"
                value={String(selectedDocument.id)}
              />

              <DetailRow
                label="File Type"
                value={getFileType(selectedDocument.filename)}
              />

              <DetailRow
                label="Upload Date"
                value={formatDate(selectedDocument.created_at)}
              />

              <div className="flex items-center justify-between gap-4 rounded-xl bg-slate-50 p-4 dark:bg-slate-950">
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  Processing Status
                </span>

                <StatusBadge status={selectedDocument.status} />
              </div>
            </div>

            <Button
              onClick={() => setSelectedDocument(null)}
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

/* ---------- SKELETON BLOCK ---------- */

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

/* ---------- DOCUMENT LOADING SKELETON ---------- */

function DocumentSkeleton({ view }: { view: ViewType }) {
  return (
    <div role="status" className="space-y-4">

      {/* LOADING MESSAGE */}

      <div className="flex items-center gap-3 rounded-xl border border-teal-100 bg-teal-50/70 p-4 dark:border-teal-900 dark:bg-teal-950/30">
        <div className="rounded-xl bg-teal-100 p-2.5 dark:bg-teal-900">
          <Loader2 className="h-5 w-5 text-teal-600 motion-safe:animate-spin dark:text-teal-400" />
        </div>

        <div>
          <p className="text-sm font-semibold text-teal-700 dark:text-teal-400">
            Fetching clinical documents...
          </p>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Please wait while your document library loads.
          </p>
        </div>
      </div>

      {view === "list" ? (

        /* LIST SKELETON */

        <div
          aria-hidden="true"
          className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800"
        >
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-950 dark:text-slate-400">
              <tr>
                <th className="px-5 py-4 text-left font-medium">
                  File Name
                </th>

                <th className="px-5 py-4 text-left font-medium">
                  Upload Date
                </th>

                <th className="px-5 py-4 text-left font-medium">
                  Status
                </th>

                <th className="px-5 py-4 text-right font-medium">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {[0, 1, 2, 3, 4].map((index) => (
                <tr key={index}>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <SkeletonBlock className="h-12 w-12 shrink-0 rounded-xl" />

                      <div className="flex-1 space-y-2">
                        <SkeletonBlock className="h-3.5 w-36 max-w-full" />
                        <SkeletonBlock className="h-2.5 w-20" />
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <SkeletonBlock className="h-3 w-24" />
                  </td>

                  <td className="px-5 py-4">
                    <SkeletonBlock className="h-7 w-24 rounded-full" />
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <SkeletonBlock className="h-8 w-20" />
                      <SkeletonBlock className="h-8 w-8" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      ) : (

        /* GRID SKELETON */

        <div
          aria-hidden="true"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 dark:border-slate-800 dark:bg-slate-950/50"
            >
              <div className="flex items-center justify-between">
                <SkeletonBlock className="h-12 w-12 rounded-xl" />
                <SkeletonBlock className="h-7 w-24 rounded-full" />
              </div>

              <div className="mt-5 space-y-3">
                <SkeletonBlock className="h-4 w-4/5" />
                <SkeletonBlock className="h-3 w-2/5" />
              </div>

              <div className="mt-5 flex items-center gap-2">
                <SkeletonBlock className="h-4 w-4" />
                <SkeletonBlock className="h-3 w-24" />
              </div>

              <div className="mt-5 flex justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
                <SkeletonBlock className="h-8 w-20" />
                <SkeletonBlock className="h-8 w-8" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* LOADING FOOTER */}

      <div className="flex items-center justify-center gap-2 py-3 text-xs font-medium text-teal-600 dark:text-teal-400">
        <div aria-hidden="true" className="flex items-center gap-1.5">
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

        Loading your document library
      </div>
    </div>
  );
}

/* ---------- FILE TYPE HELPERS ---------- */

function getFileType(filename: string) {
  const extension = filename.includes(".")
    ? filename.split(".").pop()?.toUpperCase()
    : "";

  return extension || "FILE";
}

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/* ---------- DOCUMENT ICON ---------- */

function DocumentIcon({ filename }: { filename: string }) {
  const type = getFileType(filename);

  const Icon =
    type === "JSON"
      ? FileJson
      : type === "PDF" || type === "TXT"
      ? FileText
      : File;

  const color =
    type === "PDF"
      ? "bg-red-50 text-red-500 dark:bg-red-950 dark:text-red-400"
      : type === "JSON"
      ? "bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400"
      : "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400";

  return (
    <div
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${color}`}
    >
      <Icon className="h-6 w-6" />
    </div>
  );
}

/* ---------- STATUS BADGE ---------- */

function StatusBadge({
  status,
}: {
  status: Document["status"];
}) {
  const processed = status === "Processed";

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${
        processed
          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
          : "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400"
      }`}
    >
      {processed ? (
        <CheckCircle2 className="h-3.5 w-3.5" />
      ) : (
        <Clock className="h-3.5 w-3.5" />
      )}

      {status}
    </span>
  );
}

/* ---------- DOCUMENT ACTIONS ---------- */

function DocumentActions({
  doc,
  onView,
}: {
  doc: Document;
  onView: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <Button
        size="sm"
        variant="outline"
        onClick={onView}
        className="rounded-lg border-slate-200 text-slate-600 hover:text-teal-600 dark:border-slate-700 dark:text-slate-300"
      >
        <Eye className="mr-1.5 h-4 w-4" />
        Details
      </Button>

      {doc.status === "Pending" && (
        <Button
          size="sm"
          disabled
          title="Analysis action is not connected to an API"
          className="rounded-lg bg-teal-600 text-white"
        >
          <Brain className="mr-1.5 h-4 w-4" />
          Analyze
        </Button>
      )}

      <Button
        size="sm"
        variant="outline"
        disabled
        title="Delete action is not connected to an API"
        aria-label={`Delete ${doc.filename}`}
        className="rounded-lg border-red-100 text-red-500 dark:border-red-900"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}

/* ---------- STATISTICS CARD ---------- */

function StatCard({
  icon: Icon,
  label,
  value,
  description,
  color,
  active,
  onClick,
  loading = false,
}: {
  icon: LucideIcon;
  label: string;
  value: number | string;
  description: string;
  color: string;
  active: boolean;
  onClick: () => void;
  loading?: boolean;
}) {
  const colors: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400",
    teal: "bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400",
    orange: "bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-busy={loading}
      className={`group w-full rounded-2xl border bg-white p-6 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:bg-slate-900 ${
        active
          ? "border-teal-500 ring-2 ring-teal-500/10"
          : "border-slate-200 dark:border-slate-800"
      }`}
    >
      <div className="flex items-center justify-between">
        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon className="h-6 w-6" />
        </div>

        {loading ? (
          <Loader2 className="h-5 w-5 text-teal-500 motion-safe:animate-spin" />
        ) : (
          <ArrowUpRight className="h-5 w-5 text-slate-300 transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-teal-600" />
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

      <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
        {label}
      </p>

      <p className="mt-1 text-xs text-slate-400">
        {description}
      </p>
    </button>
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
