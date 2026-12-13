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

  if (length <= 55) {
    return {
      length,
      status: "safe",
      label: "Safe",
      hint: "Fits cleanly on Mobile, Desktop & Sidebar",
    };
  }

  if (length <= 70) {
    return {
      length,
      status: "warning",
      label: "Tight",
      hint: "May truncate on 390px Mobile & Sidebar",
    };
  }

  return {
    length,
    status: "danger",
    label: "Truncated",
    hint: "Will clip with ellipsis in most YouTube feeds",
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

function makeSvgThumbnail(
  bgStart: string,
  bgEnd: string,
  accent: string,
  headline: string,
  subline: string
): string {
  const safeHeadline = escapeXml(headline);
  const safeSubline = escapeXml(subline);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgStart}" />
        <stop offset="100%" stop-color="${bgEnd}" />
      </linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#g)" />
    <rect x="64" y="64" width="1152" height="592" rx="28" fill="none" stroke="${accent}" stroke-opacity="0.35" stroke-width="3" />
    <rect x="110" y="128" width="220" height="48" rx="10" fill="${accent}" />
    <text x="220" y="160" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="24" font-weight="800" fill="#111111">CASE STUDY</text>
    <text x="110" y="320" font-family="system-ui, -apple-system, sans-serif" font-size="88" font-weight="900" fill="#FFFFFF" letter-spacing="-2">${safeHeadline}</text>
    <text x="110" y="420" font-family="system-ui, -apple-system, sans-serif" font-size="44" font-weight="600" fill="#D4D4D8">${safeSubline}</text>
    <circle cx="1050" cy="360" r="118" fill="${accent}" fill-opacity="0.18" stroke="${accent}" stroke-width="6" />
    <text x="1050" y="382" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="72" font-weight="900" fill="${accent}">8.4%</text>
    <text x="1050" y="424" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="700" fill="#E4E4E7">AVG CTR</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function createDefaultDraft(): ThumbnailDraft {
  return {
    title: "I Tested 100 Viral Thumbnails — Only 3 Rules Matter",
    channelName: "Creator Lab",
    duration: "14:22",
    viewsText: "142K views",
    publishedText: "2 days ago",
    thumbnailA: makeSvgThumbnail(
      "#18181B",
      "#09090B",
      "#F59E0B",
      "3 RULES",
      "Why 97% of thumbnails get skipped"
    ),
    thumbnailB: makeSvgThumbnail(
      "#1E293B",
      "#0F172A",
      "#22C55E",
      "STOP THIS",
      "The 1.8-second mobile scroll test"
    ),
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
    channelName: "Your Channel",
    duration: "10:00",
    viewsText: "48K views",
    publishedText: "3 hours ago",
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
    thumbnailUrl: makeSvgThumbnail(
      "#27272A",
      "#141416",
      "#38BDF8",
      "2X CTR",
      "Typography & contrast breakdown"
    ),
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
    thumbnailUrl: makeSvgThumbnail(
      "#1F1A17",
      "#0E0C0B",
      "#FB7185",
      "20 SEC",
      "Retention curve anatomy"
    ),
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
    thumbnailUrl: makeSvgThumbnail(
      "#17251E",
      "#0B130F",
      "#34D399",
      "400 -> 400K",
      "Browse vs Suggested traffic"
    ),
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
    thumbnailUrl: makeSvgThumbnail(
      "#262018",
      "#120F0B",
      "#FBBF24",
      "KEY LIGHT",
      "Under $150 studio guide"
    ),
    avatarInitials: "LK",
    avatarColor: "#D97706",
  },
];
