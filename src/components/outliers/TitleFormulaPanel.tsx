"use client";

import { useState } from "react";
import { Check, Copy, Crown, Lock, Sparkles } from "lucide-react";
import { formatOutlierMultiplier } from "@/lib/outliers-ui";
import type { ExtractedTitleFormula } from "@/lib/youtube";

interface TitleFormulaPanelProps {
  formulas: ExtractedTitleFormula[];
  isPro: boolean;
  onOpenUpgrade: () => void;
}

const FREE_VISIBLE_FORMULAS = 2;

export function TitleFormulaPanel({
  formulas,
  isPro,
  onOpenUpgrade,
}: TitleFormulaPanelProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  if (formulas.length === 0) return null;

  const visibleFormulas = isPro
    ? formulas
    : formulas.slice(0, FREE_VISIBLE_FORMULAS);
  const lockedFormulas = isPro ? [] : formulas.slice(FREE_VISIBLE_FORMULAS);

  const handleCopyOne = async (formula: ExtractedTitleFormula) => {
    try {
      await navigator.clipboard.writeText(formula.template);
      setCopiedId(formula.id);
      window.setTimeout(() => setCopiedId((cur) => (cur === formula.id ? null : cur)), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleCopyAll = async () => {
    if (!isPro) {
      onOpenUpgrade();
      return;
    }
    const payload = formulas
      .map((item, idx) => `${idx + 1}. [${item.archetype}] ${item.template}`)
      .join("\n");
    try {
      await navigator.clipboard.writeText(payload);
      setCopiedAll(true);
      window.setTimeout(() => setCopiedAll(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <section
      aria-label="Niche Title Formula Extractor"
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5"
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <h2 className="text-sm sm:text-base font-bold tracking-tight text-[var(--ink)]">
              Niche Title Formula Extractor
            </h2>
            <span className="font-mono tabular-nums rounded-md border border-[var(--border)] bg-[var(--surface-elevated)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--ink-muted)]">
              Top {formulas.length} hooks
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
            Deterministic hook archetypes &amp; remix templates pulled from this
            scan&apos;s highest-performing outliers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleCopyAll()}
          className={`tactile-btn inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold cursor-pointer ${
            isPro
              ? "border-[var(--border)] bg-[var(--ink)] text-[var(--bg)] hover:opacity-90"
              : "border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--ink)] hover:border-[var(--accent)]/60"
          }`}
        >
          {isPro ? (
            copiedAll ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )
          ) : (
            <Lock className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
          )}
          <span>{copiedAll ? "Copied all ✓" : "Copy All Templates"}</span>
          {!isPro ? (
            <span className="rounded bg-[var(--accent)]/15 px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent)]">
              PRO
            </span>
          ) : null}
        </button>
      </div>

      <div className="mt-3.5 grid grid-cols-1 gap-2.5 md:grid-cols-2">
        {visibleFormulas.map((formula) => {
          const isCopied = copiedId === formula.id;
          return (
            <div
              key={formula.id}
              className="flex flex-col justify-between gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink)]">
                    {formula.archetype}
                  </span>
                  <span className="font-mono tabular-nums text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    {formatOutlierMultiplier(formula.outlierScore)} outlier
                  </span>
                </div>
                <p className="text-sm font-semibold leading-snug text-[var(--ink)]">
                  {formula.template}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2">
                <span className="truncate text-[11px] text-[var(--ink-muted)]">
                  From: &ldquo;{formula.sourceTitle}&rdquo;
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopyOne(formula)}
                  aria-label={`Copy ${formula.archetype} template`}
                  className="tactile-btn inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 text-[11px] font-medium text-[var(--ink)] hover:border-[var(--ink-muted)]/60 cursor-pointer"
                >
                  {isCopied ? (
                    <Check className="h-3 w-3 text-emerald-500" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3 w-3" aria-hidden="true" />
                  )}
                  <span>{isCopied ? "Copied" : "Copy"}</span>
                </button>
              </div>
            </div>
          );
        })}

        {lockedFormulas.length > 0 ? (
          <div className="md:col-span-2 flex flex-col gap-2.5 rounded-xl border border-dashed border-[var(--accent)]/40 bg-[var(--accent)]/[0.04] p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                {lockedFormulas.map((locked) => (
                  <span
                    key={locked.id}
                    className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-muted)]"
                  >
                    <Lock className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                    <span>{locked.archetype}</span>
                    <span className="font-mono tabular-nums text-[var(--ink)]">
                      ({formatOutlierMultiplier(locked.outlierScore)})
                    </span>
                  </span>
                ))}
              </div>
              <p className="text-xs text-[var(--ink-muted)]">
                Unlock{" "}
                <strong className="font-mono tabular-nums text-[var(--ink)]">
                  {lockedFormulas.length}
                </strong>{" "}
                more proven niche formula{lockedFormulas.length === 1 ? "" : "s"} + 1-click Copy All Templates with the Founding Creator Pass.
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenUpgrade}
              className="tactile-btn inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] cursor-pointer"
            >
              <Crown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Unlock Full Breakdown</span>
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
