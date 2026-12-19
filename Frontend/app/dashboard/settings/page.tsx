
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

import {
  Sun,
  Moon,
  Monitor,
  Bell,
  Brain,
  Shield,
  Save,
  LogOut,
  Sparkles,
  Settings as SettingsIcon,
  Palette,
  User,
  Mail,
  Check,
  CheckCircle2,
  RotateCcw,
  AlertCircle,
  ChevronRight,
  SlidersHorizontal,
  X,
  Info,
  type LucideIcon,
} from "lucide-react";

/* ---------- TYPES ---------- */

type ThemeMode = "light" | "dark" | "system";

type SettingsTab =
  | "appearance"
  | "notifications"
  | "nlp"
  | "account"
  | "security";

interface Settings {
  darkMode: boolean;
  theme: ThemeMode;
  emailNotifications: boolean;
  autoExtraction: boolean;
  confidenceThreshold: number;
}

/* ---------- DEFAULT SETTINGS ---------- */

const defaultSettings: Settings = {
  darkMode: false,
  theme: "light",
  emailNotifications: true,
  autoExtraction: true,
  confidenceThreshold: 85,
};

/* ---------- NAVIGATION ---------- */

const tabs: {
  id: SettingsTab;
  title: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    id: "appearance",
    title: "Appearance",
    description: "Theme and display",
    icon: Palette,
  },
  {
    id: "notifications",
    title: "Notifications",
    description: "Communication preferences",
    icon: Bell,
  },
  {
    id: "nlp",
    title: "NLP Configuration",
    description: "Extraction preferences",
    icon: Brain,
  },
  {
    id: "account",
    title: "Account",
    description: "Personal information",
    icon: User,
  },
  {
    id: "security",
    title: "Security",
    description: "Session management",
    icon: Shield,
  },
];

/* ---------- THEME OPTIONS ---------- */

const themes: {
  id: ThemeMode;
  title: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    id: "light",
    title: "Light",
    description: "Clean and bright",
    icon: Sun,
  },
  {
    id: "dark",
    title: "Dark",
    description: "Comfortable low-light view",
    icon: Moon,
  },
  {
    id: "system",
    title: "System",
    description: "Match your device",
    icon: Monitor,
  },
];

/* ---------- THEME HANDLER ---------- */

function resolveDarkMode(theme: ThemeMode) {
  return (
    theme === "dark" ||
    (theme === "system" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)
  );
}

function applyTheme(theme: ThemeMode) {
  document.documentElement.classList.toggle(
    "dark",
    resolveDarkMode(theme)
  );
}

/* ---------- MAIN COMPONENT ---------- */

