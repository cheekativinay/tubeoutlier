"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Crown, Flame, LayoutGrid, Moon, Sun } from "lucide-react";
import { useAppContext } from "./AppShell";

const SPRING_PILL = { type: "spring", stiffness: 400, damping: 30 } as const;

export function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme, proState, openUpgradeModal } = useAppContext();

  const isTester = pathname === "/";
  const isOutliers = pathname.startsWith("/outliers");

  return (
    <header className="sticky top-0 z-40 h-14 border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-6">
        <div className="flex items-center gap-2 sm:gap-6 min-w-0">
          <Link
            href="/"
            aria-label="TubeOutlier Home"
            className="flex items-center gap-2 shrink-0 rounded-md"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--yt-red)] text-white">
              <Flame className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="hidden sm:inline text-base font-bold tracking-tight">
              TubeOutlier
            </span>
          </Link>

          <nav aria-label="Primary" className="flex items-center gap-1 min-w-0">
            <Link
              href="/"
              className={`tactile-btn relative flex items-center gap-1.5 rounded-lg px-2 sm:px-2.5 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap ${
                isTester
                  ? "text-[var(--ink)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              {isTester ? (
                <motion.span
                  layoutId="navbar-tab-pill"
                  transition={SPRING_PILL}
                  className="absolute inset-0 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] shadow-xs"
                  aria-hidden="true"
                />
              ) : null}
              <LayoutGrid className="relative z-10 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="relative z-10 sm:hidden">Tester</span>
              <span className="relative z-10 hidden sm:inline">Feed Tester</span>
            </Link>

            <Link
              href="/outliers"
              className={`tactile-btn relative flex items-center gap-1.5 rounded-lg px-2 sm:px-2.5 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap ${
                isOutliers
                  ? "text-[var(--ink)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              {isOutliers ? (
                <motion.span
                  layoutId="navbar-tab-pill"
                  transition={SPRING_PILL}
                  className="absolute inset-0 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] shadow-xs"
                  aria-hidden="true"
                />
              ) : null}
              <Flame className="relative z-10 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="relative z-10">Outliers</span>
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            className="tactile-btn relative flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-elevated)] before:absolute before:-inset-1 cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={openUpgradeModal}
            className={`tactile-btn relative flex h-9 items-center gap-1.5 rounded-lg px-2.5 sm:px-3 text-xs sm:text-sm font-semibold whitespace-nowrap before:absolute before:-inset-y-1 before:inset-x-0 cursor-pointer ${
              proState.isPro
                ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : "bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]"
            }`}
          >
            <Crown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{proState.isPro ? "Pro" : "Upgrade"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
