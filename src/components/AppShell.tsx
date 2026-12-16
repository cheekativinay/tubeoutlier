"use client";

import { MotionConfig } from "framer-motion";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { loadProState, loadTheme, saveProState, saveTheme } from "@/lib/storage";
import type { ProState, ThemeMode } from "@/lib/types";
import { HelpModal } from "./HelpModal";
import { Navbar } from "./Navbar";
import { UpgradeModal } from "./UpgradeModal";

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  proState: ProState;
  setProStatus: (next: ProState) => void;
  openUpgradeModal: () => void;
  openHelpModal: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppContext must be used inside AppShell.");
  }
  return ctx;
}

export function AppShell({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [proState, setProState] = useState<ProState>({
    isPro: false,
    unlockedAt: null,
    planLabel: null,
  });
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    const savedTheme = loadTheme();
    setTheme(savedTheme);
    document.documentElement.classList.toggle("dark", savedTheme === "dark");

    const localPro = loadProState();
    setProState(localPro);

    const controller = new AbortController();
    fetch("/api/unlock", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { isPro?: boolean; planLabel?: string | null } | null) => {
        if (!data || typeof data.isPro !== "boolean") return;
        const verified: ProState = {
          isPro: data.isPro,
          unlockedAt: data.isPro ? localPro.unlockedAt ?? new Date().toISOString() : null,
          planLabel: data.isPro ? data.planLabel ?? "Pro Access" : null,
        };
        setProState(verified);
        saveProState(verified);
      })
      .catch(() => {
        // Ignore abort/offline errors
      });

    return () => controller.abort();
  }, []);

  const toggleTheme = () => {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    saveTheme(next);
  };

  const setProStatus = (next: ProState) => {
    setProState(next);
    saveProState(next);
  };

  return (
    <MotionConfig reducedMotion="user">
      <AppContext.Provider
        value={{
          theme,
          toggleTheme,
          proState,
          setProStatus,
          openUpgradeModal: () => setUpgradeOpen(true),
          openHelpModal: () => setHelpOpen(true),
        }}
      >
        <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
          <Navbar />
          <main className="flex-1 flex flex-col">{children}</main>
          <UpgradeModal
            open={upgradeOpen}
            onClose={() => setUpgradeOpen(false)}
            proState={proState}
            onProStatusChange={setProStatus}
          />
          <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />
        </div>
      </AppContext.Provider>
    </MotionConfig>
  );
}
