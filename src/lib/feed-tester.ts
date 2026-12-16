import type { NeighborVideo, ThumbnailDraft, TitleEvaluation } from "./types";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/avif",
]);

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

export function evaluateTitleTruncation(title: string): TitleEvaluation {
  const length = [...title.trim()].length;

  if (length === 0) {
    return {
      length: 0,
      status: "empty",
      label: "Enter a title",
      hint: "Add a crisp title (<= 42 chars stays untruncated everywhere)",
    };
  }

  if (length <= 42) {
    return {
      length,
      status: "safe",
      label: "Safe",
      hint: "Safe — Fits cleanly on Mobile, Desktop & Sidebar",
    };
  }

  if (length <= 60) {
    return {
      length,
      status: "warning",
      label: "Tight",
      hint: "Tight — Fits Mobile, may clip on Desktop/Sidebar",
    };
  }

  return {
    length,
    status: "danger",
    label: "Truncated",
    hint: "Truncated — Will clip with ellipsis in most feeds",
  };
}

export function validateImageFile(
  file: File
): { ok: true } | { ok: false; error: string } {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return {
      ok: false,
      error: "Unsupported file format. Please upload a PNG, JPG, WebP, or AVIF image.",
    };
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return {
      ok: false,
      error: "Image is too large (max 10 MB). Compress or resize it before uploading.",
    };
  }

  return { ok: true };
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Failed to read image file."));
      }
    };
    reader.onerror = () => {
      reject(new Error("Could not read the selected image file."));
    };
    reader.readAsDataURL(file);
  });
}

