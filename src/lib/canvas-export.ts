import { getChannelInitials } from "./feed-tester";
import type { NeighborVideo, ThemeMode } from "./types";

export interface ExportCardInput {
  title: string;
  channelName: string;
  duration: string;
  viewsText: string;
  publishedText: string;
  thumbnailA: string;
  thumbnailB?: string | null;
  competitor?: NeighborVideo | null;
  avatarUrl?: string | null;
  blurPx: number;
  grayscale: boolean;
  feedTheme: ThemeMode;
  isPro: boolean;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load thumbnail for PNG export."));
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapTwoLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return ["Untitled Video"];

  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        current = word;
      } else {
        lines.push(word);
        current = "";
      }
      if (lines.length === 2) break;
    }
  }

  if (current && lines.length < 2) {
    lines.push(current);
  }

  if (lines.length === 2 && words.join(" ").length > lines.join(" ").length) {
    let second = lines[1] ?? "";
    while (second.length > 3 && ctx.measureText(`${second}…`).width > maxWidth) {
      second = second.slice(0, -1);
    }
    lines[1] = `${second}…`;
  }

  return lines.slice(0, 2);
}

async function drawYouTubeCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  cardWidth: number,
  thumbSrc: string,
  input: ExportCardInput,
  variantBadge?: string
): Promise<void> {
  const thumbHeight = Math.round((cardWidth * 9) / 16);
  const isDark = input.feedTheme === "dark";
  const titleColor = isDark ? "#F1F1F1" : "#0F0F0F";
  const metaColor = isDark ? "#AAAAAA" : "#606060";

  const img = await loadImage(thumbSrc);

  ctx.save();
  drawRoundedRect(ctx, x, y, cardWidth, thumbHeight, 14);
  ctx.clip();

  const filters: string[] = [];
  if (input.blurPx > 0) filters.push(`blur(${input.blurPx}px)`);
  if (input.grayscale) filters.push("grayscale(100%)");
  if (filters.length > 0) {
    ctx.filter = filters.join(" ");
  }

  ctx.drawImage(img, x, y, cardWidth, thumbHeight);
  ctx.filter = "none";
  ctx.restore();

  if (variantBadge) {
    ctx.save();
    drawRoundedRect(ctx, x + 12, y + 12, 34, 24, 6);
    ctx.fillStyle = "rgba(15, 15, 15, 0.85)";
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 13px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(variantBadge, x + 29, y + 24);
    ctx.restore();
  }

  // Duration badge (only draw when set)
  const durationLabel = input.duration.trim();
  if (durationLabel) {
    ctx.save();
    ctx.font = "600 13px system-ui, -apple-system, sans-serif";
    const badgeW = Math.max(44, Math.ceil(ctx.measureText(durationLabel).width) + 14);
    const badgeH = 22;
    const badgeX = x + cardWidth - badgeW - 10;
    const badgeY = y + thumbHeight - badgeH - 10;
    drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 5);
    ctx.fillStyle = "rgba(0, 0, 0, 0.82)";
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(durationLabel, badgeX + badgeW / 2, badgeY + badgeH / 2 + 0.5);
    ctx.restore();
  }

  // Avatar
  const metaTop = y + thumbHeight + 14;
  const avatarSize = 36;
  const avatarX = x;
  const avatarY = metaTop;

  ctx.save();
  ctx.beginPath();
  ctx.arc(avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  if (input.avatarUrl) {
    try {
      const avatarImg = await loadImage(input.avatarUrl);
      ctx.drawImage(avatarImg, avatarX, avatarY, avatarSize, avatarSize);
    } catch {
      ctx.fillStyle = "#E11D48";
      ctx.fillRect(avatarX, avatarY, avatarSize, avatarSize);
    }
  } else {
    ctx.fillStyle = "#E11D48";
    ctx.fillRect(avatarX, avatarY, avatarSize, avatarSize);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 14px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      getChannelInitials(input.channelName),
      avatarX + avatarSize / 2,
      avatarY + avatarSize / 2 + 0.5
    );
  }
  ctx.restore();

  // Title + Channel metadata
  const textX = x + avatarSize + 12;
  const textMaxW = cardWidth - avatarSize - 12;
  ctx.font = "600 16px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = titleColor;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  const lines = wrapTwoLines(ctx, input.title, textMaxW);
  lines.forEach((line, index) => {
    ctx.fillText(line, textX, metaTop + index * 22);
  });

  const metaLineY = metaTop + lines.length * 22 + 6;
  ctx.font = "400 13px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = metaColor;
  const channelLabel = input.channelName.trim();
  const viewsAgeLabel = [input.viewsText.trim(), input.publishedText.trim()]
    .filter(Boolean)
    .join(" · ");
  if (channelLabel) {
    ctx.fillText(channelLabel, textX, metaLineY);
  }
  if (viewsAgeLabel) {
    ctx.fillText(viewsAgeLabel, textX, channelLabel ? metaLineY + 18 : metaLineY);
  }
}

