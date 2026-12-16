"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Flame, Gauge, LayoutGrid, X } from "lucide-react";

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
}

const HELP_STEPS = [
  {
    step: "01",
    title: "Spot Breakout Ideas (/outliers)",
    description:
      "Paste any @handle to see which topics got 5x+ median views and 3x+ Cold-Viral (Views ÷ Subs) reach.",
    Icon: Flame,
  },
  {
    step: "02",
    title: "Benchmark Next to Winners (/)",
    description:
      "Click 'Test My Thumbnail Next to This' or upload your own thumbnail + <=42-char title to preview Mobile 390px, Desktop Grid, and Sidebar.",
    Icon: LayoutGrid,
  },
  {
    step: "03",
    title: "Verify Stop-Scroll & Squint Contrast",
    description:
      "Aim for 75+ Stop-Scroll Score, keep your focal subject clear at 4px Blur, and export a feed comparison PNG before publishing.",
    Icon: Gauge,
  },
] as const;

export function HelpModal({ open, onClose }: HelpModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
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
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="help-modal-title"
                  className="text-base font-bold tracking-tight"
                >
                  How to Use TubeOutlier
                </h2>
                <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                  Validate topic demand + packaging contrast in under 60 seconds.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close help modal"
                className="tactile-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {HELP_STEPS.map(({ step, title, description, Icon }) => (
                <div
                  key={step}
                  className="flex gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)]/12 text-[var(--accent)]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono tabular-nums text-[10px] font-bold text-[var(--accent)]">
                        STEP {step}
                      </span>
                      <h3 className="text-xs font-bold text-[var(--ink)]">
                        {title}
                      </h3>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                      {description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
              <span className="text-[11px] text-[var(--ink-muted)]">
                Unpublished thumbnails never leave your device.
              </span>
              <button
                type="button"
                onClick={onClose}
                className="tactile-btn h-9 rounded-lg bg-[var(--ink)] px-3.5 text-xs font-semibold text-[var(--bg)] hover:opacity-90 cursor-pointer"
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
