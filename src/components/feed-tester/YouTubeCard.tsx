"use client";

import { MoreVertical } from "lucide-react";
import { getChannelInitials } from "@/lib/feed-tester";
import type { FeedSurface, ThemeMode } from "@/lib/types";

interface YouTubeCardProps {
  surface: FeedSurface;
  feedTheme: ThemeMode;
  thumbnailUrl: string;
  title: string;
  channelName: string;
  duration: string;
  viewsText: string;
  publishedText: string;
  avatarUrl?: string | null;
  avatarInitials?: string;
  avatarColor?: string;
  blurPx?: number;
  grayscale?: boolean;
  showSafeZone?: boolean;
  variantBadge?: string;
  isUserCard?: boolean;
  isCompetitor?: boolean;
}

export function YouTubeCard({
  surface,
  feedTheme,
  thumbnailUrl,
  title,
  channelName,
  duration,
  viewsText,
  publishedText,
  avatarUrl,
  avatarInitials,
  avatarColor = "#E11D48",
  blurPx = 0,
  grayscale = false,
  showSafeZone = false,
  variantBadge,
  isUserCard = false,
  isCompetitor = false,
}: YouTubeCardProps) {
  const isDark = feedTheme === "dark";
  const titleColor = isDark ? "text-[#F1F1F1]" : "text-[#0F0F0F]";
  const metaColor = isDark ? "text-[#AAAAAA]" : "text-[#606060]";
  const initials = avatarInitials ?? getChannelInitials(channelName);
  const displayTitle = title.trim() || "Untitled Video";
  const displayChannel = channelName.trim();
  const displayDuration = duration.trim();
  const displayViews = viewsText.trim();
  const displayPublished = publishedText.trim();
  const viewsAgeParts = [displayViews, displayPublished].filter(Boolean);
  const mobileMetaParts = [displayChannel, displayViews, displayPublished].filter(Boolean);

  const imageFilter = [
    blurPx > 0 ? `blur(${blurPx}px)` : "",
    grayscale ? "grayscale(100%)" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const safeZoneOverlay = showSafeZone ? (
    <div
      aria-label="Timestamp safe-zone overlay"
      className={`pointer-events-none absolute bottom-1 right-1 z-10 flex items-start justify-start rounded border-2 border-dashed border-amber-400 bg-amber-500/20 ${
        surface === "sidebar" ? "p-0.5" : "p-1"
      }`}
      style={{
        width: surface === "sidebar" ? 56 : 88,
        height: surface === "sidebar" ? 26 : 40,
      }}
    >
      <span
        className={`rounded bg-amber-500 font-bold uppercase leading-none tracking-wider text-black ${
          surface === "sidebar"
            ? "px-1 py-[1px] text-[7px]"
            : "px-1 py-0.5 text-[8px]"
        }`}
      >
        {surface === "sidebar" ? "Safe" : "Safe Zone"}
      </span>
    </div>
  ) : null;

  if (surface === "sidebar") {
    return (
      <article
        className={`font-youtube flex gap-2.5 rounded-[8px] p-1.5 transition-colors ${
          isUserCard
            ? isDark
              ? "ring-1 ring-[var(--accent)]/60 bg-white/[0.03]"
              : "ring-1 ring-[var(--accent)]/60 bg-black/[0.02]"
            : ""
        }`}
      >
        <div className="relative h-[94px] w-[168px] shrink-0 overflow-hidden rounded-[8px] bg-zinc-900">
          <img
            src={thumbnailUrl}
            alt={displayTitle}
            className="h-full w-full object-cover"
            style={imageFilter ? { filter: imageFilter } : undefined}
          />
          {variantBadge ? (
            <span className="font-mono tabular-nums absolute left-1.5 top-1.5 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-bold text-white">
              {variantBadge}
            </span>
          ) : null}
          {displayDuration ? (
            <span className="font-mono tabular-nums absolute bottom-1 right-1 rounded-[4px] bg-black/80 px-1 py-0.5 text-[11px] font-semibold leading-none text-white">
              {displayDuration}
            </span>
          ) : null}
          {safeZoneOverlay}
        </div>

        <div className="min-w-0 flex-1 py-0.5">
          <h3
            className={`line-clamp-2 break-words text-[13px] font-medium leading-[1.3] ${titleColor}`}
          >
            {displayTitle}
          </h3>
          {displayChannel ? (
            <p className={`mt-1 truncate text-[12px] ${metaColor}`}>
              {displayChannel}
            </p>
          ) : null}
          {viewsAgeParts.length > 0 ? (
            <p className={`truncate text-[12px] ${metaColor}`}>
              {displayViews ? (
                <span className="font-mono tabular-nums">{displayViews}</span>
              ) : null}
              {displayViews && displayPublished ? " · " : null}
              {displayPublished}
            </p>
          ) : null}
        </div>

        <MoreVertical
          className={`mt-0.5 h-4 w-4 shrink-0 ${metaColor}`}
          aria-hidden="true"
        />
      </article>
    );
  }

  // Exact pixel fidelity: 12px desktop radius, 0px mobile radius
  const thumbRadiusClass =
    surface === "mobile" ? "rounded-none" : "rounded-[12px]";

  const ringClass =
    surface === "mobile"
      ? isUserCard
        ? isDark
          ? "pb-3 border-b-2 border-[var(--accent)]/60 bg-white/[0.02]"
          : "pb-3 border-b-2 border-[var(--accent)]/60 bg-black/[0.015]"
        : isCompetitor
          ? "pb-3 border-b-2 border-emerald-500/60 bg-emerald-500/[0.03]"
          : ""
      : isUserCard
        ? isDark
          ? "rounded-[14px] ring-1 ring-[var(--accent)]/60 p-2 bg-white/[0.03]"
          : "rounded-[14px] ring-1 ring-[var(--accent)]/60 p-2 bg-black/[0.02]"
        : isCompetitor
          ? "rounded-[14px] ring-1 ring-emerald-500/50 p-2 bg-emerald-500/[0.03]"
          : "";

  return (
    <article className={`font-youtube flex flex-col ${ringClass}`}>
      <div
        className={`relative aspect-video w-full overflow-hidden bg-zinc-900 ${thumbRadiusClass}`}
      >
        <img
          src={thumbnailUrl}
          alt={displayTitle}
          className="h-full w-full object-cover"
          style={imageFilter ? { filter: imageFilter } : undefined}
        />
        {variantBadge ? (
          <span className="font-mono tabular-nums absolute left-2 top-2 rounded-md bg-black/85 px-2 py-0.5 text-xs font-bold text-white">
            {variantBadge}
          </span>
        ) : null}
        {displayDuration ? (
          <span className="font-mono tabular-nums absolute bottom-2 right-2 rounded-[4px] bg-black/80 px-1.5 py-0.5 text-xs font-semibold leading-none text-white">
            {displayDuration}
          </span>
        ) : null}
        {safeZoneOverlay}
      </div>

      <div
        className={`mt-3 flex items-start gap-3 ${
          surface === "mobile" ? "px-3" : ""
        }`}
      >
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-bold text-white"
          style={{ backgroundColor: avatarUrl ? undefined : avatarColor }}
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={displayChannel || "Channel avatar"}
              className="h-full w-full object-cover"
            />
          ) : (
            <span>{initials}</span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h3
            className={`line-clamp-2 break-words text-[14px] sm:text-[15px] font-medium leading-[1.35] ${titleColor}`}
          >
            {displayTitle}
          </h3>
          {surface === "mobile" ? (
            mobileMetaParts.length > 0 ? (
              <p className={`mt-1 truncate text-[12px] ${metaColor}`}>
                {mobileMetaParts.map((part, idx) => (
                  <span key={`${part}-${idx}`}>
                    {idx > 0 ? " · " : null}
                    <span className={part === displayViews ? "font-mono tabular-nums" : undefined}>
                      {part}
                    </span>
                  </span>
                ))}
              </p>
            ) : null
          ) : displayChannel || viewsAgeParts.length > 0 ? (
            <div className={`mt-1 text-[13px] leading-[1.35] ${metaColor}`}>
              {displayChannel ? <p className="truncate">{displayChannel}</p> : null}
              {viewsAgeParts.length > 0 ? (
                <p className="truncate">
                  {displayViews ? (
                    <span className="font-mono tabular-nums">{displayViews}</span>
                  ) : null}
                  {displayViews && displayPublished ? " · " : null}
                  {displayPublished}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>

        <MoreVertical
          className={`mt-0.5 h-4 w-4 shrink-0 ${metaColor}`}
          aria-hidden="true"
        />
      </div>
    </article>
  );
}
