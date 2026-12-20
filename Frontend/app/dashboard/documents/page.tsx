
"use client";

import {
  useEffect,
  useState,
  useMemo,
  useCallback,
  useRef,
  type ReactNode,
} from "react";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

import ClinicalSummary, {
  type ClinicalSummaryData,
} from "@/components/ClinicalSummary";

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
  X,
  Calendar,
  Sparkles,
  ArrowUpRight,
  AlertCircle,
  Loader2,
  Database,
  Download,
  Layers,
  ShieldCheck,
  Copy,
  Check,
  type LucideIcon,
} from "lucide-react";

/* ---------- CONFIGURATION ---------- */

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://clinical-document-analysis.onrender.com"
).replace(/\/+$/, "");

const ENTITY_PAGE_SIZE = 30;

/* ---------- TYPES ---------- */

interface Entity {
  text: string;
  label: string;
}

interface ClinicalDocument {
  id: number;
  filename: string;
  created_at: string | null;
  status: string;
  source: "upload" | "ehr";
  total_entities: number;
  entity_categories: number;
  character_count: number;
  word_count: number;
  extraction_method: string;
}

interface DocumentDetails extends ClinicalDocument {
  extracted_text: string;
  entities: Entity[];
  category_breakdown: Record<string, number>;
}

type SourceFilter = "all" | "upload" | "ehr";

type StatusFilter =
  | "all"
  | "completed"
  | "pending"
  | "failed"
  | "other";

type SortType = "newest" | "oldest" | "name" | "entities";

type ViewType = "list" | "grid";

type PreviewTab = "summary" | "text" | "entities" | "info";

type ActionType = "reanalyze" | "delete";

interface PendingAction {
  type: ActionType;
  document: ClinicalDocument;
}

/* ---------- HELPERS ---------- */

function normalizeStatus(status: string) {
  const value = (status || "").trim().toLowerCase();

  if (["completed", "processed", "success"].includes(value)) {
    return "completed";
  }

  if (["pending", "processing", "in progress"].includes(value)) {
    return "pending";
  }

  if (["failed", "error"].includes(value)) {
    return "failed";
  }

  return "other";
}

