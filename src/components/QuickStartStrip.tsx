"use client";

import { useEffect, useState } from "react";
import { Lightbulb, X } from "lucide-react";
import {
  loadQuickStartDismissed,
  saveQuickStartDismissed,
  type QuickStartKey,
} from "@/lib/storage";

interface QuickStartStripProps {
  storageKey: QuickStartKey;
  text: string;
}

export function QuickStartStrip({ storageKey, text }: QuickStartStripProps) {
  const [hydrated, setHydrated] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    setDismissed(loadQuickStartDismissed(storageKey));
    setHydrated(true);
  }, [storageKey]);

  if (!hydrated || dismissed) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    saveQuickStartDismissed(storageKey);
  };

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)]/80 px-3.5 py-2 text-xs text-[var(--ink-muted)]">
      <div className="flex items-center gap-2 min-w-0">
        <Lightbulb
          className="h-3.5 w-3.5 shrink-0 text-amber-500"
          aria-hidden="true"
        />
        <p className="leading-snug text-[var(--ink)]">{text}</p>
      </div>
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss quick start guide"
        title="Dismiss quick start guide"
        className="tactile-btn relative flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--ink)] before:absolute before:-inset-1.5 cursor-pointer"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
