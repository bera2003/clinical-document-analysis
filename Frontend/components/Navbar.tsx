
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

import {
  Stethoscope,
  ArrowRight,
  Sun,
  Moon,
  Menu,
  X,
  ChevronRight,
  Home,
  Layers,
  ShieldCheck,
  Info,
  Mail,
} from "lucide-react";

/* ---------- NAVIGATION LINKS ---------- */

const navigation = [
  { name: "Home", href: "/", icon: Home },
  { name: "Features", href: "/features", icon: Layers },
  { name: "About", href: "/about", icon: Info },
  { name: "Security", href: "/security", icon: ShieldCheck },
  { name: "Contact", href: "/contact", icon: Mail },
];

/* ---------- HIDDEN ROUTES ---------- */

const hidePrefixes = [
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/dashboard",
  "/entities",
  "/profile",
];

/* ---------- NAVBAR COMPONENT ---------- */

export default function Navbar() {
  const pathname = usePathname();

  const [mobileMenu, setMobileMenu] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);

  /* ---------- LOAD SAVED THEME ---------- */

  useEffect(() => {
    try {
      const stored = localStorage.getItem("app_settings");

      if (stored) {
        const settings = JSON.parse(stored);

        const isDark =
          settings.theme === "system"
            ? window.matchMedia("(prefers-color-scheme: dark)").matches
            : settings.theme === "dark"
            ? true
            : settings.theme === "light"
            ? false
            : Boolean(settings.darkMode);

        document.documentElement.classList.toggle(
          "dark",
          isDark
        );

        setDarkMode(isDark);
      } else {
        setDarkMode(
          document.documentElement.classList.contains("dark")
        );
      }
    } catch {
      setDarkMode(
        document.documentElement.classList.contains("dark")
      );
    }

    setMounted(true);
  }, []);

  /* ---------- SYNC THEME CHANGES ---------- */

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setDarkMode(
        document.documentElement.classList.contains("dark")
      );
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  /* ---------- SYSTEM THEME SUPPORT ---------- */

  useEffect(() => {
    const media = window.matchMedia(
      "(prefers-color-scheme: dark)"
    );

    const handleSystemTheme = () => {
      try {
        const stored = localStorage.getItem("app_settings");
        const settings = stored ? JSON.parse(stored) : {};

        if (settings.theme === "system") {
          document.documentElement.classList.toggle(
            "dark",
            media.matches
          );

          setDarkMode(media.matches);
        }
      } catch {
        // Preserve the current appearance.
      }
    };

    media.addEventListener("change", handleSystemTheme);

    return () => {
      media.removeEventListener("change", handleSystemTheme);
    };
  }, []);

  /* ---------- TOGGLE THEME ---------- */

  const toggleTheme = () => {
    const nextDarkMode =
      !document.documentElement.classList.contains("dark");

    document.documentElement.classList.toggle(
      "dark",
      nextDarkMode
    );

    setDarkMode(nextDarkMode);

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
    } catch (error) {
      console.error("Unable to save theme preference:", error);
    }
  };

  /* ---------- SCROLL EFFECT ---------- */

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  /* ---------- CLOSE MENU ON NAVIGATION ---------- */

  useEffect(() => {
    setMobileMenu(false);
  }, [pathname]);

  /* ---------- CLOSE MENU WITH ESCAPE ---------- */

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenu(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  /* ---------- ACTIVE LINK ---------- */

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }

    return (
      pathname === href ||
      pathname.startsWith(`${href}/`)
    );
  };

  /* ---------- HIDE ON DASHBOARD & AUTH PAGES ---------- */

  if (hidePrefixes.some((route) => pathname.startsWith(route))) {
    return null;
  }

  return (
    <header
      className={`sticky top-0 z-50 border-b backdrop-blur-xl transition-all duration-300 ${
        scrolled
          ? "border-slate-200 bg-white/95 shadow-lg shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950/95 dark:shadow-black/20"
          : "border-slate-200/70 bg-white/80 dark:border-slate-800/70 dark:bg-slate-950/80"
      }`}
    >
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between gap-5 px-4 sm:px-6 lg:px-10"
      >
        {/* ================= LOGO ================= */}

        <Link
          href="/"
          onClick={() => setMobileMenu(false)}
          className="group flex shrink-0 items-center gap-3"
        >
          <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 text-white shadow-lg shadow-teal-500/20 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105">

            <Stethoscope className="h-6 w-6" />

            <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-emerald-400 dark:border-slate-950" />

          </div>

          <div>
            <p className="text-lg font-bold leading-tight tracking-tight text-slate-900 dark:text-white">
              Clinical<span className="text-teal-600 dark:text-teal-400"> NLP</span>
            </p>

            <p className="mt-1 hidden text-[10px] font-medium tracking-wide text-slate-500 dark:text-slate-400 sm:block">
              Healthcare Intelligence
            </p>
          </div>
        </Link>

        {/* ================= DESKTOP NAVIGATION ================= */}

        <div className="hidden items-center gap-1 lg:flex">

          {navigation.map((item) => {
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                  active
                    ? "bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-400"
                    : "text-slate-600 hover:bg-slate-100 hover:text-teal-600 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-teal-400"
                }`}
              >
                {item.name}

                {active && (
                  <motion.span
                    layoutId="navbar-active-indicator"
                    className="absolute bottom-0 left-1/4 right-1/4 h-0.5 rounded-full bg-teal-500"
                    transition={{
                      type: "spring",
                      stiffness: 350,
                      damping: 30,
                    }}
                  />
                )}
              </Link>
            );
          })}

        </div>

        {/* ================= RIGHT ACTIONS ================= */}

        <div className="flex items-center gap-2 sm:gap-3">

          {/* THEME SWITCHER */}

          <button
            type="button"
            onClick={toggleTheme}
            disabled={!mounted}
            aria-label={
              darkMode
                ? "Switch to light mode"
                : "Switch to dark mode"
            }
            title={
              darkMode
                ? "Switch to light mode"
                : "Switch to dark mode"
            }
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition-all hover:border-teal-300 hover:bg-teal-50 hover:text-teal-600 dark:border-slate-800 dark:bg-slate-900 dark:text-teal-400 dark:hover:bg-teal-950"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={darkMode ? "moon" : "sun"}
                initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
                transition={{ duration: 0.15 }}
              >
                {darkMode ? (
                  <Moon className="h-[18px] w-[18px]" />
                ) : (
                  <Sun className="h-[18px] w-[18px]" />
                )}
              </motion.span>
            </AnimatePresence>
          </button>

          <div className="hidden h-7 w-px bg-slate-200 dark:bg-slate-800 lg:block" />

          {/* LOGIN */}

          <Link
            href="/login"
            className="hidden rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-teal-600 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-teal-400 lg:inline-flex"
          >
            Login
          </Link>

          {/* GET STARTED */}

          <Link
            href="/signup"
            className="group hidden items-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-500/15 transition-all hover:-translate-y-0.5 hover:shadow-teal-500/30 sm:inline-flex"
          >
            Get Started

            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>

          {/* MOBILE MENU BUTTON */}

          <button
            type="button"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label={mobileMenu ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenu}
            aria-controls="mobile-navigation"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:bg-teal-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 lg:hidden"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={mobileMenu ? "close" : "menu"}
                initial={{ opacity: 0, rotate: -45 }}
                animate={{ opacity: 1, rotate: 0 }}
                exit={{ opacity: 0, rotate: 45 }}
                transition={{ duration: 0.15 }}
              >
                {mobileMenu ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </motion.span>
            </AnimatePresence>
          </button>

        </div>
      </nav>

      {/* ================= MOBILE NAVIGATION ================= */}

      <AnimatePresence initial={false}>

        {mobileMenu && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 lg:hidden"
          >
            <div className="max-h-[calc(100dvh-76px)] space-y-2 overflow-y-auto px-4 py-5 sm:px-6">

              <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                Navigation
              </p>

              {navigation.map((item, index) => {
                const Icon = item.icon;
                const active = isActive(item.href);

                return (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.04 }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setMobileMenu(false)}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition-all ${
                        active
                          ? "border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-400"
                          : "border-transparent text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-900"
                      }`}
                    >
                      <div className="flex items-center gap-3">

                        <div
                          className={`rounded-lg p-2 ${
                            active
                              ? "bg-teal-600 text-white"
                              : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>

                        <span className="text-sm font-semibold">
                          {item.name}
                        </span>

                      </div>

                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </motion.div>
                );
              })}

              {/* MOBILE AUTH BUTTONS */}

              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">

                <Link
                  href="/login"
                  onClick={() => setMobileMenu(false)}
                  className="flex items-center justify-center rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-900"
                >
                  Login
                </Link>

                <Link
                  href="/signup"
                  onClick={() => setMobileMenu(false)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-500/10"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>

              </div>

              <p className="pt-3 text-center text-[10px] text-slate-400">
                Clinical NLP — Healthcare Intelligence Platform
              </p>

            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </header>
  );
}