function parseDate(date: string | null) {
  if (!date) return null;

  const normalized = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(date)
    ? date
    : `${date}Z`;

  const parsed = new Date(normalized);

  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatDate(date: string | null) {
  const parsed = parseDate(date);

  if (!parsed) return "Not available";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatLabel(label: string) {
  return label
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getFileType(filename: string) {
  return filename.includes(".")
    ? filename.split(".").pop()?.toUpperCase() || "FILE"
    : "FILE";
}

function getBaseFilename(filename: string) {
  return (
    filename
      .replace(/\.[^.]+$/, "")
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, "_")
      .slice(0, 150) || "clinical_document"
  );
}

function downloadFile(
  filename: string,
  content: string,
  type: string
) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);

  const anchor = window.document.createElement("a");

  anchor.href = url;
  anchor.download = filename;

  window.document.body.appendChild(anchor);

  anchor.click();
  anchor.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

async function getApiError(
  response: Response,
  fallback: string
) {
  if (response.status === 401) {
    return "Your session has expired. Please sign in again.";
  }

  try {
    const data = await response.json();

    if (typeof data.detail === "string") {
      return data.detail;
    }
  } catch {
    // Use fallback message.
  }

  return fallback;
}

/* ---------- MAIN COMPONENT ---------- */

export default function DocumentsPage() {
  const { token, loading: authLoading } = useAuth();

  const [documents, setDocuments] =
    useState<ClinicalDocument[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");

  const [sourceFilter, setSourceFilter] =
    useState<SourceFilter>("all");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");

  const [sort, setSort] = useState<SortType>("newest");
  const [view, setView] = useState<ViewType>("list");

  const [selectedDocument, setSelectedDocument] =
    useState<ClinicalDocument | null>(null);

  const [details, setDetails] =
    useState<DocumentDetails | null>(null);

  const [detailsLoading, setDetailsLoading] =
    useState(false);

  const [detailsError, setDetailsError] =
    useState("");

  const [previewTab, setPreviewTab] =
    useState<PreviewTab>("summary");

  const [entityFilter, setEntityFilter] =
    useState("all");

  const [entitySearch, setEntitySearch] =
    useState("");

  const [entityPage, setEntityPage] =
    useState(1);

  const [copied, setCopied] = useState(false);

  const [pendingAction, setPendingAction] =
    useState<PendingAction | null>(null);

  const [busyId, setBusyId] =
    useState<number | null>(null);

  const [busyAction, setBusyAction] =
    useState<ActionType | null>(null);

  const [deleteConfirmed, setDeleteConfirmed] =
    useState(false);

  const libraryController =
    useRef<AbortController | null>(null);

  const detailsController =
    useRef<AbortController | null>(null);

  const actionLock = useRef(false);
  const sessionRef = useRef(token);

  const copyTimer =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  sessionRef.current = token;

  const isLoading = loading || authLoading;
  const isBusy = busyId !== null;

  /* ---------- FETCH DOCUMENT LIBRARY ---------- */

  const fetchDocuments = useCallback(async () => {
    libraryController.current?.abort();

    if (!token) {
      setDocuments([]);
      setLoading(false);
      setError("Please sign in to access your documents.");
      return;
    }

    const controller = new AbortController();

    libraryController.current = controller;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/documents/library`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
          signal: controller.signal,
        }
      );

      if (!response.ok) {
        throw new Error(
          await getApiError(
            response,
            "Unable to load the document library."
          )
        );
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error(
          "Unexpected document library response."
        );
      }

      if (!controller.signal.aborted) {
        setDocuments(data);
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setDocuments([]);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load documents."
        );
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, [token]);

  useEffect(() => {
    if (authLoading) return;

    setSelectedDocument(null);
    setDetails(null);
    setPendingAction(null);
    setSuccess("");
    setActionError("");

    detailsController.current?.abort();

    fetchDocuments();

    return () => {
      libraryController.current?.abort();
      detailsController.current?.abort();
    };
  }, [authLoading, fetchDocuments]);

  useEffect(() => {
    return () => {
      if (copyTimer.current) {
        clearTimeout(copyTimer.current);
      }
    };
  }, []);

  /* ---------- DOCUMENT STATISTICS ---------- */

  const statistics = useMemo(() => {
    return {
      total: documents.length,

      uploads: documents.filter(
        (doc) => doc.source === "upload"
      ).length,

      ehr: documents.filter(
        (doc) => doc.source === "ehr"
      ).length,

      entities: documents.reduce(
        (total, doc) =>
          total + (doc.total_entities || 0),
        0
      ),
    };
  }, [documents]);

  /* ---------- SEARCH, FILTER AND SORT ---------- */

  const filteredDocuments = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = documents.filter((doc) => {
      const matchesSearch = doc.filename
        .toLowerCase()
        .includes(query);

      const matchesSource =
        sourceFilter === "all" ||
        doc.source === sourceFilter;

      const matchesStatus =
        statusFilter === "all" ||
        normalizeStatus(doc.status) === statusFilter;

      return (
        matchesSearch &&
        matchesSource &&
        matchesStatus
      );
    });

    return [...result].sort((a, b) => {
      if (sort === "name") {
        return a.filename.localeCompare(b.filename);
      }

      if (sort === "entities") {
        return b.total_entities - a.total_entities;
      }

      const first =
        parseDate(a.created_at)?.getTime() || 0;

      const second =
        parseDate(b.created_at)?.getTime() || 0;

      return sort === "oldest"
        ? first - second
        : second - first;
    });
  }, [
    documents,
    search,
    sourceFilter,
    statusFilter,
    sort,
  ]);

  const clearFilters = () => {
    setSearch("");
    setSourceFilter("all");
    setStatusFilter("all");
  };

  /* ---------- DOCUMENT PREVIEW ---------- */

  const openDocument = useCallback(
    async (
      document: ClinicalDocument,
      tab: PreviewTab =
        document.source === "ehr" ? "text" : "summary"
    ) => {
      if (!token) return;

      detailsController.current?.abort();

      const controller = new AbortController();

      detailsController.current = controller;

      setSelectedDocument(document);
      setDetails(null);
      setDetailsLoading(true);
      setDetailsError("");
      setPreviewTab(tab);
      setEntityFilter("all");
      setEntitySearch("");
      setEntityPage(1);
      setCopied(false);

      try {
        const response = await fetch(
          `${API_URL}/api/documents/${document.id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error(
            await getApiError(
              response,
              "Unable to retrieve document details."
            )
          );
        }

        const data = await response.json();

        if (
          data.id !== document.id ||
          typeof data.extracted_text !== "string" ||
          !Array.isArray(data.entities)
        ) {
          throw new Error(
            "Unexpected document details received."
          );
        }

        if (!controller.signal.aborted) {
          setDetails(data);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setDetailsError(
            err instanceof Error
              ? err.message
              : "Unable to open the document."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setDetailsLoading(false);
        }
      }
    },
    [token]
  );

  const closePreview = useCallback(() => {
    detailsController.current?.abort();

    setSelectedDocument(null);
    setDetails(null);
    setDetailsError("");
    setDetailsLoading(false);
    setCopied(false);
  }, []);

  /* ---------- ENTITY FILTERING ---------- */

  const filteredEntities = useMemo(() => {
    if (!details) return [];

    const query = entitySearch.trim().toLowerCase();

    return details.entities.filter((entity) => {
      const matchesCategory =
        entityFilter === "all" ||
        entity.label === entityFilter;

      const matchesSearch =
        entity.text.toLowerCase().includes(query) ||
        entity.label.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [details, entityFilter, entitySearch]);

  const totalEntityPages = Math.max(
    1,
    Math.ceil(
      filteredEntities.length / ENTITY_PAGE_SIZE
    )
  );

  const currentEntityPage = Math.min(
    entityPage,
    totalEntityPages
  );

  const visibleEntities = filteredEntities.slice(
    (currentEntityPage - 1) * ENTITY_PAGE_SIZE,
    currentEntityPage * ENTITY_PAGE_SIZE
  );

  /* ---------- EXPORT AND COPY ---------- */

  const exportText = () => {
    if (!details) return;

    downloadFile(
      `${getBaseFilename(details.filename)}_extracted.txt`,
      details.extracted_text,
      "text/plain;charset=utf-8"
    );
  };

  const exportJSON = () => {
    if (!details) return;

    const exportData = {
      document_id: details.id,
      filename: details.filename,
      source: details.source,
      extraction_method: details.extraction_method,
      created_at: details.created_at,
      total_entities: details.total_entities,
      category_breakdown: details.category_breakdown,
      entities: details.entities,
    };

    downloadFile(
      `${getBaseFilename(details.filename)}_entities.json`,
      JSON.stringify(exportData, null, 2),
      "application/json;charset=utf-8"
    );
  };

  const copyText = async () => {
    if (!details) return;

    try {
      await navigator.clipboard.writeText(
        details.extracted_text
      );

      setCopied(true);
      setDetailsError("");

      if (copyTimer.current) {
        clearTimeout(copyTimer.current);
      }

      copyTimer.current = setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setDetailsError(
        "Unable to copy text. Please use Export Text."
      );
    }
  };

  /* ---------- DOCUMENT ACTIONS ---------- */

  const requestAction = (
    type: ActionType,
    document: ClinicalDocument
  ) => {
    if (isBusy) return;

    setSuccess("");
    setActionError("");
    setDeleteConfirmed(false);

    setPendingAction({
      type,
      document,
    });
  };

  const executeAction = async () => {
    if (
      !pendingAction ||
      !token ||
      actionLock.current
    ) {
      return;
    }

    if (
      pendingAction.type === "delete" &&
      !deleteConfirmed
    ) {
      return;
    }

    const action = pendingAction;
    const document = action.document;
    const requestToken = token;

    actionLock.current = true;

    setBusyId(document.id);
    setBusyAction(action.type);
    setActionError("");
    setSuccess("");

    try {
      const endpoint =
        action.type === "delete"
          ? `${API_URL}/api/documents/${document.id}`
          : `${API_URL}/api/documents/${document.id}/reanalyze`;

      const response = await fetch(endpoint, {
        method:
          action.type === "delete"
            ? "DELETE"
            : "POST",

        headers: {
          Authorization: `Bearer ${requestToken}`,
        },
      });

      if (!response.ok) {
        throw new Error(
          await getApiError(
            response,
            "Unable to complete the requested action."
          )
        );
      }

      const data =
        action.type === "reanalyze"
          ? await response.json()
          : null;

      if (sessionRef.current !== requestToken) {
        return;
      }

      if (action.type === "delete") {
        setDocuments((previous) =>
          previous.filter(
            (doc) => doc.id !== document.id
          )
        );

        if (selectedDocument?.id === document.id) {
          closePreview();
        }

        setSuccess(
          `${document.filename} was deleted successfully.`
        );
      } else {
        const updated = data.document;

        if (
          !updated ||
          updated.id !== document.id ||
          !Array.isArray(updated.entities) ||
          typeof updated.extracted_text !== "string"
        ) {
          throw new Error(
            "Unexpected reanalysis response. Refresh the library before retrying."
          );
        }

        setDocuments((previous) =>
          previous.map((doc) =>
            doc.id === document.id
              ? updated
              : doc
          )
        );

        if (selectedDocument?.id === document.id) {
          detailsController.current?.abort();

          setSelectedDocument(updated);
          setDetails(updated);
          setDetailsLoading(false);
          setDetailsError("");
          setEntityFilter("all");
          setEntityPage(1);
        }

        setSuccess(
          `Reanalysis successful: ${data.previous_entity_count} → ${data.new_entity_count} extracted entities. The original document was updated.`
        );
      }

      setPendingAction(null);
      setDeleteConfirmed(false);

      await fetchDocuments();
    } catch (err) {
      if (sessionRef.current === requestToken) {
        setActionError(
          err instanceof Error
            ? err.message
            : "Action failed. Please try again."
        );
      }
    } finally {
      actionLock.current = false;

      setBusyId(null);
      setBusyAction(null);
    }
  };

  /* ---------- KEYBOARD SUPPORT ---------- */

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;

      if (pendingAction) {
        if (!isBusy) {
          setPendingAction(null);
          setActionError("");
        }

        return;
      }

      if (selectedDocument && !isBusy) {
        closePreview();
      }
    };

    window.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [
    pendingAction,
    selectedDocument,
    isBusy,
    closePreview,
  ]);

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
              Manage, explore and reanalyze your clinical records.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-medium text-white shadow-sm transition-all hover:bg-teal-700"
          >
            <Upload className="h-4 w-4" />
            Upload Document
          </Link>

        </div>

        {/* HERO BANNER */}

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-700 p-7 text-white shadow-lg md:p-10">

          <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full border border-white/10" />

          <div className="absolute -bottom-40 right-16 h-96 w-96 rounded-full border border-white/10" />

          <div className="absolute right-20 top-10 hidden h-32 w-32 rotate-12 items-center justify-center rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md lg:flex">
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
              Explore clinical summaries, uploaded medical
              reports, imported FHIR records and extracted
              clinical information from one workspace.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">

              <span className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-xs">
                <ShieldCheck className="h-4 w-4 text-teal-300" />
                Authenticated document access
              </span>

              <span className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-xs">
                <Brain className="h-4 w-4 text-teal-300" />
                Clinical NLP and FHIR
              </span>

            </div>

          </div>

        </section>

        {/* SUCCESS MESSAGE */}

        {success && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
          >

            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />

            <p className="flex-1 break-words text-sm">
              {success}
            </p>

            <button
              onClick={() => setSuccess("")}
              aria-label="Dismiss success message"
            >
              <X className="h-4 w-4" />
            </button>

          </div>
        )}

        {/* ACTION ERROR */}

        {actionError && !pendingAction && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
          >
            {actionError}
          </div>
        )}

        {/* DOCUMENT OVERVIEW */}

        <section className="space-y-4">

          <div className="flex flex-wrap items-center justify-between gap-3">

            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Document Overview
            </h2>

            {isLoading && (
              <span className="inline-flex items-center gap-2 text-xs font-medium text-teal-600 dark:text-teal-400">
                <Loader2 className="h-4 w-4 motion-safe:animate-spin" />
                Loading document statistics...
              </span>
            )}

          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              icon={FileText}
              label="Total Documents"
              value={error ? "—" : statistics.total}
              description="Complete document library"
              color="blue"
              loading={isLoading}
              active={sourceFilter === "all"}
              onClick={clearFilters}
            />

            <StatCard
              icon={Upload}
              label="Uploaded Reports"
              value={error ? "—" : statistics.uploads}
              description="Manually uploaded files"
              color="teal"
              loading={isLoading}
              active={sourceFilter === "upload"}
              onClick={() => setSourceFilter("upload")}
            />

            <StatCard
              icon={Database}
              label="EHR Records"
              value={error ? "—" : statistics.ehr}
              description="Imported FHIR records"
              color="purple"
              loading={isLoading}
              active={sourceFilter === "ehr"}
              onClick={() => setSourceFilter("ehr")}
            />

            <StatCard
              icon={Brain}
              label="Extracted Entities"
              value={error ? "—" : statistics.entities}
              description="Across all stored documents"
              color="orange"
              loading={isLoading}
            />

          </div>

        </section>

        {/* DOCUMENT LIBRARY */}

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
                    Browse, summarize and manage clinical records.
                  </CardDescription>

                </div>

              </div>

              <Button
                variant="outline"
                onClick={fetchDocuments}
                disabled={isLoading || isBusy}
                className="rounded-xl"
              >
                <RefreshCw
                  className={`mr-2 h-4 w-4 ${
                    isLoading
                      ? "motion-safe:animate-spin"
                      : ""
                  }`}
                />

                {isLoading ? "Loading..." : "Refresh"}
              </Button>

            </div>

          </CardHeader>

          <CardContent className="space-y-5">

            {/* SOURCE FILTERS */}

            <div className="flex flex-wrap gap-2">

              {[
                {
                  value: "all",
                  label: "All Sources",
                  count: statistics.total,
                  icon: Layers,
                },
                {
                  value: "upload",
                  label: "Uploaded Reports",
                  count: statistics.uploads,
                  icon: FileText,
                },
                {
                  value: "ehr",
                  label: "EHR Records",
                  count: statistics.ehr,
                  icon: Database,
                },
              ].map((item) => (

                <button
                  key={item.value}
                  type="button"
                  onClick={() =>
                    setSourceFilter(
                      item.value as SourceFilter
                    )
                  }
                  aria-pressed={
                    sourceFilter === item.value
                  }
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium transition-all ${
                    sourceFilter === item.value
                      ? "border-teal-600 bg-teal-600 text-white"
                      : "border-slate-200 text-slate-600 hover:border-teal-400 dark:border-slate-700 dark:text-slate-300"
                  }`}
                >

                  <item.icon className="h-4 w-4" />

                  {item.label}

                  <span className="rounded-full bg-black/5 px-2 py-0.5 dark:bg-white/10">
                    {isLoading || error
                      ? "—"
                      : item.count}
                  </span>

                </button>

              ))}

            </div>

            {/* SEARCH AND CONTROLS */}

            <div className="flex flex-col gap-3 xl:flex-row">

              <div className="relative flex-1">

                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                <input
                  type="text"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search documents by filename..."
                  aria-label="Search documents"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-10 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-950"
                />

                {search && (
                  <button
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}

              </div>

              <div className="flex flex-wrap items-center gap-3">

                <select
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(
                      event.target.value as StatusFilter
                    )
                  }
                  aria-label="Filter document status"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="all">All Status</option>
                  <option value="completed">Completed</option>
                  <option value="pending">Pending / Processing</option>
                  <option value="failed">Failed</option>
                  <option value="other">Other Status</option>
                </select>

                <select
                  value={sort}
                  onChange={(event) =>
                    setSort(
                      event.target.value as SortType
                    )
                  }
                  aria-label="Sort documents"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="name">Name A-Z</option>
                  <option value="entities">Most Entities</option>
                </select>

                <div className="flex gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-950">

                  <button
                    onClick={() => setView("list")}
                    aria-label="List view"
                    aria-pressed={view === "list"}
                    className={`rounded-lg p-2.5 ${
                      view === "list"
                        ? "bg-teal-600 text-white"
                        : "text-slate-400"
                    }`}
                  >
                    <List className="h-4 w-4" />
                  </button>

                  <button
                    onClick={() => setView("grid")}
                    aria-label="Grid view"
                    aria-pressed={view === "grid"}
                    className={`rounded-lg p-2.5 ${
                      view === "grid"
                        ? "bg-teal-600 text-white"
                        : "text-slate-400"
                    }`}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>

                </div>

              </div>

            </div>

            {/* RESULTS COUNT */}

            {!isLoading && !error && (
              <div className="flex flex-wrap items-center justify-between gap-3">

                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Showing{" "}

                  <strong className="text-slate-900 dark:text-white">
                    {filteredDocuments.length}
                  </strong>

                  {" "}of {documents.length} documents
                </p>

                {(search ||
                  sourceFilter !== "all" ||
                  statusFilter !== "all") && (

                  <button
                    onClick={clearFilters}
                    className="text-xs font-medium text-teal-600 hover:underline dark:text-teal-400"
                  >
                    Clear filters
                  </button>

                )}

              </div>
            )}

            {/* DOCUMENT CONTENT */}

            {isLoading ? (

              <DocumentSkeleton view={view} />

            ) : error ? (

              <div
                role="alert"
                className="rounded-2xl border border-dashed border-red-200 bg-red-50/40 p-12 text-center dark:border-red-900 dark:bg-red-950/10"
              >

                <AlertCircle className="mx-auto h-10 w-10 text-red-500" />

                <h3 className="mt-4 font-semibold">
                  Unable to load documents
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {error}
                </p>

                <Button
                  onClick={fetchDocuments}
                  className="mt-5 rounded-xl bg-teal-600 text-white hover:bg-teal-700"
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Try Again
                </Button>

              </div>

            ) : filteredDocuments.length === 0 ? (

              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-12 text-center dark:border-slate-700 dark:bg-slate-950/50">

                <FolderOpen className="mx-auto h-12 w-12 text-teal-500" />

                <h3 className="mt-5 text-lg font-semibold">
                  {documents.length === 0
                    ? "No clinical documents yet"
                    : "No matching documents"}
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {documents.length === 0
                    ? "Upload a report or import a synthetic EHR record."
                    : "Try changing your search or filters."}
                </p>

                {documents.length === 0 ? (
                  <Link
                    href="/dashboard"
                    className="mt-5 inline-flex rounded-xl bg-teal-600 px-5 py-3 text-sm text-white"
                  >
                    Upload Document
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

            ) : view === "list" ? (

              /* LIST VIEW */

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">

                <table className="w-full min-w-[1000px] text-sm">

                  <thead className="bg-slate-50 text-slate-500 dark:bg-slate-950 dark:text-slate-400">

                    <tr>
                      {[
                        "File Name",
                        "Source",
                        "Created",
                        "Entities",
                        "Status",
                        "Actions",
                      ].map((heading) => (
                        <th
                          key={heading}
                          className="px-5 py-4 text-left font-medium"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>

                  </thead>

                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">

                    {filteredDocuments.map((doc) => (

                      <tr
                        key={doc.id}
                        className="transition-colors hover:bg-teal-50/40 dark:hover:bg-teal-950/20"
                      >

                        <td className="px-5 py-4">

                          <div className="flex items-center gap-3">

                            <DocumentIcon document={doc} />

                            <div className="min-w-0">

                              <p
                                title={doc.filename}
                                className="max-w-[240px] truncate font-medium"
                              >
                                {doc.filename}
                              </p>

                              <p className="mt-1 text-xs text-slate-400">
                                ID #{doc.id} · {getFileType(doc.filename)}
                              </p>

                            </div>

                          </div>

                        </td>

                        <td className="px-5 py-4">
                          <SourceBadge source={doc.source} />
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                          {formatDate(doc.created_at)}
                        </td>

                        <td className="px-5 py-4">

                          <button
                            disabled={isBusy}
                            onClick={() =>
                              openDocument(doc, "entities")
                            }
                            className="font-semibold text-teal-600 hover:underline dark:text-teal-400"
                          >
                            {doc.total_entities}
                          </button>

                          <p className="mt-1 text-xs text-slate-400">
                            {doc.entity_categories} categories
                          </p>

                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={doc.status} />
                        </td>

                        <td className="px-5 py-4">

                          <DocumentActions
                            document={doc}
                            disabled={isBusy}
                            busy={
                              busyId === doc.id
                                ? busyAction
                                : null
                            }
                            onView={() => openDocument(doc)}
                            onAnalyze={() =>
                              requestAction("reanalyze", doc)
                            }
                            onDelete={() =>
                              requestAction("delete", doc)
                            }
                          />

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            ) : (

              /* GRID VIEW */

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

                {filteredDocuments.map((doc) => (

                  <div
                    key={doc.id}
                    className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/50 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-teal-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-950/50"
                  >

                    <div className="flex items-start justify-between gap-3">

                      <DocumentIcon document={doc} />

                      <StatusBadge status={doc.status} />

                    </div>

                    <h3
                      title={doc.filename}
                      className="mt-5 truncate text-sm font-semibold"
                    >
                      {doc.filename}
                    </h3>

                    <div className="mt-3">
                      <SourceBadge source={doc.source} />
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3">

                      <div className="rounded-xl bg-white p-3 dark:bg-slate-900">

                        <p className="text-xs text-slate-500">
                          Entities
                        </p>

                        <p className="mt-1 text-xl font-bold text-teal-600 dark:text-teal-400">
                          {doc.total_entities}
                        </p>

                      </div>

                      <div className="rounded-xl bg-white p-3 dark:bg-slate-900">

                        <p className="text-xs text-slate-500">
                          Categories
                        </p>

                        <p className="mt-1 text-xl font-bold">
                          {doc.entity_categories}
                        </p>

                      </div>

                    </div>

                    <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">

                      <Calendar className="h-4 w-4" />

                      {formatDate(doc.created_at)}

                    </div>

                    <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">

                      <DocumentActions
                        document={doc}
                        disabled={isBusy}
                        busy={
                          busyId === doc.id
                            ? busyAction
                            : null
                        }
                        onView={() => openDocument(doc)}
                        onAnalyze={() =>
                          requestAction("reanalyze", doc)
                        }
                        onDelete={() =>
                          requestAction("delete", doc)
                        }
                      />

                    </div>

                  </div>

                ))}

              </div>

            )}

          </CardContent>

        </Card>

        {/* CLINICAL NOTICE */}

        <div className="flex items-start gap-3 rounded-2xl border border-teal-100 bg-teal-50/60 p-5 dark:border-teal-900 dark:bg-teal-950/20">

          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-600 dark:text-teal-400" />

          <div>

            <h3 className="text-sm font-semibold text-teal-800 dark:text-teal-300">
              Clinical data management
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Clinical summaries organize extracted information
              from uploaded documents. Reanalysis updates
              existing entities without creating duplicate
              documents. This academic platform is not intended
              for clinical diagnosis or treatment decisions.
            </p>

          </div>

        </div>

        {/* FOOTER */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 text-xs text-slate-500 dark:border-slate-800">

          <p>Clinical NLP — Healthcare Intelligence Platform</p>

          <p>Clinical Document Management</p>

        </div>

      </div>

      {/* DOCUMENT PREVIEW DIALOG */}

      {selectedDocument && (

        <Modal
          title="Document Preview"
          onClose={closePreview}
          locked={isBusy || !!pendingAction}
          wide
        >

          <div className="flex items-start gap-4">

            <DocumentIcon document={selectedDocument} />

            <div className="min-w-0 flex-1">

              <h3 className="break-all text-lg font-bold">
                {selectedDocument.filename}
              </h3>

              <div className="mt-2 flex flex-wrap gap-2">

                <SourceBadge
                  source={selectedDocument.source}
                />

                <StatusBadge
                  status={
                    details?.status ||
                    selectedDocument.status
                  }
                />

              </div>

            </div>

          </div>

          {detailsLoading ? (

            <div className="space-y-4 py-10">

              <div className="flex items-center justify-center gap-2 text-sm text-teal-600">

                <Loader2 className="h-5 w-5 motion-safe:animate-spin" />

                Retrieving clinical document...

              </div>

              {[1, 2, 3, 4].map((index) => (
                <SkeletonBlock
                  key={index}
                  className="h-10 w-full"
                />
              ))}

            </div>

          ) : detailsError && !details ? (

            <div className="py-10 text-center">

              <AlertCircle className="mx-auto h-9 w-9 text-red-500" />

              <p className="mt-3 text-sm text-red-600">
                {detailsError}
              </p>

              <Button
                onClick={() =>
                  openDocument(
                    selectedDocument,
                    previewTab
                  )
                }
                className="mt-4"
              >
                Try Again
              </Button>

            </div>

          ) : details ? (

            <div className="mt-6 space-y-5">

              {/* PREVIEW STATISTICS */}

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">

                {[
                  {
                    label: "Entities",
                    value: details.total_entities,
                  },
                  {
                    label: "Categories",
                    value: details.entity_categories,
                  },
                  {
                    label: "Words",
                    value: details.word_count,
                  },
                  {
                    label: "Characters",
                    value: details.character_count,
                  },
                ].map((item) => (

                  <div
                    key={item.label}
                    className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950"
                  >

                    <p className="text-xs text-slate-500">
                      {item.label}
                    </p>

                    <p className="mt-1 text-xl font-bold">
                      {(item.value ?? 0).toLocaleString()}
                    </p>

                  </div>

                ))}

              </div>

              {/* PREVIEW TABS */}

              <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">

                {[
                  {
                    value: "summary",
                    label: "Clinical Summary",
                    icon: Sparkles,
                  },
                  {
                    value: "text",
                    label: "Clinical Text",
                    icon: FileText,
                  },
                  {
                    value: "entities",
                    label: "Extracted Entities",
                    icon: Brain,
                  },
                  {
                    value: "info",
                    label: "File Information",
                    icon: Layers,
                  },
                ].map((tab) => (

                  <button
                    key={tab.value}
                    aria-pressed={
                      previewTab === tab.value
                    }
                    onClick={() =>
                      setPreviewTab(
                        tab.value as PreviewTab
                      )
                    }
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium transition-all ${
                      previewTab === tab.value
                        ? "bg-teal-600 text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-teal-50 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >

                    <tab.icon className="h-4 w-4" />

                    {tab.label}

                  </button>

                ))}

              </div>

              {/* NEW CLINICAL SUMMARY TAB */}

              {previewTab === "summary" && (

                <DocumentSummaryPanel
                  key={details.id}
                  document={details}
                  token={token || ""}
                />

              )}

              {/* CLINICAL TEXT TAB */}

              {previewTab === "text" && (

                <div className="space-y-3">

                  <div className="flex flex-wrap items-center justify-between gap-2">

                    <h3 className="text-sm font-semibold">
                      Extracted Clinical Text
                    </h3>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={copyText}
                      className="rounded-lg"
                    >

                      {copied ? (
                        <Check className="mr-2 h-4 w-4 text-emerald-500" />
                      ) : (
                        <Copy className="mr-2 h-4 w-4" />
                      )}

                      {copied ? "Copied" : "Copy Text"}

                    </Button>

                  </div>

                  <pre className="max-h-[420px] overflow-y-auto whitespace-pre-wrap break-words rounded-2xl border border-slate-200 bg-slate-50 p-5 font-sans text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">

                    {details.extracted_text ||
                      "No extracted text available."}

                  </pre>

                </div>

              )}

              {/* ENTITIES TAB */}

              {previewTab === "entities" && (

                <div className="space-y-4">

                  <div className="flex flex-wrap gap-2">

                    <button
                      onClick={() => {
                        setEntityFilter("all");
                        setEntityPage(1);
                      }}
                      className={`rounded-full px-3 py-2 text-xs ${
                        entityFilter === "all"
                          ? "bg-teal-600 text-white"
                          : "bg-slate-100 dark:bg-slate-800"
                      }`}
                    >
                      All ({details.total_entities})
                    </button>

                    {Object.entries(
                      details.category_breakdown || {}
                    ).map(([label, count]) => (

                      <button
                        key={label}
                        onClick={() => {
                          setEntityFilter(label);
                          setEntityPage(1);
                        }}
                        className={`rounded-full px-3 py-2 text-xs ${
                          entityFilter === label
                            ? "bg-teal-600 text-white"
                            : "bg-slate-100 dark:bg-slate-800"
                        }`}
                      >

                        {formatLabel(label)} ({count})

                      </button>

                    ))}

                  </div>

                  <div className="relative">

                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                    <input
                      value={entitySearch}
                      onChange={(event) => {
                        setEntitySearch(event.target.value);
                        setEntityPage(1);
                      }}
                      placeholder="Search extracted entities..."
                      aria-label="Search extracted entities"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none dark:border-slate-700 dark:bg-slate-950"
                    />

                  </div>

                  <p className="text-xs text-slate-500">
                    {filteredEntities.length} matching entities
                  </p>

                  <div className="grid max-h-[420px] gap-3 overflow-y-auto sm:grid-cols-2">

                    {visibleEntities.map((entity, index) => (

                      <div
                        key={`${entity.label}-${index}`}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950"
                      >

                        <span className="inline-flex rounded-md bg-teal-100 px-2 py-1 text-[10px] font-semibold text-teal-700 dark:bg-teal-950 dark:text-teal-400">
                          {formatLabel(entity.label)}
                        </span>

                        <p className="mt-2 break-words text-sm font-medium">
                          {entity.text}
                        </p>

                      </div>

                    ))}

                  </div>

                  {visibleEntities.length === 0 && (
                    <p className="py-8 text-center text-sm text-slate-500">
                      No matching entities.
                    </p>
                  )}

                  {totalEntityPages > 1 && (

                    <div className="flex items-center justify-between gap-3">

                      <Button
                        size="sm"
                        variant="outline"
                        disabled={currentEntityPage === 1}
                        onClick={() =>
                          setEntityPage(
                            currentEntityPage - 1
                          )
                        }
                      >
                        Previous
                      </Button>

                      <span className="text-xs text-slate-500">
                        Page {currentEntityPage} of {totalEntityPages}
                      </span>

                      <Button
                        size="sm"
                        variant="outline"
                        disabled={
                          currentEntityPage === totalEntityPages
                        }
                        onClick={() =>
                          setEntityPage(
                            currentEntityPage + 1
                          )
                        }
                      >
                        Next
                      </Button>

                    </div>

                  )}

                </div>

              )}

              {/* FILE INFORMATION TAB */}

              {previewTab === "info" && (

                <div className="grid gap-3 sm:grid-cols-2">

                  <DetailRow
                    label="Document ID"
                    value={String(details.id)}
                  />

                  <DetailRow
                    label="File Type"
                    value={getFileType(details.filename)}
                  />

                  <DetailRow
                    label="Filename"
                    value={details.filename}
                  />

                  <DetailRow
                    label="Created Date"
                    value={formatDate(details.created_at)}
                  />

                  <DetailRow
                    label="Data Source"
                    value={
                      details.source === "ehr"
                        ? "Imported FHIR record"
                        : "Manual document upload"
                    }
                  />

                  <DetailRow
                    label="Extraction Method"
                    value={
                      details.extraction_method ===
                      "structured_fhir"
                        ? "Structured FHIR extraction"
                        : "Hybrid clinical NLP"
                    }
                  />

                  <DetailRow
                    label="Processing Status"
                    value={details.status}
                  />

                  <DetailRow
                    label="Total Extracted Entities"
                    value={String(details.total_entities)}
                  />

                </div>

              )}

              {detailsError && (
                <p role="alert" className="text-sm text-red-500">
                  {detailsError}
                </p>
              )}

              {/* EXPORT ACTIONS */}

              <div className="flex flex-wrap gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">

                <Button
                  variant="outline"
                  onClick={exportText}
                  className="rounded-xl"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Export Text
                </Button>

                <Button
                  variant="outline"
                  onClick={exportJSON}
                  className="rounded-xl"
                >
                  <FileJson className="mr-2 h-4 w-4" />
                  Export JSON
                </Button>

                {details.source === "upload" ? (

                  <Button
                    disabled={isBusy}
                    onClick={() =>
                      requestAction("reanalyze", details)
                    }
                    className="rounded-xl bg-teal-600 text-white hover:bg-teal-700"
                  >
                    <Brain className="mr-2 h-4 w-4" />
                    Reanalyze
                  </Button>

                ) : (

                  <Link
                    href="/dashboard/ehr"
                    className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-sm font-medium text-white"
                  >
                    <Database className="h-4 w-4" />
                    Manage EHR
                  </Link>

                )}

              </div>

              <p className="text-xs text-slate-500">
                Exports contain extracted clinical information,
                not the original uploaded file. Store exported
                data securely.
              </p>

            </div>

          ) : null}

        </Modal>

      )}

      {/* CONFIRMATION DIALOG */}

      {pendingAction && (

        <Modal
          title={
            pendingAction.type === "delete"
              ? "Delete Document"
              : "Reanalyze Document"
          }
          onClose={() => {
            setPendingAction(null);
            setActionError("");
          }}
          locked={isBusy}
          confirmation
        >

          <div className="space-y-5">

            <div
              className={`inline-flex rounded-2xl p-4 ${
                pendingAction.type === "delete"
                  ? "bg-red-50 text-red-500 dark:bg-red-950"
                  : "bg-teal-50 text-teal-600 dark:bg-teal-950"
              }`}
            >

              {pendingAction.type === "delete" ? (
                <Trash2 className="h-8 w-8" />
              ) : (
                <Brain className="h-8 w-8" />
              )}

            </div>

            <div>

              <h3 className="break-all font-semibold">
                {pendingAction.document.filename}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">

                {pendingAction.type === "delete"
                  ? "This will permanently delete the stored document and its extracted entities. This action cannot be undone."
                  : "The latest clinical NLP engine will process this document again and replace its existing extracted entities. The extracted text and document ID will remain unchanged."}

              </p>

            </div>

            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950">

              <p className="text-xs text-slate-500">
                Currently extracted entities
              </p>

              <p className="mt-1 text-2xl font-bold">
                {pendingAction.document.total_entities}
              </p>

            </div>

            {pendingAction.type === "delete" && (

              <label className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50/50 p-4 text-sm dark:border-red-900 dark:bg-red-950/20">

                <input
                  type="checkbox"
                  checked={deleteConfirmed}
                  disabled={isBusy}
                  onChange={(event) =>
                    setDeleteConfirmed(
                      event.target.checked
                    )
                  }
                  className="mt-1 h-4 w-4 accent-red-600"
                />

                <span>
                  I understand that this document and its
                  extracted entities will be permanently deleted.
                </span>

              </label>

            )}

            {actionError && (

              <div
                role="alert"
                className="rounded-xl bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-300"
              >
                {actionError}
              </div>

            )}

            {isBusy && (

              <div
                role="status"
                className="space-y-3 rounded-xl bg-teal-50 p-4 dark:bg-teal-950/30"
              >

                <div className="flex items-center gap-2 text-sm font-medium text-teal-700 dark:text-teal-400">

                  <Loader2 className="h-5 w-5 motion-safe:animate-spin" />

                  {pendingAction.type === "delete"
                    ? "Deleting document..."
                    : "Reanalyzing clinical information..."}

                </div>

                <div className="clinical-shimmer h-2 rounded-full bg-teal-200 dark:bg-teal-900" />

                <p className="text-xs text-slate-500">
                  Please wait until the operation finishes.
                </p>

              </div>

            )}

            <div className="flex flex-wrap justify-end gap-3">

              <Button
                variant="outline"
                disabled={isBusy}
                onClick={() => {
                  setPendingAction(null);
                  setActionError("");
                }}
                className="rounded-xl"
              >
                Cancel
              </Button>

              <Button
                disabled={
                  isBusy ||
                  (
                    pendingAction.type === "delete" &&
                    !deleteConfirmed
                  )
                }
                onClick={executeAction}
                className={`rounded-xl text-white ${
                  pendingAction.type === "delete"
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-teal-600 hover:bg-teal-700"
                }`}
              >

                {isBusy ? (
                  <Loader2 className="mr-2 h-4 w-4 motion-safe:animate-spin" />
                ) : pendingAction.type === "delete" ? (
                  <Trash2 className="mr-2 h-4 w-4" />
                ) : (
                  <Brain className="mr-2 h-4 w-4" />
                )}

                {isBusy
                  ? "Please wait..."
                  : pendingAction.type === "delete"
                  ? "Delete Permanently"
                  : "Start Reanalysis"}

              </Button>

            </div>

          </div>

        </Modal>

      )}

    </main>
  );
}

/* ---------- CLINICAL SUMMARY PANEL ---------- */

function DocumentSummaryPanel({
  document,
  token,
}: {
  document: DocumentDetails;
  token: string;
}) {

  const [summary, setSummary] =
    useState<ClinicalSummaryData | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [retryCount, setRetryCount] = useState(0);

  const documentId = document.id;
  const source = document.source;

  useEffect(() => {

    if (source === "ehr") {
      setLoading(false);
      setSummary(null);
      setError("");
      return;
    }

    if (!token) {
      setLoading(false);
      setSummary(null);
      setError("Please sign in again.");
      return;
    }

    const controller = new AbortController();

    const fetchSummary = async () => {

      setLoading(true);
      setError("");
      setSummary(null);

      try {

        const response = await fetch(
          `${API_URL}/api/documents/${documentId}/summary`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },

            cache: "no-store",

            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error(
            await getApiError(
              response,
              "Unable to generate the clinical summary."
            )
          );
        }

        const data = await response.json();

        if (
          !data.summary ||
          typeof data.summary !== "object" ||
          !data.summary.patient ||
          !data.summary.statistics ||
          !data.summary.metadata ||
          !Array.isArray(data.summary.diagnoses) ||
          !Array.isArray(data.summary.symptoms) ||
          !Array.isArray(data.summary.medications) ||
          !Array.isArray(data.summary.laboratory_results)
        ) {
          throw new Error(
            "Unexpected clinical summary response."
          );
        }

        if (!controller.signal.aborted) {
          setSummary(data.summary);
        }

      } catch (err) {

        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to generate the clinical summary."
          );
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    };

    fetchSummary();

    return () => controller.abort();

  }, [
    document,
    documentId,
    source,
    token,
    retryCount,
  ]);

  /* EHR SUMMARY NOTICE */

  if (source === "ehr") {

    return (
      <div className="rounded-2xl border border-violet-200 bg-violet-50/60 p-8 text-center dark:border-violet-900 dark:bg-violet-950/30">

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 dark:bg-violet-900">

          <Database className="h-8 w-8 text-violet-600 dark:text-violet-400" />

        </div>

        <h3 className="mt-5 text-lg font-semibold">
          Structured EHR Record
        </h3>

        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-500 dark:text-slate-400">

          This record was imported from the FHIR integration
          workspace. Clinical NLP summaries are currently
          generated for manually uploaded clinical reports.
          You can explore this record through the Clinical Text
          and Extracted Entities tabs.

        </p>

        <Link
          href="/dashboard/ehr"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-medium text-white hover:bg-violet-700"
        >

          <Database className="h-4 w-4" />

          Open EHR Integration

          <ArrowUpRight className="h-4 w-4" />

        </Link>

      </div>
    );

  }

  /* SUMMARY LOADING */

  if (loading) {

    return (
      <div
        role="status"
        aria-busy="true"
        className="space-y-5"
      >

        <div className="flex items-center gap-4 rounded-2xl border border-teal-100 bg-teal-50 p-5 dark:border-teal-900 dark:bg-teal-950/40">

          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-100 dark:bg-teal-900">

            <Loader2 className="h-6 w-6 text-teal-600 motion-safe:animate-spin dark:text-teal-400" />

          </div>

          <div>

            <p className="text-sm font-semibold text-teal-700 dark:text-teal-400">
              Generating clinical summary...
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Organizing patient information and extracted clinical entities.
            </p>

          </div>

        </div>

        <div className="rounded-2xl border border-slate-200 p-5 dark:border-slate-800">

          <SkeletonBlock className="h-6 w-48" />

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">

            {[1, 2, 3, 4].map((index) => (

              <SkeletonBlock
                key={index}
                className="h-20 w-full rounded-xl"
              />

            ))}

          </div>

        </div>

        <div className="grid gap-4 sm:grid-cols-2">

          {[1, 2, 3, 4].map((index) => (

            <div
              key={index}
              className="space-y-4 rounded-2xl border border-slate-200 p-5 dark:border-slate-800"
            >

              <SkeletonBlock className="h-5 w-36" />

              <SkeletonBlock className="h-4 w-full" />

              <SkeletonBlock className="h-4 w-4/5" />

            </div>

          ))}

        </div>

      </div>
    );

  }

  /* SUMMARY ERROR */

  if (error) {

    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50/50 p-8 text-center dark:border-red-900 dark:bg-red-950/20"
      >

        <AlertCircle className="mx-auto h-10 w-10 text-red-500" />

        <h3 className="mt-4 font-semibold">
          Unable to generate clinical summary
        </h3>

        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          {error}
        </p>

        <Button
          onClick={() =>
            setRetryCount((previous) => previous + 1)
          }
          className="mt-5 rounded-xl bg-teal-600 text-white hover:bg-teal-700"
        >

          <RefreshCw className="mr-2 h-4 w-4" />

          Try Again

        </Button>

      </div>
    );

  }

  /* SUMMARY RESULT */

  if (!summary) {

    return (
      <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center dark:border-slate-700">

        <FileText className="mx-auto h-10 w-10 text-slate-400" />

        <p className="mt-3 text-sm text-slate-500">
          No clinical summary is available.
        </p>

      </div>
    );

  }

  return (
    <ClinicalSummary
      summary={summary}
      filename={document.filename}
    />
  );

}

/* ---------- DOCUMENT ICON ---------- */

function DocumentIcon({
  document,
}: {
  document: ClinicalDocument;
}) {

  const isEHR = document.source === "ehr";

  const Icon = isEHR
    ? Database
    : getFileType(document.filename) === "JSON"
    ? FileJson
    : FileText;

  return (
    <div
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
        isEHR
          ? "bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-400"
          : "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400"
      }`}
    >

      <Icon className="h-6 w-6" />

    </div>
  );
}

/* ---------- SOURCE BADGE ---------- */

function SourceBadge({
  source,
}: {
  source: ClinicalDocument["source"];
}) {

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${
        source === "ehr"
          ? "bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-400"
          : "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-400"
      }`}
    >

      {source === "ehr" ? (
        <Database className="h-3.5 w-3.5" />
      ) : (
        <Upload className="h-3.5 w-3.5" />
      )}

      {source === "ehr" ? "EHR Record" : "Upload"}

    </span>
  );
}

/* ---------- STATUS BADGE ---------- */

function StatusBadge({
  status,
}: {
  status: string;
}) {

  const normalized = normalizeStatus(status);

  const completed = normalized === "completed";

  const failed = normalized === "failed";

  const Icon = completed
    ? CheckCircle2
    : failed
    ? AlertCircle
    : Clock;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${
        completed
          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
          : failed
          ? "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-400"
          : "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400"
      }`}
    >

      <Icon className="h-3.5 w-3.5" />

      {completed ? "Completed" : status || "Unknown"}

    </span>
  );
}

