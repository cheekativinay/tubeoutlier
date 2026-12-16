"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Crown, HelpCircle, LayoutGrid, Moon, Sun, TrendingUp } from "lucide-react";
import { useAppContext } from "./AppShell";

export function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme, proState, openUpgradeModal, openHelpModal } =
    useAppContext();

  const isTester = pathname === "/";
  const isOutliers = pathname.startsWith("/outliers");

  return (
    <header className="sticky top-0 z-40 h-14 border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-1.5 sm:gap-2 px-2.5 sm:px-6">
        <div className="flex items-center gap-1.5 sm:gap-6 min-w-0">
          <Link
            href="/"
            aria-label="TubeOutlier Home"
            className="flex items-center gap-2 shrink-0 rounded-md"
          >
            <img
              src="/logo.png"
              alt="TubeOutlier"
              className="h-8 w-8 rounded-lg object-cover ring-1 ring-black/10 dark:ring-white/10"
            />
            <span className="hidden sm:inline text-base font-bold tracking-tight">
              TubeOutlier
            </span>
          </Link>

          <nav aria-label="Primary" className="flex items-center gap-0.5 sm:gap-1">
            <Link
              href="/"
              className={`tactile-btn flex shrink-0 items-center gap-1 sm:gap-1.5 rounded-lg border px-1.5 sm:px-2.5 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors duration-150 ${
                isTester
                  ? "border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--ink)] shadow-xs"
                  : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">Tester</span>
              <span className="hidden sm:inline">Feed Tester</span>
            </Link>

            <Link
              href="/outliers"
              className={`tactile-btn flex shrink-0 items-center gap-1 sm:gap-1.5 rounded-lg border px-1.5 sm:px-2.5 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors duration-150 ${
                isOutliers
                  ? "border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--ink)] shadow-xs"
                  : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Outliers</span>
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={openHelpModal}
            aria-label="How to use TubeOutlier"
            title="How to use TubeOutlier"
            className="tactile-btn relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--ink)] before:absolute before:-inset-1 cursor-pointer"
          >
            <HelpCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            className="tactile-btn relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-elevated)] before:absolute before:-inset-1 cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={openUpgradeModal}
            className={`tactile-btn relative flex h-8 sm:h-9 items-center gap-1 sm:gap-1.5 rounded-lg px-2 sm:px-3 text-xs sm:text-sm font-semibold whitespace-nowrap before:absolute before:-inset-y-1 before:inset-x-0 cursor-pointer ${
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
