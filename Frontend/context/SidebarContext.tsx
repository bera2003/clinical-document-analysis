
"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
} from "react";

/* ================= CONTEXT TYPE ================= */

interface SidebarContextType {
  collapsed: boolean;
  setCollapsed: Dispatch<SetStateAction<boolean>>;
  toggleSidebar: () => void;

  mobileOpen: boolean;
  setMobileOpen: Dispatch<SetStateAction<boolean>>;
  toggleMobileSidebar: () => void;
  closeMobileSidebar: () => void;
}

/* ================= CREATE CONTEXT ================= */

const SidebarContext = createContext<SidebarContextType | null>(
  null
);

/* ================= PROVIDER ================= */

export function SidebarProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [initialized, setInitialized] = useState(false);

  /* RESTORE SAVED SIDEBAR PREFERENCE */

  useEffect(() => {
    try {
      const saved = localStorage.getItem(
        "clinical_sidebar_collapsed"
      );

      if (saved !== null) {
        setCollapsed(saved === "true");
      }
    } catch {
      // Use the default sidebar state.
    } finally {
      setInitialized(true);
    }
  }, []);

  /* SAVE SIDEBAR PREFERENCE */

  useEffect(() => {
    if (!initialized) return;

    try {
      localStorage.setItem(
        "clinical_sidebar_collapsed",
        String(collapsed)
      );
    } catch {
      // Sidebar remains functional without storage.
    }
  }, [collapsed, initialized]);

  /* DESKTOP SIDEBAR */

  const toggleSidebar = () => {
    setCollapsed((previous) => !previous);
  };

  /* MOBILE SIDEBAR */

  const toggleMobileSidebar = () => {
    setMobileOpen((previous) => !previous);
  };

  const closeMobileSidebar = () => {
    setMobileOpen(false);
  };

  return (
    <SidebarContext.Provider
      value={{
        collapsed,
        setCollapsed,
        toggleSidebar,
        mobileOpen,
        setMobileOpen,
        toggleMobileSidebar,
        closeMobileSidebar,
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

/* ================= CUSTOM HOOK ================= */

export function useSidebar() {
  const context = useContext(SidebarContext);

  if (!context) {
    throw new Error(
      "useSidebar must be used inside SidebarProvider"
    );
  }

  return context;
}
