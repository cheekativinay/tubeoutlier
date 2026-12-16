"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Crown, ExternalLink, KeyRound, Lock, X } from "lucide-react";
import { sanitizeExternalCheckoutUrl } from "@/lib/site";
import type { ProState } from "@/lib/types";

interface UpgradeModalProps {
  open: boolean;
  onClose: () => void;
  proState: ProState;
  onProStatusChange: (next: ProState) => void;
}

const PLAN_COMPARISON = [
  {
    feature: "25-Channel Competitor Radar",
    free: "3 channels",
    pro: "25 channels",
  },
  {
    feature: "Full Niche Title Formula Extractor",
    free: "Top 2 hooks",
    pro: "All hooks + copy",
  },
  {
    feature: "Cold-Viral (V/S) CSV Export",
    free: "Locked",
    pro: "Full CSV",
  },
  {
    feature: "Watermark-free 2× PNG Decks",
    free: "Watermarked",
    pro: "Watermark-free",
  },
] as const;

export function UpgradeModal({
  open,
  onClose,
  proState,
  onProStatusChange,
}: UpgradeModalProps) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) {
      setCode("");
      setError(null);
      return;
    }
    setCode("");
    setError(null);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const razorpayUrl = sanitizeExternalCheckoutUrl(
    process.env.NEXT_PUBLIC_RAZORPAY_URL
  );
  const lemonUrl = sanitizeExternalCheckoutUrl(
    process.env.NEXT_PUBLIC_LEMON_URL ?? process.env.NEXT_PUBLIC_LEMONSQUEEZY_URL
  );
  const hasCheckoutLinks = Boolean(razorpayUrl || lemonUrl);

  const handleUnlock = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) {
      setError("Enter your Pro access code to continue.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const response = await fetch("/api/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: trimmed }),
      });
      const payload = (await response.json()) as {
        isPro?: boolean;
        planLabel?: string | null;
        error?: string;
      };

      if (!response.ok || !payload.isPro) {
        setError(payload.error ?? "Could not verify that access code.");
        return;
      }

      onProStatusChange({
        isPro: true,
        unlockedAt: new Date().toISOString(),
        planLabel: payload.planLabel ?? "Pro Access",
      });
      setCode("");
    } catch {
      setError("Network error while verifying code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    setLoading(true);
    try {
      await fetch("/api/unlock", { method: "DELETE" });
      onProStatusChange({ isPro: false, unlockedAt: null, planLabel: null });
    } catch {
      // Ignore network error on lock
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="upgrade-backdrop"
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
          aria-labelledby="upgrade-modal-title"
        >
          <motion.div
            key="upgrade-panel"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)]/15 text-[var(--accent)]">
                  <Crown className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="upgrade-modal-title" className="text-base font-bold tracking-tight leading-snug">
                    Find 10x Breakout Video Ideas Before You Film
                  </h2>
                  <p className="font-mono tabular-nums text-xs text-[var(--ink-muted)]">
                    ₹149 one-time · $9 one-time (First 50 creators)
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close upgrade modal"
                className="tactile-btn flex h-10 w-10 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[var(--ink-muted)]">
              Ship client-ready packaging decks without watermarks and track up to
              25 niche channels to spot breakout formats early.
            </p>

            <div className="mt-3 overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)]">
              <div className="grid grid-cols-[1.2fr_0.8fr_0.95fr] border-b border-[var(--border)] px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                <span>Plan Feature</span>
                <span>Free</span>
                <span className="text-emerald-600 dark:text-emerald-400">Pro</span>
              </div>
              <div className="divide-y divide-[var(--border)] text-xs">
                {PLAN_COMPARISON.map((row) => (
                  <div
                    key={row.feature}
                    className="grid grid-cols-[1.2fr_0.8fr_0.95fr] items-center gap-2 px-3 py-2"
                  >
                    <span className="font-medium text-[var(--ink)]">{row.feature}</span>
                    <span className="text-[var(--ink-muted)]">{row.free}</span>
                    <span className="flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{row.pro}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {proState.isPro ? (
              <div className="mt-4 space-y-3">
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-600 dark:text-emerald-400">
                  Pro is verified on this browser. Watermarks are removed from PNG exports.
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={loading}
                  className="tactile-btn flex h-10 items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>Deactivate Pro on this browser</span>
                </button>
              </div>
            ) : (
              <>
                {hasCheckoutLinks ? (
                  <div
                    className={`mt-4 grid gap-2 ${
                      razorpayUrl && lemonUrl ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
                    }`}
                  >
                    {razorpayUrl ? (
                      <a
                        href={razorpayUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="tactile-btn flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
                      >
                        <span>Founding Pass · ₹149</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : null}

                    {lemonUrl ? (
                      <a
                        href={lemonUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="tactile-btn flex h-10 items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-semibold hover:bg-[var(--bg)]"
                      >
                        <span>Founding Pass · $9</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : null}
                  </div>
                ) : (
                  <div className="mt-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-xs text-[var(--ink-muted)]">
                    Self-serve checkout links aren&apos;t active on this deployment yet.
                    Enter your Pro access code below for instant unlock.
                  </div>
                )}

                <form onSubmit={handleUnlock} className="mt-4 space-y-2">
                  <label
                    htmlFor="pro-access-code"
                    className="block text-xs font-medium text-[var(--ink-muted)]"
                  >
                    Have a Pro access code?
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
                      <input
                        id="pro-access-code"
                        type="password"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        aria-describedby={error ? "pro-code-error" : undefined}
                        placeholder="Enter access code"
                        className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] pl-8 pr-3 text-sm outline-none focus:border-[var(--accent)]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      aria-disabled={loading}
                      className="tactile-btn h-10 rounded-lg bg-[var(--ink)] px-4 text-sm font-semibold text-[var(--bg)] hover:opacity-90 disabled:opacity-50 cursor-pointer"
                    >
                      {loading ? "Checking..." : "Unlock"}
                    </button>
                  </div>
                  {error ? (
                    <p id="pro-code-error" className="text-xs text-red-500" role="alert">
                      {error}
                    </p>
                  ) : null}
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
