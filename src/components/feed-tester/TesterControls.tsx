"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  ChevronDown,
  Download,
  Eye,
  Gauge,
  ImagePlus,
  Lock,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { InfoTooltip } from "@/components/InfoTooltip";
import { evaluateTitleTruncation } from "@/lib/feed-tester";
import type { StopScrollAnalysis } from "@/lib/stop-scroll";
import type { ActiveVariant, ThumbnailDraft } from "@/lib/types";

interface TesterControlsProps {
  draft: ThumbnailDraft;
  isPro: boolean;
  isExporting: boolean;
  exportStatus: string | null;
  isReadingFile: boolean;
  stopScroll: StopScrollAnalysis | null;
  scoredVariant: ActiveVariant | null;
  onUpdate: (patch: Partial<ThumbnailDraft>) => void;
  onUploadFile: (target: "A" | "B" | "avatar", file: File) => void;
  onResetSample: () => void;
  onClearAll: () => void;
  onExportPng: () => void;
}

export function TesterControls({
  draft,
  isPro,
  isExporting,
  exportStatus,
  isReadingFile,
  stopScroll,
  scoredVariant,
  onUpdate,
  onUploadFile,
  onResetSample,
  onClearAll,
  onExportPng,
}: TesterControlsProps) {
  const inputARef = useRef<HTMLInputElement>(null);
  const inputBRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const titleTextareaRef = useRef<HTMLTextAreaElement>(null);
  const blurTrackRef = useRef<HTMLDivElement>(null);
  const isDraggingBlurRef = useRef(false);
  const [dragTarget, setDragTarget] = useState<"A" | "B" | null>(null);
  const [showAdvancedMeta, setShowAdvancedMeta] = useState(false);

  useEffect(() => {
    const el = titleTextareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const maxHeight = 104; // up to ~4 rows
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
  }, [draft.title]);

  const clampedBlurPx = Math.min(8, Math.max(0, draft.blurPx));
  const blurPercent = (clampedBlurPx / 8) * 100;

  const updateBlurFromClientX = (clientX: number) => {
    const track = blurTrackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const nextBlur = Math.round(ratio * 80) / 10;
    onUpdate({ blurPx: nextBlur });
  };

  const handleBlurPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.preventDefault();
    isDraggingBlurRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateBlurFromClientX(e.clientX);
  };

  const handleBlurPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDraggingBlurRef.current) return;
    updateBlurFromClientX(e.clientX);
  };

  const handleBlurPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDraggingBlurRef.current) return;
    isDraggingBlurRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleBlurKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 1 : 0.5;
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      next = Math.min(8, Math.round((clampedBlurPx + step) * 10) / 10);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      next = Math.max(0, Math.round((clampedBlurPx - step) * 10) / 10);
    } else if (e.key === "Home") {
      next = 0;
    } else if (e.key === "End") {
      next = 8;
    }
    if (next !== null) {
      e.preventDefault();
      onUpdate({ blurPx: next });
    }
  };

  const titleEval = evaluateTitleTruncation(draft.title);
  const meterPercent = Math.min(100, Math.round((titleEval.length / 75) * 100));

  const meterTextColor =
    titleEval.status === "empty"
      ? "text-[var(--ink-muted)]"
      : titleEval.status === "safe"
        ? "text-emerald-600 dark:text-emerald-400"
        : titleEval.status === "warning"
          ? "text-amber-600 dark:text-amber-400"
          : "text-red-600 dark:text-red-400";

  const meterBarColor =
    titleEval.status === "empty"
      ? "bg-[var(--border)]"
      : titleEval.status === "safe"
        ? "bg-emerald-500"
        : titleEval.status === "warning"
          ? "bg-amber-500"
          : "bg-red-500";

  const handleFileChange = (
    target: "A" | "B" | "avatar",
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadFile(target, file);
    }
    e.target.value = "";
  };

  const handleDrop = (target: "A" | "B", e: DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setDragTarget(null);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onUploadFile(target, file);
    }
  };

  return (
    <aside className="w-full lg:w-[380px] shrink-0 border-b lg:border-b-0 lg:border-r border-[var(--border)] bg-[var(--surface)]/70 p-4 sm:p-5 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h1 className="text-sm font-bold tracking-tight">Packaging Studio</h1>
          <p className="text-xs text-[var(--ink-muted)] whitespace-nowrap">
            0 API units · Live feed
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onResetSample}
            title="Load sample"
            className="tactile-btn flex h-9 items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface-elevated)] px-2.5 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Sample</span>
          </button>
          <button
            type="button"
            onClick={onClearAll}
            title="Clear all"
            aria-label="Clear all inputs"
            className="tactile-btn flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface-elevated)] text-xs font-medium text-[var(--ink-muted)] hover:text-red-500 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Thumbnail A & B */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Thumbnails
          </span>
          <label className="flex items-center gap-1.5 text-xs font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={draft.abEnabled}
              onChange={(e) => onUpdate({ abEnabled: e.target.checked })}
              className="accent-[var(--accent)] rounded"
            />
            <span>A/B Compare</span>
          </label>
        </div>

        <div className={`grid gap-2.5 ${draft.abEnabled ? "grid-cols-2" : "grid-cols-1"}`}>
          <div className="space-y-1">
            <input
              ref={inputARef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/avif"
              onChange={(e) => handleFileChange("A", e)}
              className="sr-only"
              aria-label="Upload Thumbnail A"
            />
            <button
              type="button"
              onClick={() => inputARef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragTarget("A");
              }}
              onDragLeave={() => setDragTarget(null)}
              onDrop={(e) => handleDrop("A", e)}
              className={`tactile-btn relative flex aspect-video w-full flex-col items-center justify-center overflow-hidden rounded-lg border border-dashed text-center cursor-pointer ${
                dragTarget === "A"
                  ? "border-[var(--accent)] bg-[var(--accent)]/10"
                  : "border-[var(--border)] bg-[var(--surface-elevated)] hover:border-[var(--ink-muted)]"
              }`}
            >
              {draft.thumbnailA ? (
                <>
                  <img
                    src={draft.thumbnailA}
                    alt="Thumbnail A"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-1.5 top-1.5 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    A
                  </span>
                  <span className="absolute inset-0 flex items-center justify-center bg-black/55 opacity-0 hover:opacity-100 transition-opacity text-xs font-semibold text-white">
                    <Upload className="mr-1 h-3.5 w-3.5" /> Replace
                  </span>
                </>
              ) : (
                <div className="flex flex-col items-center gap-1 p-2">
                  <ImagePlus className="h-5 w-5 text-[var(--ink-muted)]" />
                  <span className="text-xs font-medium">
                    {isReadingFile ? "Decoding..." : "Upload A (16:9)"}
                  </span>
                </div>
              )}
            </button>
          </div>

          {draft.abEnabled ? (
            <div className="space-y-1">
              <input
                ref={inputBRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/avif"
                onChange={(e) => handleFileChange("B", e)}
                className="sr-only"
                aria-label="Upload Thumbnail B"
              />
              <button
                type="button"
                onClick={() => inputBRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragTarget("B");
                }}
                onDragLeave={() => setDragTarget(null)}
                onDrop={(e) => handleDrop("B", e)}
                className={`tactile-btn relative flex aspect-video w-full flex-col items-center justify-center overflow-hidden rounded-lg border border-dashed text-center cursor-pointer ${
                  dragTarget === "B"
                    ? "border-[var(--accent)] bg-[var(--accent)]/10"
                    : "border-[var(--border)] bg-[var(--surface-elevated)] hover:border-[var(--ink-muted)]"
                }`}
              >
                {draft.thumbnailB ? (
                  <>
                    <img
                      src={draft.thumbnailB}
                      alt="Thumbnail B"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-1.5 top-1.5 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      B
                    </span>
                    <span className="absolute inset-0 flex items-center justify-center bg-black/55 opacity-0 hover:opacity-100 transition-opacity text-xs font-semibold text-white">
                      <Upload className="mr-1 h-3.5 w-3.5" /> Replace
                    </span>
                  </>
                ) : (
                  <div className="flex flex-col items-center gap-1 p-2">
                    <ImagePlus className="h-5 w-5 text-[var(--ink-muted)]" />
                    <span className="text-xs font-medium">Upload B</span>
                  </div>
                )}
              </button>
            </div>
          ) : null}
        </div>

        <p className="flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)]">
          <Lock className="h-3 w-3 shrink-0 text-emerald-500" aria-hidden="true" />
          <span>Unpublished thumbnails never leave your device.</span>
        </p>
      </div>

      {/* Title + Loss-Aversion Truncation Meter */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="video-title-input" className="text-xs font-semibold">
            Video Title
          </label>
          <span className={`font-mono tabular-nums text-xs font-semibold ${meterTextColor}`}>
            {titleEval.length} chars · {titleEval.label}
          </span>
        </div>
        <textarea
          ref={titleTextareaRef}
          id="video-title-input"
          rows={3}
          maxLength={120}
          value={draft.title}
          onChange={(e) => onUpdate({ title: e.target.value })}
          placeholder="Write a sharp, curiosity-driven title..."
          className="w-full resize-none rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-sm leading-5 outline-none focus:border-[var(--accent)]"
        />
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--border)]">
          <div
            className={`h-full transition-all duration-150 ${meterBarColor}`}
            style={{ width: `${meterPercent}%` }}
          />
        </div>
        <p className="text-[11px] text-[var(--ink-muted)]">{titleEval.hint}</p>
      </div>

      {/* Channel & Duration */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="col-span-2 space-y-1">
          <label htmlFor="channel-name-input" className="text-xs font-semibold">
            Channel Name
          </label>
          <input
            id="channel-name-input"
            type="text"
            maxLength={80}
            value={draft.channelName}
            onChange={(e) => onUpdate({ channelName: e.target.value })}
            placeholder="Channel name"
            className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="duration-input" className="text-xs font-semibold">
            Duration
          </label>
          <input
            id="duration-input"
            type="text"
            maxLength={16}
            value={draft.duration}
            onChange={(e) => onUpdate({ duration: e.target.value })}
            placeholder="12:48"
            className="font-mono tabular-nums h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>
      </div>

      {/* Progressive Disclosure: Avatar & Feed Metadata */}
      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)]">
        <button
          type="button"
          onClick={() => setShowAdvancedMeta((prev) => !prev)}
          aria-expanded={showAdvancedMeta}
          className="flex min-h-[38px] w-full items-center justify-between gap-2 rounded-lg px-3.5 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
        >
          <span>Avatar &amp; Feed Metadata</span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
              showAdvancedMeta ? "rotate-180" : ""
            }`}
          />
        </button>

        {showAdvancedMeta ? (
          <div className="space-y-3 border-t border-[var(--border)] p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium">Channel Avatar</span>
              <div className="flex items-center gap-1.5">
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif"
                  onChange={(e) => handleFileChange("avatar", e)}
                  className="sr-only"
                  aria-label="Upload channel avatar"
                />
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  className="tactile-btn h-8 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-medium hover:bg-[var(--bg)] cursor-pointer"
                >
                  {draft.avatarUrl ? "Change" : "Upload"}
                </button>
                {draft.avatarUrl ? (
                  <button
                    type="button"
                    onClick={() => onUpdate({ avatarUrl: null })}
                    aria-label="Remove avatar"
                    className="tactile-btn flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-muted)] hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label htmlFor="views-text-input" className="text-[11px] font-medium text-[var(--ink-muted)]">
                  Views label
                </label>
                <input
                  id="views-text-input"
                  type="text"
                  maxLength={40}
                  value={draft.viewsText}
                  onChange={(e) => onUpdate({ viewsText: e.target.value })}
                  placeholder="e.g. 48K views"
                  className="h-8 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 text-xs outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="published-text-input" className="text-[11px] font-medium text-[var(--ink-muted)]">
                  Age label
                </label>
                <input
                  id="published-text-input"
                  type="text"
                  maxLength={40}
                  value={draft.publishedText}
                  onChange={(e) => onUpdate({ publishedText: e.target.value })}
                  placeholder="e.g. 3 hours ago"
                  className="h-8 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 text-xs outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Diagnostics */}
      <div className="space-y-3 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] p-3.5">
        <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          Visual Diagnostics
        </span>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-medium">
              <Eye className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
              <span>Blur / Squint Test</span>
              <InfoTooltip
                label="Blur / Squint Test"
                content="Simulates fast mobile scrolling. If your subject disappears at 4px blur, viewers scroll past."
              />
            </span>
            <span className="tabular-nums font-mono text-[var(--ink-muted)]">
              {Number.isInteger(clampedBlurPx)
                ? `${clampedBlurPx}px`
                : `${clampedBlurPx.toFixed(1)}px`}
            </span>
          </div>
          <div
            role="slider"
            tabIndex={0}
            aria-label="Blur squint test slider"
            aria-valuemin={0}
            aria-valuemax={8}
            aria-valuenow={clampedBlurPx}
            aria-valuetext={`${clampedBlurPx.toFixed(1)} pixels blur`}
            onPointerDown={handleBlurPointerDown}
            onPointerMove={handleBlurPointerMove}
            onPointerUp={handleBlurPointerUp}
            onPointerCancel={handleBlurPointerUp}
            onKeyDown={handleBlurKeyDown}
            className="relative flex h-8 w-full items-center cursor-pointer touch-none select-none rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <div
              ref={blurTrackRef}
              className="relative h-2 w-full rounded-full bg-[var(--border)]"
            >
              <div
                className="pointer-events-none absolute inset-y-0 left-0 rounded-full bg-[var(--accent)]"
                style={{ width: `${blurPercent}%` }}
              />
              <div
                className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent)] ring-2 ring-white shadow-sm"
                style={{ left: `${blurPercent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="font-medium">Grayscale Value Check</span>
          <button
            type="button"
            role="switch"
            aria-checked={draft.grayscale}
            onClick={() => onUpdate({ grayscale: !draft.grayscale })}
            className={`tactile-btn h-6 w-11 rounded-full p-0.5 transition-colors cursor-pointer ${
              draft.grayscale ? "bg-[var(--accent)]" : "bg-[var(--border)]"
            }`}
          >
            <span
              className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                draft.grayscale ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-medium">
              <ShieldAlert className="h-3.5 w-3.5 text-amber-500" />
              Timestamp Safe-Zone
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={draft.showSafeZone}
              onClick={() => onUpdate({ showSafeZone: !draft.showSafeZone })}
              className={`tactile-btn h-6 w-11 rounded-full p-0.5 transition-colors cursor-pointer ${
                draft.showSafeZone ? "bg-amber-500" : "bg-[var(--border)]"
              }`}
            >
              <span
                className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  draft.showSafeZone ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
          {draft.showSafeZone ? (
            <p className="text-[11px] text-amber-600 dark:text-amber-400">
              Text or faces inside the amber box will be hidden by the duration badge.
            </p>
          ) : null}
        </div>
      </div>

      {/* Client-Side Stop-Scroll Score */}
      {stopScroll ? (
        <div
          id="stop-scroll-panel"
          aria-label="Stop-Scroll Score readout"
          className="space-y-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] p-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              <Gauge className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>
                Stop-Scroll Score{scoredVariant ? ` (${scoredVariant})` : ""}
              </span>
              <InfoTooltip
                label="Stop-Scroll Score"
                content="Scores contrast, dark-feed pop, safe-zone clutter & title length locally in your browser."
              />
            </span>
            <span
              className={`font-mono tabular-nums rounded-md border px-2 py-0.5 text-xs font-bold ${
                stopScroll.tier === "strong"
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                  : stopScroll.tier === "solid"
                    ? "border-amber-500/40 bg-amber-500/15 text-amber-600 dark:text-amber-400"
                    : "border-rose-500/40 bg-rose-500/15 text-rose-600 dark:text-rose-400"
              }`}
            >
              {stopScroll.score}/100
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1.5 text-[10px]">
            <div className="rounded bg-[var(--surface)] px-1.5 py-1">
              <div className="text-[var(--ink-muted)]">Contrast</div>
              <div className="font-mono tabular-nums font-semibold">
                {stopScroll.subScores.luminanceContrast}/30
              </div>
            </div>
            <div className="rounded bg-[var(--surface)] px-1.5 py-1">
              <div className="text-[var(--ink-muted)]">Edge Pop</div>
              <div className="font-mono tabular-nums font-semibold">
                {stopScroll.subScores.darkFeedPop}/25
              </div>
            </div>
            <div className="rounded bg-[var(--surface)] px-1.5 py-1">
              <div className="text-[var(--ink-muted)]">Safe Zone</div>
              <div className="font-mono tabular-nums font-semibold">
                {stopScroll.subScores.safeZoneClarity}/25
              </div>
            </div>
            <div className="rounded bg-[var(--surface)] px-1.5 py-1">
              <div className="text-[var(--ink-muted)]">Title</div>
              <div className="font-mono tabular-nums font-semibold">
                {stopScroll.subScores.titleSafety}/20
              </div>
            </div>
          </div>

          <ul className="space-y-1 text-[11px] leading-snug text-[var(--ink-muted)]">
            {stopScroll.fixes.map((fix) => (
              <li key={fix} className="flex items-start gap-1.5">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                <span>{fix}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Primary CTA */}
      <div className="space-y-1.5 pt-1">
        <button
          type="button"
          onClick={onExportPng}
          disabled={!draft.thumbnailA || isExporting}
          aria-disabled={!draft.thumbnailA || isExporting}
          className="tactile-btn flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--ink)] px-4 text-sm font-semibold text-[var(--bg)] hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <Download className="h-4 w-4" />
          <span>
            {isExporting
              ? "Rendering PNG..."
              : exportStatus ?? "Export Feed PNG"}
          </span>
        </button>
        <p className="text-center text-[11px] text-[var(--ink-muted)]">
          {isPro
            ? "Pro active: clean watermark-free PNG"
            : "Free plan: includes subtle TubeOutlier watermark"}
        </p>
      </div>
    </aside>
  );
}
