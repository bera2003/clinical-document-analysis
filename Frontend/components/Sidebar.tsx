
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import {
  LayoutDashboard,
  User,
  FileText,
  Brain,
  BarChart3,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  ChevronRight,
  Sparkles,
  ShieldCheck,
  X,
  AlertCircle,
  Loader2,
  HeartPulse,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { useSidebar } from "@/context/SidebarContext";

/* ================= NAVIGATION ================= */

const menu = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Profile",
    href: "/dashboard/profile",
    icon: User,
  },
  {
    name: "Documents",
    href: "/dashboard/documents",
    icon: FileText,
  },
  {
    name: "Entities",
    href: "/dashboard/entities",
    icon: Brain,
  },
  {
    name: "EHR Integration",
    href: "/dashboard/ehr",
    icon: HeartPulse,
  },
  {
    name: "Analytics",
    href: "/dashboard/analytics",
    icon: BarChart3,
  },
];

const preferences = [
  {
    name: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
  },
];

/* ================= SIDEBAR ================= */

export default function Sidebar({
  mobile = false,
}: {
  mobile?: boolean;
}) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  const { user, logout } = useAuth();

  const {
    collapsed: desktopCollapsed,
    toggleSidebar,
    closeMobileSidebar,
  } = useSidebar();

  const collapsed = mobile ? false : desktopCollapsed;

  const [darkMode, setDarkMode] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [themeError, setThemeError] = useState("");

  /* ================= USER INFORMATION ================= */

  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((name) => name.charAt(0))
      .join("")
      .toUpperCase() || "U";

  /* ================= THEME SYNCHRONIZATION ================= */

  useEffect(() => {
    const syncTheme = () => {
      setDarkMode(
        document.documentElement.classList.contains("dark")
      );
    };

    syncTheme();

    const observer = new MutationObserver(syncTheme);

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  /* ================= THEME SWITCHER ================= */

  const toggleTheme = () => {
    const nextDarkMode =
      !document.documentElement.classList.contains("dark");

    document.documentElement.classList.toggle(
      "dark",
      nextDarkMode
    );

    setDarkMode(nextDarkMode);
    setThemeError("");

    try {
      const stored = localStorage.getItem("app_settings");

      const previousSettings = stored
        ? JSON.parse(stored)
        : {};

      localStorage.setItem(
        "app_settings",
        JSON.stringify({
          emailNotifications: true,
          autoExtraction: true,
          confidenceThreshold: 85,
          ...previousSettings,
          darkMode: nextDarkMode,
          theme: nextDarkMode ? "dark" : "light",
        })
      );
    } catch {
      setThemeError(
        "Theme changed, but the preference could not be saved."
      );
    }
  };

  /* ================= MOBILE NAVIGATION ================= */

  const handleNavigation = () => {
    if (mobile) {
      closeMobileSidebar();
    }
  };

  /* ================= ACTIVE ROUTE ================= */

  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === href;
    }

    return (
      pathname === href ||
      pathname.startsWith(`${href}/`)
    );
  };

  /* ================= LOGOUT ================= */

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    try {
      await logout();
      setShowLogout(false);
    } catch {
      setLogoutError(
        "Unable to sign out. Please try again."
      );
    } finally {
      setLoggingOut(false);
    }
  };

  /* ================= ESCAPE KEY ================= */

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (
        event.key === "Escape" &&
        showLogout &&
        !loggingOut
      ) {
        setShowLogout(false);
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
  }, [loggingOut, showLogout]);

  /* ================= NAVIGATION ITEM ================= */

  const renderNavItem = (
    item: (typeof menu)[number]
  ) => {
    const Icon = item.icon;
    const active = isActive(item.href);

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={handleNavigation}
        title={collapsed ? item.name : undefined}
        aria-label={item.name}
        aria-current={active ? "page" : undefined}
        className={`group relative flex min-h-[46px] items-center overflow-hidden rounded-xl transition-colors duration-200 ${
          collapsed
            ? "justify-center px-2"
            : "gap-3 px-3"
        } ${
          active
            ? "bg-teal-50 font-semibold text-teal-700 dark:bg-teal-950/70 dark:text-teal-400"
            : "text-slate-600 hover:bg-slate-100 hover:text-teal-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-teal-400"
        }`}
      >

        {/* ACTIVE INDICATOR */}

        {active && (
          <motion.span
            layoutId={
              mobile
                ? "mobile-sidebar-active-indicator"
                : "desktop-sidebar-active-indicator"
            }
            className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-teal-500"
            transition={{
              duration: reduceMotion ? 0 : 0.2,
            }}
          />
        )}

        {/* ICON */}

        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
            active
              ? "bg-teal-600 text-white shadow-sm shadow-teal-500/20"
              : "group-hover:bg-teal-100 dark:group-hover:bg-teal-950"
          }`}
        >

          <Icon className="h-[19px] w-[19px]" />

        </div>

        {/* LABEL */}

        {!collapsed && (
          <>

            <span className="flex-1 whitespace-nowrap text-sm">
              {item.name}
            </span>

            {active && (
              <ChevronRight className="h-4 w-4 shrink-0 text-teal-500" />
            )}

          </>
        )}

      </Link>
    );
  };

  return (
    <>

      {/* ================= SIDEBAR CONTAINER ================= */}

      <motion.div
        initial={false}
        animate={{
          width: collapsed ? 80 : 270,
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.25,
          ease: "easeInOut",
        }}
        className="relative flex h-full min-h-0 shrink-0 flex-col overflow-hidden border-r border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
      >

        {/* ================= CLINIQ BRAND HEADER ================= */}

        <div
          className={`flex shrink-0 items-center border-b border-slate-100 py-5 dark:border-slate-800 ${
            collapsed
              ? "justify-center px-2"
              : "justify-between gap-2 px-4"
          }`}
        >

          <Link
            href="/dashboard"
            onClick={handleNavigation}
            aria-label="CliniQ dashboard"
            title={collapsed ? "CliniQ Dashboard" : undefined}
            className="group flex min-w-0 items-center gap-3"
          >

            {/* CLINIQ LOGO SYMBOL */}

            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-teal-100 bg-white shadow-sm shadow-teal-500/10 transition-all duration-300 group-hover:scale-105 group-hover:border-teal-300 dark:border-slate-700">

              <Image
                src="/cliniq-logo.webp"
                alt=""
                width={112}
                height={112}
                priority
                className="pointer-events-none absolute left-1/2 top-1/2 h-[112px] w-[112px] max-w-none -translate-x-[52%] -translate-y-[38%] object-contain"
              />

            </div>

            {/* CLINIQ BRAND NAME */}

            {!collapsed && (

              <div className="min-w-0">

                <p className="whitespace-nowrap text-2xl font-extrabold leading-none tracking-tight text-slate-900 dark:text-white">

                  Clini<span className="text-teal-600 dark:text-teal-400">Q</span>

                </p>

                <p className="mt-1.5 whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">

                  Clinical NLP

                </p>

              </div>

            )}

          </Link>

          {/* DESKTOP COLLAPSE BUTTON */}

          {!collapsed && !mobile && (

            <button
              type="button"
              onClick={toggleSidebar}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              className="shrink-0 rounded-lg p-2 text-slate-400 transition-colors hover:bg-teal-50 hover:text-teal-600 dark:hover:bg-teal-950 dark:hover:text-teal-400"
            >

              <PanelLeftClose className="h-5 w-5" />

            </button>

          )}

          {/* MOBILE CLOSE BUTTON */}

          {mobile && (

            <button
              type="button"
              onClick={closeMobileSidebar}
              aria-label="Close sidebar"
              className="shrink-0 rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
            >

              <X className="h-5 w-5" />

            </button>

          )}

        </div>

        {/* ================= EXPAND BUTTON ================= */}

        {collapsed && !mobile && (

          <div className="flex justify-center border-b border-slate-100 py-3 dark:border-slate-800">

            <button
              type="button"
              onClick={toggleSidebar}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="rounded-lg p-2.5 text-slate-500 transition-colors hover:bg-teal-50 hover:text-teal-600 dark:text-slate-400 dark:hover:bg-teal-950 dark:hover:text-teal-400"
            >

              <PanelLeftOpen className="h-5 w-5" />

            </button>

          </div>

        )}

        {/* ================= SCROLLABLE NAVIGATION ================= */}

        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 py-5">

          {!collapsed && (

            <div className="mb-3 px-3">

              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">

                Workspace

              </p>

            </div>

          )}

          <nav
            aria-label="Dashboard navigation"
            className="space-y-1.5"
          >

            {menu.map(renderNavItem)}

          </nav>

          {/* ================= PREFERENCES ================= */}

          <div className="my-5 border-t border-slate-100 dark:border-slate-800" />

          {!collapsed && (

            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">

              Preferences

            </p>

          )}

          <nav
            aria-label="Dashboard preferences"
            className="space-y-1.5"
          >

            {preferences.map(renderNavItem)}

          </nav>

          {/* ================= THEME BUTTON ================= */}

          <button
            type="button"
            onClick={toggleTheme}
            title={darkMode ? "Light mode" : "Dark mode"}
            aria-label={
              darkMode
                ? "Switch to light mode"
                : "Switch to dark mode"
            }
            className={`group mt-1.5 flex min-h-[46px] w-full items-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 hover:text-teal-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-teal-400 ${
              collapsed
                ? "justify-center px-2"
                : "gap-3 px-3"
            }`}
          >

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg group-hover:bg-teal-100 dark:group-hover:bg-teal-950">

              <AnimatePresence
                mode="wait"
                initial={false}
              >

                <motion.span
                  key={darkMode ? "sun" : "moon"}
                  initial={{
                    opacity: 0,
                    rotate: reduceMotion ? 0 : -90,
                  }}
                  animate={{
                    opacity: 1,
                    rotate: 0,
                  }}
                  exit={{
                    opacity: 0,
                    rotate: reduceMotion ? 0 : 90,
                  }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.15,
                  }}
                >

                  {darkMode ? (

                    <Sun className="h-5 w-5" />

                  ) : (

                    <Moon className="h-5 w-5" />

                  )}

                </motion.span>

              </AnimatePresence>

            </div>

            {!collapsed && (

              <span className="flex-1 text-left text-sm font-medium">

                {darkMode ? "Light Mode" : "Dark Mode"}

              </span>

            )}

          </button>

          {themeError && (

            <p
              role="status"
              className="mt-2 break-words px-2 text-[10px] text-amber-600 dark:text-amber-400"
            >

              {themeError}

            </p>

          )}

        </div>

        {/* ================= BOTTOM SECTION ================= */}

        <div className="shrink-0 space-y-3 p-3">

          {/* CLINIQ WORKSPACE CARD */}

          {!collapsed && (

            <div className="relative hidden overflow-hidden rounded-2xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-700 p-4 text-white [@media(min-height:800px)]:block">

              <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full border border-white/10" />

              <div className="pointer-events-none absolute -bottom-16 -right-8 h-40 w-40 rounded-full border border-white/10" />

              <div className="relative">

                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/10">

                  <Sparkles className="h-5 w-5 text-teal-300" />

                </div>

                <h3 className="text-sm font-semibold">

                  Clini<span className="text-teal-300">Q</span> Workspace

                </h3>

                <p className="mt-1.5 text-[11px] leading-relaxed text-teal-100/70">

                  Clinical documents, structured entities
                  and intelligent healthcare summaries.

                </p>

                <div className="mt-3 flex items-center gap-1.5 text-[10px] font-medium text-teal-300">

                  <ShieldCheck className="h-3.5 w-3.5" />

                  Clinical Intelligence

                </div>

              </div>

            </div>

          )}

          {/* ================= USER PROFILE ================= */}

          <Link
            href="/dashboard/profile"
            onClick={handleNavigation}
            title={
              collapsed
                ? user?.name || "My Profile"
                : undefined
            }
            aria-label="My Profile"
            className={`group flex items-center rounded-xl border border-slate-200 bg-slate-50 py-3 transition-colors hover:border-teal-300 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-teal-800 ${
              collapsed
                ? "justify-center px-1"
                : "gap-3 px-3"
            }`}
          >

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 text-sm font-bold text-white">

              {initials}

            </div>

            {!collapsed && (

              <>

                <div className="min-w-0 flex-1">

                  <p className="truncate text-sm font-semibold">

                    {user?.name || "User"}

                  </p>

                  <p className="mt-1 truncate text-[10px] text-slate-500 dark:text-slate-400">

                    {user?.email || "CliniQ Workspace"}

                  </p>

                </div>

                <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-teal-500" />

              </>

            )}

          </Link>

          {/* ================= LOGOUT BUTTON ================= */}

          <button
            type="button"
            onClick={() => {
              setLogoutError("");
              setShowLogout(true);
            }}
            title="Sign out"
            aria-label="Sign out"
            className={`flex min-h-[44px] w-full items-center rounded-xl border border-transparent text-rose-600 transition-colors hover:border-rose-200 hover:bg-rose-50 dark:text-rose-400 dark:hover:border-rose-900 dark:hover:bg-rose-950/50 ${
              collapsed
                ? "justify-center px-2"
                : "gap-3 px-4"
            }`}
          >

            <LogOut className="h-5 w-5 shrink-0" />

            {!collapsed && (

              <span className="text-sm font-semibold">

                Sign Out

              </span>

            )}

          </button>

          {/* ================= BRAND FOOTER ================= */}

          {!collapsed && (

            <p className="pb-1 text-center text-[10px] text-slate-400">

              <span className="font-semibold text-teal-600 dark:text-teal-400">
                CliniQ
              </span>

              {" "}· Clinical NLP

            </p>

          )}

        </div>

      </motion.div>

      {/* ================= LOGOUT CONFIRMATION ================= */}

      <AnimatePresence>

        {showLogout && (

          <motion.div
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.2,
            }}
            onClick={() => {
              if (!loggingOut) {
                setShowLogout(false);
              }
            }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          >

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby={
                mobile
                  ? "mobile-logout-title"
                  : "desktop-logout-title"
              }
              initial={{
                opacity: 0,
                scale: reduceMotion ? 1 : 0.95,
                y: reduceMotion ? 0 : 15,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                scale: reduceMotion ? 1 : 0.95,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.2,
              }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            >

              <div className="flex items-start justify-between">

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-400">

                  <LogOut className="h-7 w-7" />

                </div>

                <button
                  type="button"
                  disabled={loggingOut}
                  onClick={() => setShowLogout(false)}
                  aria-label="Close confirmation"
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-50 dark:hover:bg-slate-800"
                >

                  <X className="h-5 w-5" />

                </button>

              </div>

              <h2
                id={
                  mobile
                    ? "mobile-logout-title"
                    : "desktop-logout-title"
                }
                className="mt-5 text-xl font-bold"
              >

                Sign out of CliniQ?

              </h2>

              <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">

                You will leave your current clinical workspace.
                You can sign in again whenever you need to
                access your CliniQ dashboard.

              </p>

              {logoutError && (

                <div
                  role="alert"
                  className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-600 dark:bg-rose-950 dark:text-rose-400"
                >

                  <AlertCircle className="h-4 w-4 shrink-0" />

                  {logoutError}

                </div>

              )}

              <div className="mt-7 grid grid-cols-2 gap-3">

                <button
                  type="button"
                  autoFocus
                  disabled={loggingOut}
                  onClick={() => setShowLogout(false)}
                  className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800"
                >

                  Cancel

                </button>

                <button
                  type="button"
                  disabled={loggingOut}
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-50"
                >

                  {loggingOut ? (

                    <>

                      <Loader2 className="h-4 w-4 motion-safe:animate-spin" />

                      Signing out...

                    </>

                  ) : (

                    <>

                      <LogOut className="h-4 w-4" />

                      Sign Out

                    </>

                  )}

                </button>

              </div>

            </motion.div>

          </motion.div>

        )}

      </AnimatePresence>

    </>
  );
}
