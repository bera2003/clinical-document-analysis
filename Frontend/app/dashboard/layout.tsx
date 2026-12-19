
"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import {
  Menu,
  Stethoscope,
  Loader2,
} from "lucide-react";

import Sidebar from "@/components/Sidebar";

import {
  SidebarProvider,
  useSidebar,
} from "@/context/SidebarContext";

import { useAuth } from "@/context/AuthContext";

/* ================= DASHBOARD LAYOUT ================= */

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { token, loading } = useAuth();
  const router = useRouter();

  /* ================= AUTHENTICATION PROTECTION ================= */

  useEffect(() => {
    if (!loading && !token) {
      router.replace("/");
    }
  }, [token, loading, router]);

  /* ================= LOADING SCREEN ================= */

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-5">

          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-600 text-white shadow-xl shadow-teal-500/20">
            <Stethoscope className="h-8 w-8" />
          </div>

          <Loader2 className="h-6 w-6 animate-spin text-teal-600 dark:text-teal-400" />

          <div className="text-center">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Clinical NLP
            </h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Loading your clinical workspace...
            </p>
          </div>

        </div>
      </div>
    );
  }

  /* PREVENT UNAUTHORIZED DASHBOARD ACCESS */

  if (!token) return null;

  return (
    <SidebarProvider>
      <DashboardShell>
        {children}
      </DashboardShell>
    </SidebarProvider>
  );
}

/* ================= DASHBOARD SHELL ================= */

function DashboardShell({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  const {
    mobileOpen,
    setMobileOpen,
    toggleMobileSidebar,
  } = useSidebar();

  /* ================= CLOSE ON ROUTE CHANGE ================= */

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname, setMobileOpen]);

  /* ================= CLOSE ON ESCAPE ================= */

  useEffect(() => {
    if (!mobileOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;

      // Let the logout confirmation handle Escape first.
      if (document.querySelector('[role="dialog"]')) {
        return;
      }

      setMobileOpen(false);
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [mobileOpen, setMobileOpen]);

  /* ================= CLOSE ON DESKTOP RESIZE ================= */

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");

    const handleResize = () => {
      if (media.matches) {
        setMobileOpen(false);
      }
    };

    handleResize();

    media.addEventListener("change", handleResize);

    return () => {
      media.removeEventListener("change", handleResize);
    };
  }, [setMobileOpen]);

  /* ================= DASHBOARD UI ================= */

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">

      {/* ================= DESKTOP SIDEBAR ================= */}

      <aside className="relative hidden h-full shrink-0 lg:block">
        <Sidebar />
      </aside>

      {/* ================= MAIN DASHBOARD AREA ================= */}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">

        {/* ================= MOBILE HEADER ================= */}

        <header className="relative z-30 flex h-[70px] shrink-0 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/95 lg:hidden">

          {/* MOBILE MENU BUTTON */}

          <button
            type="button"
            onClick={toggleMobileSidebar}
            aria-label="Open dashboard navigation"
            aria-expanded={mobileOpen}
            aria-controls="mobile-dashboard-sidebar"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:border-teal-300 hover:bg-teal-50 hover:text-teal-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-teal-950 dark:hover:text-teal-400"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* MOBILE BRANDING */}

          <Link
            href="/dashboard"
            className="flex items-center gap-2.5"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 text-white shadow-md shadow-teal-500/20">
              <Stethoscope className="h-5 w-5" />
            </div>

            <div>
              <h2 className="text-base font-bold leading-tight tracking-tight">
                Clinical
                <span className="text-teal-600 dark:text-teal-400">
                  {" "}NLP
                </span>
              </h2>

              <p className="text-[9px] font-medium text-slate-500 dark:text-slate-400">
                Healthcare Intelligence
              </p>
            </div>
          </Link>

          {/* WORKSPACE INDICATOR */}

          <div
            title="Clinical workspace"
            className="flex h-10 w-10 items-center justify-center"
          >
            <div className="relative flex h-3 w-3 items-center justify-center">

              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50 motion-reduce:animate-none" />

              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />

            </div>
          </div>

        </header>

        {/* ================= PAGE CONTENT ================= */}

        <div
          id="dashboard-content"
          className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden bg-slate-50 dark:bg-slate-950"
        >
          {children}
        </div>

      </div>

      {/* ================= MOBILE SIDEBAR DRAWER ================= */}

      <AnimatePresence>

        {mobileOpen && (

          <>

            {/* BACKDROP OVERLAY */}

            <motion.div
              key="sidebar-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 0.2,
              }}
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
              className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
            />

            {/* MOBILE SIDEBAR */}

            <motion.aside
              key="mobile-sidebar"
              id="mobile-dashboard-sidebar"
              aria-label="Mobile dashboard navigation"
              initial={{
                x: reduceMotion ? 0 : "-100%",
                opacity: reduceMotion ? 0 : 1,
              }}
              animate={{
                x: 0,
                opacity: 1,
              }}
              exit={{
                x: reduceMotion ? 0 : "-100%",
                opacity: reduceMotion ? 0 : 1,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.25,
                ease: "easeInOut",
              }}
              className="fixed bottom-0 left-0 top-0 z-50 w-[270px] max-w-full shadow-2xl lg:hidden"
            >
              <Sidebar mobile />
            </motion.aside>

          </>

        )}

      </AnimatePresence>

    </div>
  );
}