/* ---------- DOCUMENT ACTIONS ---------- */

function DocumentActions({
  document,
  disabled,
  busy,
  onView,
  onAnalyze,
  onDelete,
}: {
  document: ClinicalDocument;
  disabled: boolean;
  busy: ActionType | null;
  onView: () => void;
  onAnalyze: () => void;
  onDelete: () => void;
}) {

  return (
    <div className="flex flex-wrap items-center gap-2">

      <Button
        size="sm"
        variant="outline"
        disabled={disabled}
        onClick={onView}
        className="rounded-lg"
      >

        <Eye className="mr-1.5 h-4 w-4" />

        View

      </Button>

      {document.source === "ehr" ? (

        <Link
          href="/dashboard/ehr"
          aria-disabled={disabled}
          tabIndex={disabled ? -1 : undefined}
          onClick={(event) => {
            if (disabled) event.preventDefault();
          }}
          className={`inline-flex h-9 items-center gap-1.5 rounded-lg border border-teal-200 px-3 text-xs font-medium text-teal-600 dark:border-teal-900 dark:text-teal-400 ${
            disabled
              ? "pointer-events-none opacity-50"
              : ""
          }`}
        >

          <Database className="h-4 w-4" />

          Manage EHR

        </Link>

      ) : (

        <Button
          size="sm"
          variant="outline"
          disabled={disabled}
          onClick={onAnalyze}
          className="rounded-lg text-teal-600 dark:text-teal-400"
        >

          {busy === "reanalyze" ? (
            <Loader2 className="mr-1.5 h-4 w-4 motion-safe:animate-spin" />
          ) : (
            <Brain className="mr-1.5 h-4 w-4" />
          )}

          Reanalyze

        </Button>

      )}

      <Button
        size="sm"
        variant="outline"
        disabled={disabled}
        onClick={onDelete}
        title="Delete document"
        aria-label={`Delete ${document.filename}`}
        className="rounded-lg border-red-100 text-red-500 hover:bg-red-50 hover:text-red-600 dark:border-red-900 dark:hover:bg-red-950"
      >

        {busy === "delete" ? (
          <Loader2 className="h-4 w-4 motion-safe:animate-spin" />
        ) : (
          <Trash2 className="h-4 w-4" />
        )}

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
  loading,
  active = false,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  value: number | string;
  description: string;
  color: string;
  loading: boolean;
  active?: boolean;
  onClick?: () => void;
}) {

  const colors: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400",

    teal: "bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400",

    purple: "bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-400",

    orange: "bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400",
  };

  const className =
    `group w-full rounded-2xl border bg-white p-6 text-left shadow-sm transition-all duration-300 dark:bg-slate-900 ${
      active
        ? "border-teal-500 ring-2 ring-teal-500/10"
        : "border-slate-200 dark:border-slate-800"
    }`;

  const content = (

    <>

      <div className="flex items-center justify-between">

        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon className="h-6 w-6" />
        </div>

        {loading ? (

          <Loader2 className="h-5 w-5 text-teal-500 motion-safe:animate-spin" />

        ) : onClick ? (

          <ArrowUpRight className="h-5 w-5 text-slate-300 transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-teal-600" />

        ) : null}

      </div>

      {loading ? (

        <SkeletonBlock className="mt-5 h-10 w-24" />

      ) : (

        <p className="mt-5 text-4xl font-bold tracking-tight text-slate-900 dark:text-white">

          {typeof value === "number"
            ? value.toLocaleString()
            : value}

        </p>

      )}

      <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
        {label}
      </p>

      <p className="mt-1 text-xs text-slate-400">
        {description}
      </p>

    </>

  );

  if (onClick) {

    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        aria-busy={loading}
        className={`${className} hover:-translate-y-1 hover:shadow-lg`}
      >
        {content}
      </button>
    );

  }

  return (
    <div
      className={className}
      aria-busy={loading}
    >
      {content}
    </div>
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

/* ---------- DOCUMENT SKELETON ---------- */

function DocumentSkeleton({
  view,
}: {
  view: ViewType;
}) {

  return (
    <div role="status" className="space-y-4">

      <div className="flex items-center gap-3 rounded-xl border border-teal-100 bg-teal-50/70 p-4 dark:border-teal-900 dark:bg-teal-950/30">

        <div className="rounded-xl bg-teal-100 p-3 dark:bg-teal-900">

          <Loader2 className="h-5 w-5 text-teal-600 motion-safe:animate-spin dark:text-teal-400" />

        </div>

        <div>

          <p className="text-sm font-semibold text-teal-700 dark:text-teal-400">
            Fetching clinical documents...
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Preparing your document library.
          </p>

        </div>

      </div>

      <div
        className={
          view === "grid"
            ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
            : "space-y-3"
        }
      >

        {[1, 2, 3, 4, 5, 6].map((index) => (

          <div
            key={index}
            className="rounded-2xl border border-slate-200 p-5 dark:border-slate-800"
          >

            <div className="flex items-center gap-4">

              <SkeletonBlock className="h-12 w-12 shrink-0" />

              <div className="flex-1 space-y-3">

                <SkeletonBlock className="h-4 w-3/5" />

                <SkeletonBlock className="h-3 w-2/5" />

              </div>

              <SkeletonBlock className="h-8 w-20" />

            </div>

            {view === "grid" && (

              <div className="mt-5 space-y-4">

                <SkeletonBlock className="h-16 w-full" />

                <SkeletonBlock className="h-8 w-full" />

              </div>

            )}

          </div>

        ))}

      </div>

      <div className="flex items-center justify-center gap-2 py-4 text-xs text-teal-600 dark:text-teal-400">

        {[0, 1, 2].map((index) => (

          <span
            key={index}
            className="h-1.5 w-1.5 rounded-full bg-teal-500 motion-safe:animate-bounce"
            style={{
              animationDelay: `${index * 150}ms`,
            }}
          />

        ))}

        Loading your document library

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

      <p className="text-xs text-slate-500">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-medium">
        {value}
      </p>

    </div>
  );

}

/* ---------- ACCESSIBLE MODAL ---------- */

function Modal({
  title,
  children,
  onClose,
  locked = false,
  wide = false,
  confirmation = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  locked?: boolean;
  wide?: boolean;
  confirmation?: boolean;
}) {

  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {

    const previousFocus =
      window.document.activeElement as HTMLElement | null;

    modalRef.current?.focus();

    return () => {

      if (previousFocus?.isConnected) {
        previousFocus.focus();
      }

    };

  }, []);

  return (
    <div
      className={`fixed inset-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm ${
        confirmation ? "z-[70]" : "z-[60]"
      }`}
      onClick={() => {
        if (!locked) onClose();
      }}
    >

      <div
        ref={modalRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => {

          if (event.key !== "Tab") return;

          const focusable =
            modalRef.current?.querySelectorAll<HTMLElement>(
              'button:not([disabled]), a[href]:not([aria-disabled="true"]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]'
            );

          if (!focusable?.length) {
            event.preventDefault();
            return;
          }

          const first = focusable[0];

          const last =
            focusable[focusable.length - 1];

          const active =
            window.document.activeElement;

          if (
            event.shiftKey &&
            (
              active === first ||
              active === modalRef.current
            )
          ) {

            event.preventDefault();
            last.focus();

          } else if (
            !event.shiftKey &&
            active === last
          ) {

            event.preventDefault();
            first.focus();

          }

        }}
        className={`max-h-[90dvh] w-full overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl outline-none animate-in fade-in zoom-in-95 dark:border-slate-800 dark:bg-slate-900 dark:text-white ${
          wide ? "max-w-6xl" : "max-w-lg"
        }`}
      >

        <div className="mb-6 flex items-center justify-between gap-4">

          <h2 className="text-xl font-bold">
            {title}
          </h2>

          <button
            disabled={locked}
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-40 dark:hover:bg-slate-800"
          >

            <X className="h-5 w-5" />

          </button>

        </div>

        {children}

      </div>

    </div>
  );

}