export function getChannelInitials(channelName: string): string {
  const trimmed = channelName.trim();
  if (!trimmed) return "YT";
  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[0]!.slice(0, 2).toUpperCase();
  }
  return `${parts[0]!.charAt(0)}${parts[1]!.charAt(0)}`.toUpperCase();
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function makeSvgThumbnail(options: {
  bgStart: string;
  bgEnd: string;
  accent: string;
  pillText: string;
  headline: string;
  subline: string;
  badgeValue: string;
  badgeLabel: string;
}): string {
  const safePill = escapeXml(options.pillText);
  const safeHeadline = escapeXml(options.headline);
  const safeSubline = escapeXml(options.subline);
  const safeBadgeValue = escapeXml(options.badgeValue);
  const safeBadgeLabel = escapeXml(options.badgeLabel);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${options.bgStart}" />
        <stop offset="100%" stop-color="${options.bgEnd}" />
      </linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#g)" />
    <rect x="64" y="64" width="1152" height="592" rx="28" fill="none" stroke="${options.accent}" stroke-opacity="0.35" stroke-width="3" />
    <rect x="110" y="128" width="236" height="48" rx="10" fill="${options.accent}" />
    <text x="228" y="160" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="800" fill="#111111">${safePill}</text>
    <text x="110" y="320" font-family="system-ui, -apple-system, sans-serif" font-size="88" font-weight="900" fill="#FFFFFF" letter-spacing="-2">${safeHeadline}</text>
    <text x="110" y="420" font-family="system-ui, -apple-system, sans-serif" font-size="44" font-weight="600" fill="#D4D4D8">${safeSubline}</text>
    <circle cx="1050" cy="360" r="118" fill="${options.accent}" fill-opacity="0.18" stroke="${options.accent}" stroke-width="6" />
    <text x="1050" y="376" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="64" font-weight="900" fill="${options.accent}">${safeBadgeValue}</text>
    <text x="1050" y="422" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="700" fill="#E4E4E7">${safeBadgeLabel}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function createDefaultDraft(): ThumbnailDraft {
  return {
    title: "I Tested 100 Thumbnails — 3 Rules Matter",
    channelName: "Creator Lab",
    duration: "14:22",
    viewsText: "142K views",
    publishedText: "2 days ago",
    thumbnailA: makeSvgThumbnail({
      bgStart: "#18181B",
      bgEnd: "#09090B",
      accent: "#F59E0B",
      pillText: "VARIANT A",
      headline: "3 RULES",
      subline: "Why 97% of thumbnails get skipped",
      badgeValue: "9.6%",
      badgeLabel: "AVG CTR",
    }),
    thumbnailB: makeSvgThumbnail({
      bgStart: "#1E293B",
      bgEnd: "#0F172A",
      accent: "#22C55E",
      pillText: "VARIANT B",
      headline: "STOP THIS",
      subline: "The 1.8-second mobile scroll test",
      badgeValue: "4.2%",
      badgeLabel: "AVG CTR",
    }),
    avatarUrl: null,
    blurPx: 0,
    grayscale: false,
    showSafeZone: false,
    abEnabled: true,
  };
}

export function createEmptyDraft(): ThumbnailDraft {
  return {
    title: "",
    channelName: "",
    duration: "",
    viewsText: "",
    publishedText: "",
    thumbnailA: null,
    thumbnailB: null,
    avatarUrl: null,
    blurPx: 0,
    grayscale: false,
    showSafeZone: false,
    abEnabled: false,
  };
}

export const DEFAULT_NEIGHBOR_VIDEOS: NeighborVideo[] = [
  {
    id: "neighbor-1",
    title: "How One Font Change Doubled Our Packaging Click-Through Rate",
    channelName: "Studio Craft",
    duration: "11:08",
    viewsText: "410K views",
    publishedText: "5 days ago",
    thumbnailUrl: makeSvgThumbnail({
      bgStart: "#27272A",
      bgEnd: "#141416",
      accent: "#38BDF8",
      pillText: "TYPOGRAPHY",
      headline: "2X CTR",
      subline: "Hierarchy & mobile legibility audit",
      badgeValue: "+210%",
      badgeLabel: "IMPRESSIONS",
    }),
    avatarInitials: "SC",
    avatarColor: "#0284C7",
  },
  {
    id: "neighbor-2",
    title: "The 20-Second Hook Structure Top Documentary Channels Use",
    channelName: "Frame Narrative",
    duration: "18:45",
    viewsText: "890K views",
    publishedText: "2 weeks ago",
    thumbnailUrl: makeSvgThumbnail({
      bgStart: "#1F1A17",
      bgEnd: "#0E0C0B",
      accent: "#FB7185",
      pillText: "HOOK STUDY",
      headline: "20 SEC",
      subline: "Opening retention curve anatomy",
      badgeValue: "74%",
      badgeLabel: "0:30 RETAIN",
    }),
    avatarInitials: "FN",
    avatarColor: "#E11D48",
  },
  {
    id: "neighbor-3",
    title: "Why Your Videos Die at 400 Views (And How Packaging Fixes It)",
    channelName: "Signal Metrics",
    duration: "09:34",
    viewsText: "215K views",
    publishedText: "1 month ago",
    thumbnailUrl: makeSvgThumbnail({
      bgStart: "#17251E",
      bgEnd: "#0B130F",
      accent: "#34D399",
      pillText: "BREAKOUT",
      headline: "400 -> 400K",
      subline: "Browse vs Suggested traffic split",
      badgeValue: "6.8x",
      badgeLabel: "OUTLIER",
    }),
    avatarInitials: "SM",
    avatarColor: "#059669",
  },
  {
    id: "neighbor-4",
    title: "Desk Setup 2026: Minimal Lighting for Crisp Talking-Head Video",
    channelName: "Lens & Key",
    duration: "12:19",
    viewsText: "164K views",
    publishedText: "6 days ago",
    thumbnailUrl: makeSvgThumbnail({
      bgStart: "#262018",
      bgEnd: "#120F0B",
      accent: "#FBBF24",
      pillText: "GEAR GUIDE",
      headline: "KEY LIGHT",
      subline: "Under $150 studio lighting setup",
      badgeValue: "9.1%",
      badgeLabel: "BROWSE CTR",
    }),
    avatarInitials: "LK",
    avatarColor: "#D97706",
  },
  {
    id: "neighbor-5",
    title: "Audio First: Why Mic Distance Beats Expensive Plugins",
    channelName: "Waveform Lab",
    duration: "08:52",
    viewsText: "312K views",
    publishedText: "9 days ago",
    thumbnailUrl: makeSvgThumbnail({
      bgStart: "#181E29",
      bgEnd: "#0C1017",
      accent: "#A78BFA",
      pillText: "AUDIO LAB",
      headline: "CLEAN MIC",
      subline: "Zero-budget room acoustics guide",
      badgeValue: "+48%",
      badgeLabel: "AVG VIEW %",
    }),
    avatarInitials: "WL",
    avatarColor: "#7C3AED",
  },
];