export default function SettingsPage() {
  const { user, logout } = useAuth();

  const [settings, setSettings] =
    useState<Settings>({ ...defaultSettings });

  const [savedSettings, setSavedSettings] =
    useState<Settings>({ ...defaultSettings });

  const [activeTab, setActiveTab] =
    useState<SettingsTab>("appearance");

  const [ready, setReady] = useState(false);

  const [message, setMessage] = useState("");

  const [messageType, setMessageType] =
    useState<"success" | "error" | "info">("success");

  const [showLogoutDialog, setShowLogoutDialog] =
    useState(false);

  const [loggingOut, setLoggingOut] = useState(false);

  /* ---------- LOAD EXISTING SETTINGS ---------- */

  useEffect(() => {
    try {
      const stored = localStorage.getItem("app_settings");

      if (stored) {
        const parsed = JSON.parse(stored);

        const theme: ThemeMode =
          parsed.theme === "light" ||
          parsed.theme === "dark" ||
          parsed.theme === "system"
            ? parsed.theme
            : parsed.darkMode
            ? "dark"
            : "light";

        const threshold =
          typeof parsed.confidenceThreshold === "number" &&
          Number.isFinite(parsed.confidenceThreshold)
            ? Math.min(
                100,
                Math.max(
                  50,
                  Math.round(parsed.confidenceThreshold / 5) * 5
                )
              )
            : 85;

        const loadedSettings: Settings = {
          theme,
          darkMode: resolveDarkMode(theme),

          emailNotifications:
            typeof parsed.emailNotifications === "boolean"
              ? parsed.emailNotifications
              : true,

          autoExtraction:
            typeof parsed.autoExtraction === "boolean"
              ? parsed.autoExtraction
              : true,

          confidenceThreshold: threshold,
        };

        setSettings(loadedSettings);
        setSavedSettings(loadedSettings);
        applyTheme(theme);
      } else {
        applyTheme(defaultSettings.theme);
      }
    } catch {
      setMessageType("error");
      setMessage("Unable to load saved preferences.");
    } finally {
      setReady(true);
    }
  }, []);

  /* ---------- SYSTEM THEME LISTENER ---------- */

  useEffect(() => {
    if (!ready) return;

    applyTheme(settings.theme);

    if (settings.theme !== "system") return;

    const media = window.matchMedia(
      "(prefers-color-scheme: dark)"
    );

    const handleChange = () => {
      applyTheme("system");
    };

    media.addEventListener("change", handleChange);

    return () => {
      media.removeEventListener("change", handleChange);
    };
  }, [settings.theme, ready]);

  /* ---------- MESSAGE TIMER ---------- */

  useEffect(() => {
    if (!message) return;

    const timer = window.setTimeout(() => {
      setMessage("");
    }, 4000);

    return () => window.clearTimeout(timer);
  }, [message]);

  /* ---------- UNSAVED CHANGES ---------- */

  const hasChanges =
    settings.theme !== savedSettings.theme ||
    settings.emailNotifications !==
      savedSettings.emailNotifications ||
    settings.autoExtraction !==
      savedSettings.autoExtraction ||
    settings.confidenceThreshold !==
      savedSettings.confidenceThreshold;

  /* ---------- UPDATE SETTINGS ---------- */

  const updateSetting = <K extends keyof Settings>(
    key: K,
    value: Settings[K]
  ) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    setMessage("");
  };

  /* ---------- CHANGE THEME ---------- */

  const changeTheme = (theme: ThemeMode) => {
    setSettings((previous) => ({
      ...previous,
      theme,
      darkMode: resolveDarkMode(theme),
    }));

    applyTheme(theme);
    setMessage("");
  };

  /* ---------- SAVE SETTINGS ---------- */

  const saveSettings = () => {
    try {
      const updatedSettings = {
        ...settings,
        darkMode: resolveDarkMode(settings.theme),
      };

      localStorage.setItem(
        "app_settings",
        JSON.stringify(updatedSettings)
      );

      setSettings(updatedSettings);
      setSavedSettings(updatedSettings);

      setMessageType("success");
      setMessage("Your preferences have been saved.");
    } catch {
      setMessageType("error");
      setMessage("Unable to save preferences.");
    }
  };

  /* ---------- DISCARD CHANGES ---------- */

  const discardChanges = () => {
    setSettings({ ...savedSettings });

    applyTheme(savedSettings.theme);

    setMessageType("info");
    setMessage("Unsaved changes discarded.");
  };

  /* ---------- RESET SETTINGS ---------- */

  const resetSettings = () => {
    setSettings({ ...defaultSettings });

    applyTheme(defaultSettings.theme);

    setMessageType("info");
    setMessage("Defaults restored. Save to keep these changes.");
  };

  /* ---------- LOGOUT ---------- */

  const handleLogout = async () => {
    setLoggingOut(true);

    try {
      await logout();
    } catch {
      setShowLogoutDialog(false);
      setMessageType("error");
      setMessage("Unable to sign out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  /* ---------- CLOSE DIALOG ---------- */

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !loggingOut) {
        setShowLogoutDialog(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [loggingOut]);

  /* ---------- USER INITIALS ---------- */

  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((name) => name.charAt(0))
      .join("")
      .toUpperCase() || "U";

  /* ---------- MAIN UI ---------- */

  return (
    <main className="min-h-screen bg-slate-50/80 dark:bg-slate-950 p-4 md:p-8 transition-colors duration-300">

      <div className="mx-auto max-w-[1400px] space-y-7">

        {/* PAGE HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>

            <p className="text-sm font-medium text-teal-600 dark:text-teal-400">
              Clinical NLP / Settings
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Settings & Preferences
            </h1>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Personalize and manage your clinical workspace.
            </p>

          </div>

          {hasChanges && (

            <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950 px-4 py-2 text-xs font-medium text-amber-700 dark:text-amber-400">

              <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />

              Unsaved changes

            </span>

          )}

        </div>

        {/* HERO BANNER */}

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-700 p-7 md:p-10 text-white shadow-lg">

          <div className="absolute -right-16 -top-24 h-80 w-80 rounded-full border border-white/10" />

          <div className="absolute right-16 -bottom-40 h-96 w-96 rounded-full border border-white/10" />

          <div className="absolute right-20 top-10 hidden lg:flex h-36 w-36 rotate-12 items-center justify-center rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md">

            <SettingsIcon className="h-20 w-20 text-teal-200/60" />

          </div>

          <div className="relative z-10">

            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-medium">

              <Sparkles className="h-4 w-4 text-teal-300" />

              Personalized Clinical Workspace

            </div>

            <h2 className="text-2xl md:text-4xl font-bold tracking-tight">

              Make your workspace yours

            </h2>

            <p className="mt-3 max-w-xl text-sm md:text-base leading-relaxed text-teal-100/80">

              Customize your appearance, manage preferences
              and control your application experience
              from one convenient workspace.

            </p>

          </div>

        </section>

        {/* FEEDBACK MESSAGE */}

        {message && (

          <div
            role="status"
            className={`flex items-center justify-between gap-3 rounded-xl border p-4 animate-in fade-in slide-in-from-top-2 ${
              messageType === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300"
                : messageType === "error"
                ? "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
                : "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300"
            }`}
          >

            <div className="flex items-center gap-3">

              {messageType === "success" ? (

                <CheckCircle2 className="h-5 w-5 shrink-0" />

              ) : messageType === "error" ? (

                <AlertCircle className="h-5 w-5 shrink-0" />

              ) : (

                <Info className="h-5 w-5 shrink-0" />

              )}

              <p className="text-sm font-medium">

                {message}

              </p>

            </div>

            <button
              type="button"
              onClick={() => setMessage("")}
              aria-label="Dismiss message"
            >

              <X className="h-4 w-4" />

            </button>

          </div>

        )}

        {/* SETTINGS LAYOUT */}

        <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-6 items-start">

          {/* SETTINGS SIDEBAR */}

          <Card className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm lg:sticky lg:top-6">

            <CardHeader>

              <CardTitle className="text-lg">

                Preferences

              </CardTitle>

              <CardDescription>

                Manage your workspace

              </CardDescription>

            </CardHeader>

            <CardContent className="space-y-2">

              {tabs.map((tab) => {
                const Icon = tab.icon;

                const active = activeTab === tab.id;

                return (

                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    aria-pressed={active}
                    className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all duration-200 ${
                      active
                        ? "border-teal-200 bg-teal-50 dark:border-teal-900 dark:bg-teal-950"
                        : "border-transparent hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                  >

                    <div
                      className={`rounded-lg p-2.5 ${
                        active
                          ? "bg-teal-600 text-white"
                          : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                      }`}
                    >

                      <Icon className="h-4 w-4" />

                    </div>

                    <div className="min-w-0 flex-1">

                      <p
                        className={`text-sm font-semibold ${
                          active
                            ? "text-teal-700 dark:text-teal-300"
                            : "text-slate-700 dark:text-slate-300"
                        }`}
                      >

                        {tab.title}

                      </p>

                      <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">

                        {tab.description}

                      </p>

                    </div>

                    <ChevronRight
                      className={`h-4 w-4 ${
                        active
                          ? "text-teal-600"
                          : "text-slate-300 dark:text-slate-600"
                      }`}
                    />

                  </button>

                );
              })}

            </CardContent>

          </Card>

          {/* SETTINGS CONTENT */}

          <div
            key={activeTab}
            className="min-w-0 space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-300"
          >

            {/* APPEARANCE */}

            {activeTab === "appearance" && (

              <Card className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">

                <CardHeader>

                  <SectionHeading
                    icon={Palette}
                    title="Appearance"
                    description="Customize the look of your clinical workspace."
                  />

                </CardHeader>

                <CardContent className="space-y-6">

                  <div>

                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">

                      Colour Theme

                    </h3>

                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">

                      Choose your preferred appearance.

                    </p>

                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

                    {themes.map((theme) => {
                      const Icon = theme.icon;

                      const active =
                        settings.theme === theme.id;

                      return (

                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => changeTheme(theme.id)}
                          aria-pressed={active}
                          disabled={!ready}
                          className={`overflow-hidden rounded-2xl border-2 p-3 text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
                            active
                              ? "border-teal-500 bg-teal-50/50 dark:bg-teal-950/30"
                              : "border-slate-200 dark:border-slate-800"
                          }`}
                        >

                          <ThemePreview theme={theme.id} />

                          <div className="mt-4 flex items-center justify-between gap-2">

                            <div className="flex items-center gap-2">

                              <Icon className="h-4 w-4 text-teal-600 dark:text-teal-400" />

                              <p className="text-sm font-semibold text-slate-900 dark:text-white">

                                {theme.title}

                              </p>

                            </div>

                            {active && (

                              <span className="rounded-full bg-teal-600 p-1 text-white">

                                <Check className="h-3 w-3" />

                              </span>

                            )}

                          </div>

                          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">

                            {theme.description}

                          </p>

                        </button>

                      );
                    })}

                  </div>

                  <InfoBox text="Theme changes are previewed immediately. Save your preferences to remember your selected appearance in this browser." />

                </CardContent>

              </Card>

            )}

            {/* NOTIFICATIONS */}

            {activeTab === "notifications" && (

              <Card className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">

                <CardHeader>

                  <SectionHeading
                    icon={Bell}
                    title="Notifications"
                    description="Manage your communication preferences."
                  />

                </CardHeader>

                <CardContent className="space-y-5">

                  <ToggleRow
                    icon={Mail}
                    id="email-notifications"
                    title="Email Notifications"
                    description="Your preferred setting for email notifications."
                    checked={settings.emailNotifications}
                    onChange={(value) =>
                      updateSetting("emailNotifications", value)
                    }
                  />

                  <InfoBox text="This preference is stored locally in your browser. Email delivery requires support from the notification service." />

                </CardContent>

              </Card>

            )}

            {/* NLP CONFIGURATION */}

            {activeTab === "nlp" && (

              <Card className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">

                <CardHeader>

                  <SectionHeading
                    icon={Brain}
                    title="NLP Configuration"
                    description="Manage your preferred entity extraction settings."
                  />

                </CardHeader>

                <CardContent className="space-y-6">

                  {/* AUTO EXTRACTION */}

                  <ToggleRow
                    icon={Sparkles}
                    id="auto-extraction"
                    title="Automatic Entity Extraction"
                    description="Your preferred automatic extraction setting."
                    checked={settings.autoExtraction}
                    onChange={(value) =>
                      updateSetting("autoExtraction", value)
                    }
                  />

                  {/* CONFIDENCE SLIDER */}

                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 p-5 md:p-6">

                    <div className="flex flex-wrap items-center justify-between gap-3">

                      <div>

                        <Label className="text-sm font-semibold text-slate-900 dark:text-white">

                          Confidence Threshold

                        </Label>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">

                          Select your preferred confidence level.

                        </p>

                      </div>

                      <div className="rounded-xl bg-teal-50 dark:bg-teal-950 px-4 py-3">

                        <p className="text-2xl font-bold text-teal-600 dark:text-teal-400">

                          {settings.confidenceThreshold}%

                        </p>

                      </div>

                    </div>

                    <Slider
                      value={[settings.confidenceThreshold]}
                      onValueChange={(value) =>
                        updateSetting(
                          "confidenceThreshold",
                          value[0]
                        )
                      }
                      min={50}
                      max={100}
                      step={5}
                      aria-label="Confidence threshold"
                      className="mt-6"
                    />

                    <div className="mt-3 flex justify-between text-xs text-slate-400">

                      <span>50%</span>
                      <span>75%</span>
                      <span>100%</span>

                    </div>

                    {/* CONFIDENCE PRESETS */}

                    <div className="mt-6">

                      <p className="mb-3 text-xs font-semibold text-slate-500 dark:text-slate-400">

                        Quick Presets

                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

                        {[
                          {
                            title: "Flexible",
                            value: 65,
                            description: "Lower threshold",
                          },
                          {
                            title: "Balanced",
                            value: 85,
                            description: "Default preference",
                          },
                          {
                            title: "Strict",
                            value: 95,
                            description: "Higher threshold",
                          },
                        ].map((preset) => (

                          <button
                            key={preset.title}
                            type="button"
                            onClick={() =>
                              updateSetting(
                                "confidenceThreshold",
                                preset.value
                              )
                            }
                            aria-pressed={
                              settings.confidenceThreshold ===
                              preset.value
                            }
                            className={`rounded-xl border p-4 text-left transition-all hover:-translate-y-0.5 ${
                              settings.confidenceThreshold ===
                              preset.value
                                ? "border-teal-500 bg-teal-50 dark:bg-teal-950"
                                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                            }`}
                          >

                            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">

                              {preset.title}

                            </p>

                            <p className="mt-2 text-xl font-bold text-teal-600 dark:text-teal-400">

                              {preset.value}%

                            </p>

                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">

                              {preset.description}

                            </p>

                          </button>

                        ))}

                      </div>

                    </div>

                  </div>

                  <InfoBox text="These are locally saved NLP preferences. Your current backend extraction logic remains unchanged unless it is explicitly connected to these settings." />

                </CardContent>

              </Card>

            )}

            {/* ACCOUNT SETTINGS */}

            {activeTab === "account" && (

              <Card className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">

                <CardHeader>

                  <SectionHeading
                    icon={User}
                    title="Account Information"
                    description="View your registered account details."
                  />

                </CardHeader>

                <CardContent className="space-y-5">

                  <div className="flex flex-wrap items-center gap-5 rounded-2xl bg-gradient-to-br from-slate-950 to-teal-800 p-6 text-white">

                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-3xl font-bold">

                      {initials}

                    </div>

                    <div className="min-w-0">

                      <h3 className="break-all text-xl font-bold">

                        {user?.name || "User"}

                      </h3>

                      <p className="mt-1 break-all text-sm text-teal-100/80">

                        {user?.email || "Not available"}

                      </p>

                    </div>

                  </div>

                  <AccountRow
                    icon={User}
                    title="Full Name"
                    value={user?.name || "Not available"}
                  />

                  <AccountRow
                    icon={Mail}
                    title="Email Address"
                    value={user?.email || "Not available"}
                  />

                  <Link
                    href="/dashboard/profile"
                    className="flex items-center justify-between gap-3 rounded-xl bg-teal-50 dark:bg-teal-950 p-4 text-sm font-medium text-teal-700 dark:text-teal-400 hover:bg-teal-100 dark:hover:bg-teal-900 transition-colors"
                  >

                    View My Profile

                    <ChevronRight className="h-4 w-4" />

                  </Link>

                  <InfoBox text="Account information is read-only here. Your existing authentication and account data remain unchanged." />

                </CardContent>

              </Card>

            )}

            {/* SECURITY SETTINGS */}

            {activeTab === "security" && (

              <Card className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">

                <CardHeader>

                  <SectionHeading
                    icon={Shield}
                    title="Security & Sessions"
                    description="Manage access to your clinical workspace."
                  />

                </CardHeader>

                <CardContent className="space-y-5">

                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">

                    <div className="flex items-center gap-3">

                      <div className="rounded-xl bg-teal-50 dark:bg-teal-950 p-3">

                        <Monitor className="h-5 w-5 text-teal-600 dark:text-teal-400" />

                      </div>

                      <div>

                        <p className="text-sm font-semibold text-slate-900 dark:text-white">

                          Current Session

                        </p>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">

                          This browser

                        </p>

                      </div>

                    </div>

                    <span
                      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${
                        user
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                          : "bg-slate-100 text-slate-500 dark:bg-slate-800"
                      }`}
                    >

                      <span
                        className={`h-2 w-2 rounded-full ${
                          user
                            ? "bg-emerald-500"
                            : "bg-slate-400"
                        }`}
                      />

                      {user ? "Signed In" : "Not Signed In"}

                    </span>

                  </div>

                  <div className="rounded-2xl border border-red-200 dark:border-red-900 bg-red-50/50 dark:bg-red-950/20 p-5">

                    <div className="flex flex-wrap items-center justify-between gap-4">

                      <div className="flex items-center gap-3">

                        <div className="rounded-xl bg-red-100 dark:bg-red-950 p-3">

                          <LogOut className="h-5 w-5 text-red-600 dark:text-red-400" />

                        </div>

                        <div>

                          <h3 className="text-sm font-semibold text-red-700 dark:text-red-400">

                            Sign Out

                          </h3>

                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">

                            End your current sign-in session.

                          </p>

                        </div>

                      </div>

                      <Button
                        variant="destructive"
                        disabled={loggingOut}
                        onClick={() =>
                          setShowLogoutDialog(true)
                        }
                        className="rounded-xl"
                      >

                        <LogOut className="mr-2 h-4 w-4" />

                        Sign Out

                      </Button>

                    </div>

                  </div>

                  <InfoBox text="Signing out uses your existing authentication handler. Remote logout from every device is not supported by the current settings implementation." />

                </CardContent>

              </Card>

            )}

            {/* RESET PREFERENCES */}

            <Card className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">

              <CardContent>

                <div className="flex flex-wrap items-center justify-between gap-4">

                  <div className="flex items-center gap-3">

                    <div className="rounded-xl bg-slate-100 dark:bg-slate-800 p-3">

                      <RotateCcw className="h-5 w-5 text-slate-500 dark:text-slate-400" />

                    </div>

                    <div>

                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">

                        Reset Preferences

                      </h3>

                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">

                        Restore the original application preferences.

                      </p>

                    </div>

                  </div>

                  <Button
                    variant="outline"
                    disabled={!ready}
                    onClick={resetSettings}
                    className="rounded-xl"
                  >

                    <RotateCcw className="mr-2 h-4 w-4" />

                    Restore Defaults

                  </Button>

                </div>

              </CardContent>

            </Card>

            {/* SAVE CHANGES BAR */}

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">

              <div className="flex items-center gap-3">

                {hasChanges ? (

                  <AlertCircle className="h-5 w-5 text-amber-500" />

                ) : (

                  <CheckCircle2 className="h-5 w-5 text-teal-500" />

                )}

                <div>

                  <p className="text-sm font-semibold text-slate-900 dark:text-white">

                    {hasChanges
                      ? "Unsaved changes"
                      : "No unsaved changes"}

                  </p>

                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">

                    {hasChanges
                      ? "Save your updated preferences."
                      : "Your preferences are up to date."}

                  </p>

                </div>

              </div>

              <div className="flex flex-wrap gap-2">

                <Button
                  variant="outline"
                  disabled={!hasChanges || !ready}
                  onClick={discardChanges}
                  className="rounded-xl"
                >

                  Discard

                </Button>

                <Button
                  disabled={!hasChanges || !ready}
                  onClick={saveSettings}
                  className="rounded-xl bg-teal-600 text-white hover:bg-teal-700"
                >

                  <Save className="mr-2 h-4 w-4" />

                  Save Changes

                </Button>

              </div>

            </div>

          </div>

        </div>

        {/* FOOTER */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 pt-5 text-xs text-slate-500 dark:text-slate-400">

          <p>Clinical NLP — Healthcare Intelligence Platform</p>

          <p>Settings & Preferences</p>

        </div>

      </div>

      {/* LOGOUT CONFIRMATION DIALOG */}

      {showLogoutDialog && (

        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => {
            if (!loggingOut) {
              setShowLogoutDialog(false);
            }
          }}
        >

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-dialog-title"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 shadow-2xl animate-in fade-in zoom-in-95 duration-200"
          >

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950">

              <LogOut className="h-8 w-8 text-red-500" />

            </div>

            <h2
              id="logout-dialog-title"
              className="mt-5 text-center text-xl font-bold text-slate-900 dark:text-white"
            >

              Sign out of your workspace?

            </h2>

            <p className="mt-3 text-center text-sm leading-relaxed text-slate-500 dark:text-slate-400">

              You will need to sign in again to access
              your clinical workspace.

            </p>

            {hasChanges && (

              <p className="mt-4 rounded-xl bg-amber-50 dark:bg-amber-950 p-3 text-xs text-amber-700 dark:text-amber-400">

                You have unsaved preference changes.

              </p>

            )}

            <div className="mt-6 grid grid-cols-2 gap-3">

              <Button
                autoFocus
                variant="outline"
                disabled={loggingOut}
                onClick={() =>
                  setShowLogoutDialog(false)
                }
                className="rounded-xl"
              >

                Cancel

              </Button>

              <Button
                variant="destructive"
                disabled={loggingOut}
                onClick={handleLogout}
                className="rounded-xl"
              >

                {loggingOut
                  ? "Signing out..."
                  : "Sign Out"}

              </Button>

            </div>

          </div>

        </div>

      )}

    </main>
  );
}

/* ---------- SECTION HEADING ---------- */

function SectionHeading({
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

      <div className="shrink-0 rounded-xl bg-teal-50 dark:bg-teal-950 p-3">

        <Icon className="h-5 w-5 text-teal-600 dark:text-teal-400" />

      </div>

      <div>

        <CardTitle className="text-xl">

          {title}

        </CardTitle>

        <CardDescription className="mt-1">

          {description}

        </CardDescription>

      </div>

    </div>

  );
}

/* ---------- THEME PREVIEW ---------- */

function ThemePreview({ theme }: { theme: ThemeMode }) {
  const dark = theme === "dark";

  return (

    <div
      className={`relative flex h-32 overflow-hidden rounded-xl border ${
        dark
          ? "border-slate-700 bg-slate-950"
          : "border-slate-200 bg-slate-100"
      }`}
    >

      {/* MINI SIDEBAR */}

      <div
        className={`w-1/4 shrink-0 space-y-3 p-2 ${
          dark ? "bg-slate-900" : "bg-white"
        }`}
      >

        <div className="h-3 w-full rounded bg-teal-500" />

        {[1, 2, 3, 4].map((item) => (

          <div
            key={item}
            className={`h-1.5 rounded ${
              dark ? "bg-slate-700" : "bg-slate-200"
            }`}
          />

        ))}

      </div>

      {/* MINI CONTENT */}

      <div className="flex-1 space-y-2 p-2">

        <div className="h-8 rounded-md bg-gradient-to-r from-teal-900 to-teal-500" />

        <div className="grid grid-cols-3 gap-1.5">

          {[1, 2, 3].map((item) => (

            <div
              key={item}
              className={`space-y-2 rounded-md p-1.5 ${
                dark ? "bg-slate-800" : "bg-white"
              }`}
            >

              <div className="h-2 w-3/4 rounded bg-teal-500/70" />

              <div
                className={`h-1 rounded ${
                  dark ? "bg-slate-600" : "bg-slate-200"
                }`}
              />

            </div>

          ))}

        </div>

        <div
          className={`space-y-1.5 rounded-md p-2 ${
            dark ? "bg-slate-800" : "bg-white"
          }`}
        >

          {[70, 45, 85].map((width, index) => (

            <div
              key={index}
              className="h-1.5 rounded-full bg-teal-500/60"
              style={{ width: `${width}%` }}
            />

          ))}

        </div>

      </div>

      {theme === "system" && (

        <div className="absolute inset-y-0 right-0 flex w-1/2 items-center justify-center bg-slate-950/90">

          <Monitor className="h-7 w-7 text-teal-300" />

        </div>

      )}

    </div>

  );
}

/* ---------- TOGGLE ROW ---------- */

function ToggleRow({
  icon: Icon,
  id,
  title,
  description,
  checked,
  onChange,
}: {
  icon: LucideIcon;
  id: string;
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (

    <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 p-5">

      <div className="flex min-w-0 items-center gap-3">

        <div className="shrink-0 rounded-xl bg-teal-50 dark:bg-teal-950 p-3">

          <Icon className="h-5 w-5 text-teal-600 dark:text-teal-400" />

        </div>

        <div>

          <Label
            htmlFor={id}
            className="text-sm font-semibold text-slate-900 dark:text-white"
          >

            {title}

          </Label>

          <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">

            {description}

          </p>

        </div>

      </div>

      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onChange}
        className="shrink-0 data-[state=checked]:bg-teal-600"
      />

    </div>

  );
}

/* ---------- ACCOUNT INFORMATION ROW ---------- */

function AccountRow({
  icon: Icon,
  title,
  value,
}: {
  icon: LucideIcon;
  title: string;
  value: string;
}) {
  return (

    <div className="flex items-center gap-4 rounded-xl border border-slate-200 dark:border-slate-800 p-4">

      <div className="shrink-0 rounded-xl bg-slate-100 dark:bg-slate-800 p-3">

        <Icon className="h-5 w-5 text-slate-500 dark:text-slate-400" />

      </div>

      <div className="min-w-0">

        <p className="text-xs text-slate-500 dark:text-slate-400">

          {title}

        </p>

        <p className="mt-1 break-all text-sm font-semibold text-slate-900 dark:text-white">

          {value}

        </p>

      </div>

    </div>

  );
}

/* ---------- INFORMATION BOX ---------- */

function InfoBox({ text }: { text: string }) {
  return (

    <div className="flex items-start gap-3 rounded-xl border border-blue-100 dark:border-blue-900 bg-blue-50/70 dark:bg-blue-950/30 p-4">

      <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />

      <p className="text-xs leading-relaxed text-blue-700 dark:text-blue-300">

        {text}

      </p>

    </div>

  );
}