export async function exportFeedPreviewPng(input: ExportCardInput): Promise<void> {
  const hasB = Boolean(input.thumbnailB);
  const hasCompetitor = !hasB && Boolean(input.competitor?.thumbnailUrl);
  const padding = 32;
  const cardWidth = 460;
  const gap = 28;
  const cardBlockHeight = Math.round((cardWidth * 9) / 16) + 108;

  const canvasWidth =
    hasB || hasCompetitor
      ? padding * 2 + cardWidth * 2 + gap
      : padding * 2 + cardWidth;
  const canvasHeight = padding * 2 + cardBlockHeight + (input.isPro ? 0 : 22);

  const canvas = document.createElement("canvas");
  const dpr = 2;
  canvas.width = canvasWidth * dpr;
  canvas.height = canvasHeight * dpr;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context is unavailable in this browser.");
  }

  ctx.scale(dpr, dpr);
  ctx.fillStyle = input.feedTheme === "dark" ? "#0F0F0F" : "#FFFFFF";
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  await drawYouTubeCard(
    ctx,
    padding,
    padding,
    cardWidth,
    input.thumbnailA,
    input,
    hasB ? "A" : hasCompetitor ? "YOURS" : undefined
  );

  if (hasB && input.thumbnailB) {
    await drawYouTubeCard(
      ctx,
      padding + cardWidth + gap,
      padding,
      cardWidth,
      input.thumbnailB,
      input,
      "B"
    );
  } else if (hasCompetitor && input.competitor) {
    const comp = input.competitor;
    const compInput: ExportCardInput = {
      ...input,
      title: comp.title,
      channelName: comp.channelName,
      duration: comp.duration,
      viewsText: comp.viewsText,
      publishedText: comp.publishedText,
      avatarUrl: comp.avatarUrl ?? null,
    };
    const compBadge =
      typeof comp.outlierScore === "number"
        ? `${comp.outlierScore.toFixed(1)}x`
        : "OUTLIER";
    await drawYouTubeCard(
      ctx,
      padding + cardWidth + gap,
      padding,
      cardWidth,
      comp.thumbnailUrl,
      compInput,
      compBadge
    );
  }

  if (!input.isPro) {
    ctx.save();
    ctx.font = "600 12px system-ui, -apple-system, sans-serif";
    ctx.fillStyle =
      input.feedTheme === "dark"
        ? "rgba(255, 255, 255, 0.38)"
        : "rgba(15, 15, 15, 0.38)";
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.fillText("Tested with TubeOutlier", canvasWidth - padding, canvasHeight - 14);
    ctx.restore();
  }

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((result) => resolve(result), "image/png")
  );
  if (!blob) {
    throw new Error("Failed to generate PNG image.");
  }

  const url = URL.createObjectURL(blob);
  try {
    const link = document.createElement("a");
    link.href = url;
    link.download = `tubeoutlier-preview-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    URL.revokeObjectURL(url);
  }
}
