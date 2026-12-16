"use client";

import { useEffect, useState } from "react";
import { AlertCircle, X } from "lucide-react";
import { useAppContext } from "@/components/AppShell";
import { QuickStartStrip } from "@/components/QuickStartStrip";
import { exportFeedPreviewPng } from "@/lib/canvas-export";
import {
  createDefaultDraft,
  createEmptyDraft,
  readFileAsDataUrl,
  validateImageFile,
} from "@/lib/feed-tester";
import {
  analyzeThumbnailStopScroll,
  type StopScrollAnalysis,
} from "@/lib/stop-scroll";
import {
  clearCompetitorVideo,
  clearFeedDraft,
  loadCompetitorVideo,
  loadFeedDraft,
  saveFeedDraft,
} from "@/lib/storage";
import type {
  AbCompareMode,
  ActiveVariant,
  FeedSurface,
  NeighborVideo,
  ThemeMode,
  ThumbnailDraft,
} from "@/lib/types";
import { FeedPreviewStage } from "./FeedPreviewStage";
import { TesterControls } from "./TesterControls";

export function FeedTesterWorkspace() {
  const { proState } = useAppContext();

  const [draft, setDraft] = useState<ThumbnailDraft>(() => createDefaultDraft());
  const [hydrated, setHydrated] = useState(false);

  const [surface, setSurface] = useState<FeedSurface>("mobile");
  const [feedTheme, setFeedTheme] = useState<ThemeMode>("dark");
  const [abMode, setAbMode] = useState<AbCompareMode>("side-by-side");
  const [activeVariant, setActiveVariant] = useState<ActiveVariant>("A");
  const [competitorVideo, setCompetitorVideo] = useState<NeighborVideo | null>(
    null
  );

  const [isReadingFile, setIsReadingFile] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stopScroll, setStopScroll] = useState<StopScrollAnalysis | null>(null);

  const scoredVariant: ActiveVariant =
    draft.abEnabled && draft.thumbnailB && activeVariant === "B" ? "B" : "A";
  const scoredThumb =
    scoredVariant === "B" ? draft.thumbnailB : draft.thumbnailA;

  useEffect(() => {
    if (!scoredThumb) {
      setStopScroll(null);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(() => {
      void analyzeThumbnailStopScroll(scoredThumb, draft.title).then((result) => {
        if (!cancelled) {
          setStopScroll(result);
        }
      });
    }, 150);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [scoredThumb, draft.title]);

  useEffect(() => {
    const saved = loadFeedDraft();
    if (saved) {
      setDraft(saved);
    }
    const injected = loadCompetitorVideo();
    if (injected) {
      setCompetitorVideo(injected);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setTimeout(() => {
      saveFeedDraft(draft);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [draft, hydrated]);

  const handleUpdate = (patch: Partial<ThumbnailDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const handleUploadFile = async (
    target: "A" | "B" | "avatar",
    file: File
  ) => {
    const check = validateImageFile(file);
    if (!check.ok) {
      setError(check.error);
      return;
    }

    setError(null);
    setIsReadingFile(true);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      if (target === "A") {
        handleUpdate({ thumbnailA: dataUrl });
      } else if (target === "B") {
        handleUpdate({ thumbnailB: dataUrl, abEnabled: true });
      } else {
        handleUpdate({ avatarUrl: dataUrl });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load that image.");
    } finally {
      setIsReadingFile(false);
    }
  };

  const handleResetSample = () => {
    setError(null);
    setDraft(createDefaultDraft());
  };

  const handleClearAll = () => {
    setError(null);
    clearFeedDraft();
    clearCompetitorVideo();
    setCompetitorVideo(null);
    setDraft(createEmptyDraft());
  };

  const handleClearCompetitor = () => {
    clearCompetitorVideo();
    setCompetitorVideo(null);
  };

  const handleExportPng = async () => {
    if (!draft.thumbnailA) return;
    setError(null);
    setExportStatus(null);
    setIsExporting(true);
    try {
      await exportFeedPreviewPng({
        title: draft.title,
        channelName: draft.channelName,
        duration: draft.duration,
        viewsText: draft.viewsText,
        publishedText: draft.publishedText,
        thumbnailA: draft.thumbnailA,
        thumbnailB:
          draft.abEnabled && draft.thumbnailB ? draft.thumbnailB : null,
        competitor: competitorVideo,
        avatarUrl: draft.avatarUrl,
        blurPx: draft.blurPx,
        grayscale: draft.grayscale,
        feedTheme,
        isPro: proState.isPro,
      });
      setExportStatus("PNG Downloaded ✓");
      window.setTimeout(() => setExportStatus(null), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "PNG export failed.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleJumpToStopScroll = () => {
    const target = document.getElementById("stop-scroll-panel");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col">
      <div className="px-3 pt-3 sm:px-6 sm:pt-4">
        <QuickStartStrip
          storageKey="tester"
          text="How it works: 1) Upload your thumbnail & title → 2) Check your Stop-Scroll Score & 4px Squint Test → 3) Export PNG or test against a 10x Outlier."
        />
      </div>

      {error ? (
        <div
          role="alert"
          className="mx-4 mt-3 flex items-center justify-between gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-red-600 dark:text-red-400"
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </span>
          <button
            type="button"
            onClick={() => setError(null)}
            aria-label="Dismiss error"
            className="rounded p-1 hover:bg-red-500/15 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}

      <div className="flex flex-1 flex-col lg:flex-row">
        <TesterControls
          draft={draft}
          isPro={proState.isPro}
          isExporting={isExporting}
          exportStatus={exportStatus}
          isReadingFile={isReadingFile}
          stopScroll={stopScroll}
          scoredVariant={draft.abEnabled && draft.thumbnailB ? scoredVariant : null}
          onUpdate={handleUpdate}
          onUploadFile={handleUploadFile}
          onResetSample={handleResetSample}
          onClearAll={handleClearAll}
          onExportPng={handleExportPng}
        />

        <FeedPreviewStage
          draft={draft}
          surface={surface}
          feedTheme={feedTheme}
          abMode={abMode}
          activeVariant={activeVariant}
          onChangeSurface={setSurface}
          onChangeFeedTheme={setFeedTheme}
          onChangeAbMode={setAbMode}
          onChangeActiveVariant={setActiveVariant}
          onLoadSample={handleResetSample}
          competitorVideo={competitorVideo}
          onClearCompetitor={handleClearCompetitor}
          stopScroll={stopScroll}
          onJumpToStopScroll={handleJumpToStopScroll}
        />
      </div>
    </div>
  );
}
