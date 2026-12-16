"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeftRight,
  Clock,
  Contrast,
  Download,
  Eye,
  Flame,
  Gauge,
  LayoutGrid,
  Search,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Type,
  X,
} from "lucide-react";

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
}

type HelpTab = "tester" | "outliers";

const TESTER_GUIDE_ITEMS = [
  {
    title: "Quick Workflow",
    description:
      "Upload Thumbnail A (and toggle A/B Compare for Thumbnail B) + enter your Title → preview across Mobile 390px, Desktop Grid, and Sidebar in YT Light & YT Dark.",
    Icon: LayoutGrid,
  },
  {
    title: "Stop-Scroll Score (0–100)",
    description:
      "Automatic local browser pixel check of contrast, dark-feed pop, bottom-right safe-zone clutter, and title length (aim for 75+).",
    Icon: Gauge,
  },
  {
    title: "Blur / Squint Test (0–8px)",
    description:
      "Simulates fast mobile scrolling—if your main subject or text disappears at 4px blur, simplify it.",
    Icon: Eye,
  },
  {
    title: "Grayscale Value Check",
    description:
      "Removes color to test pure light-vs-dark separation.",
    Icon: Contrast,
  },
  {
    title: "Timestamp Safe-Zone",
    description:
      "Highlights YouTube's bottom-right duration pill area so your text or face isn't covered.",
    Icon: Clock,
  },
  {
    title: "Title Truncation Meter",
    description:
      "<=42 chars (Safe everywhere), 43–60 chars (Fits Mobile, may clip on Desktop/Sidebar), >60 chars (Clipped in most feeds).",
    Icon: Type,
  },
  {
    title: "Preview Metadata & Export PNG",
    description:
      "Customize placeholder views, age, duration & channel avatar, then click Export Feed PNG to save or share. (Unpublished thumbnails never leave your device.)",
    Icon: Download,
  },
] as const;

const OUTLIERS_GUIDE_ITEMS = [
  {
    title: "Scanning & Watchlist",
    description:
      "Paste any @handle, UC... ID, or youtube.com/@handle URL (or pick a Starter Niche). Save up to 3 channels Free (25 on Pro) to scan together.",
    Icon: Search,
  },
  {
    title: "Outlier Score (e.g., 11.9x)",
    description:
      "Video views ÷ that channel's median views (Long-form and Shorts <=60s use separate medians). 5x+ = proven breakout topic.",
    Icon: Flame,
  },
  {
    title: "Cold-Viral (V/S — e.g., 3.5x subs)",
    description:
      "Views ÷ Subscribers. 3x+ proves YouTube pushed the topic to cold non-subscribers—ideal for small channels.",
    Icon: TrendingUp,
  },
  {
    title: "Filters & Sort",
    description:
      "Narrow by Format (Long-form/Shorts), Min Outlier (2x+/5x+/10x+), Timeframe (30d–All), and sort by Score, Views/Subs, Views, or Newest.",
    Icon: SlidersHorizontal,
  },
  {
    title: "Niche Title Formula Extractor",
    description:
      "Turns top breakout titles into reusable hook templates (2 free, full list + Copy All on Pro).",
    Icon: Sparkles,
  },
  {
    title: '"Test My Thumbnail Next to This" & CSV Export',
    description:
      "Click on any outlier card to drop that real video directly into the Feed Tester beside your thumbnail. Pro unlocks full CSV export.",
    Icon: ArrowLeftRight,
  },
] as const;

export function HelpModal({ open, onClose }: HelpModalProps) {
  const pathname = usePathname();
  const [activeTab, setActiveTab] = useState<HelpTab>("tester");

  useEffect(() => {
    if (!open) return;
    setActiveTab(pathname.startsWith("/outliers") ? "outliers" : "tester");
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, pathname, onClose]);

  const activeItems =
    activeTab === "tester" ? TESTER_GUIDE_ITEMS : OUTLIERS_GUIDE_ITEMS;

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="help-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="help-modal-title"
        >
          <motion.div
            key="help-panel"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] shadow-2xl"
          >
            {/* Header + Tabs */}
            <div className="shrink-0 border-b border-[var(--border)] px-4 pt-4 pb-3 sm:px-5 sm:pt-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/logo.png"
                    alt="TubeOutlier"
                    className="h-8 w-8 shrink-0 rounded-lg object-cover ring-1 ring-black/10 dark:ring-white/10"
                  />
                  <div>
                    <h2
                      id="help-modal-title"
                      className="text-base font-bold tracking-tight"
                    >
                      How to Use TubeOutlier
                    </h2>
                    <p className="text-xs text-[var(--ink-muted)]">
                      Every button, diagnostic, and metric explained simply.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close help modal"
                  className="tactile-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div
                role="tablist"
                aria-label="TubeOutlier feature guides"
                className="mt-3 grid grid-cols-2 gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "tester"}
                  onClick={() => setActiveTab("tester")}
                  className={`tactile-btn flex items-center justify-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                    activeTab === "tester"
                      ? "border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--ink)] shadow-xs"
                      : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">Feed Tester Guide (/)</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "outliers"}
                  onClick={() => setActiveTab("outliers")}
                  className={`tactile-btn flex items-center justify-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                    activeTab === "outliers"
                      ? "border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--ink)] shadow-xs"
                      : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  <TrendingUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">Outlier Finder Guide (/outliers)</span>
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div
              role="tabpanel"
              aria-label={
                activeTab === "tester"
                  ? "Feed Tester Guide"
                  : "Outlier Finder Guide"
              }
              className="flex-1 overflow-y-auto px-4 py-3.5 sm:px-5 sm:py-4"
            >
              <div className="space-y-2">
                {activeItems.map(({ title, description, Icon }) => (
                  <div
                    key={title}
                    className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3"
                  >
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)]/12 text-[var(--accent)]">
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xs font-bold tracking-tight text-[var(--ink)]">
                        {title}
                      </h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                        {description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="shrink-0 flex items-center justify-between gap-2 border-t border-[var(--border)] px-4 py-3 sm:px-5">
              <span className="text-[11px] text-[var(--ink-muted)]">
                Unpublished thumbnails never leave your device.
              </span>
              <button
                type="button"
                onClick={onClose}
                className="tactile-btn h-9 shrink-0 rounded-lg bg-[var(--ink)] px-3.5 text-xs font-semibold text-[var(--bg)] hover:opacity-90 cursor-pointer"
              >
                Got it
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
