import { evaluateTitleTruncation } from "./feed-tester";

export interface StopScrollSubScores {
  luminanceContrast: number; // max 30
  darkFeedPop: number; // max 25
  safeZoneClarity: number; // max 25
  titleSafety: number; // max 20
}

export interface StopScrollAnalysis {
  score: number; // 0..100
  tier: "strong" | "solid" | "weak";
  subScores: StopScrollSubScores;
  fixes: string[];
}

function clampScore(value: number, max: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(max, Math.round(value)));
}

function pixelLuminance(rgba: Uint8ClampedArray, idx: number): number {
  const r = rgba[idx] ?? 0;
  const g = rgba[idx + 1] ?? 0;
  const b = rgba[idx + 2] ?? 0;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function computeStopScrollScoreFromRgba(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  title: string
): StopScrollAnalysis {
  const pixelCount = width * height;
  if (width < 4 || height < 4 || pixelCount <= 0 || rgba.length < pixelCount * 4) {
    return {
      score: 0,
      tier: "weak",
      subScores: {
        luminanceContrast: 0,
        darkFeedPop: 0,
        safeZoneClarity: 0,
        titleSafety: 0,
      },
      fixes: ["Upload a 16:9 thumbnail to score contrast and timestamp safety."],
    };
  }

  const luminances = new Float32Array(pixelCount);
  let sumLum = 0;

  // Perimeter border strip (~6% border) for #0F0F0F dark-feed edge separation
  const borderX = Math.max(1, Math.floor(width * 0.06));
  const borderY = Math.max(1, Math.floor(height * 0.06));
  let borderSum = 0;
  let borderCount = 0;

  for (let y = 0; y < height; y++) {
    const isRowBorder = y < borderY || y >= height - borderY;
    for (let x = 0; x < width; x++) {
      const pIndex = y * width + x;
      const lum = pixelLuminance(rgba, pIndex * 4);
      luminances[pIndex] = lum;
      sumLum += lum;

      if (isRowBorder || x < borderX || x >= width - borderX) {
        borderSum += lum;
        borderCount += 1;
      }
    }
  }

  const meanLum = sumLum / pixelCount;
  let varianceSum = 0;
  for (let i = 0; i < pixelCount; i++) {
    const diff = (luminances[i] ?? 0) - meanLum;
    varianceSum += diff * diff;
  }
  const stdDev = Math.sqrt(varianceSum / pixelCount);

  const sorted = Array.from(luminances).sort((a, b) => a - b);
  const p5 = sorted[Math.floor(pixelCount * 0.05)] ?? 0;
  const p95 = sorted[Math.min(pixelCount - 1, Math.floor(pixelCount * 0.95))] ?? 0;
  const dynamicRange = Math.max(0, p95 - p5);

  // 1) Luminance Contrast (0..30)
  const rangeNorm = Math.min(1, dynamicRange / 175);
  const stdNorm = Math.min(1, stdDev / 52);
  const luminanceContrast = clampScore((rangeNorm * 0.55 + stdNorm * 0.45) * 30, 30);

  // 2) Dark-Feed Pop (0..25) — YouTube dark feed is #0F0F0F (lum ~ 15)
  const borderMean = borderCount > 0 ? borderSum / borderCount : 0;
  const ytDarkLum = 15;
  const deltaFromFeed = Math.abs(borderMean - ytDarkLum);
  // Ideal edge separation >= 40 lum delta (or bright crisp edge accents)
  const edgeSeparationRatio = Math.min(1, deltaFromFeed / 48);
  const darkFeedPop = clampScore(edgeSeparationRatio * 25, 25);

  // 3) Bottom-Right Timestamp Safe-Zone Clarity (0..25) — inner badge box (~72%..96% x, ~76%..95% y)
  const safeStartX = Math.max(1, Math.floor(width * 0.72));
  const safeEndX = Math.max(safeStartX + 1, Math.floor(width * 0.96));
  const safeStartY = Math.max(1, Math.floor(height * 0.76));
  const safeEndY = Math.max(safeStartY + 1, Math.floor(height * 0.95));
  let safeGradSum = 0;
  let safeSampleCount = 0;

  for (let y = safeStartY; y < safeEndY; y++) {
    for (let x = safeStartX; x < safeEndX; x++) {
      const idx = y * width + x;
      const cur = luminances[idx] ?? 0;
      const left = luminances[idx - 1] ?? cur;
      const up = luminances[idx - width] ?? cur;
      safeGradSum += Math.abs(cur - left) + Math.abs(cur - up);
      safeSampleCount += 1;
    }
  }

  const avgSafeGradient = safeSampleCount > 0 ? safeGradSum / safeSampleCount : 0;
  // <= 10 avg edge delta => very clean (25 pts); >= 36 => heavy clutter (<= 6 pts)
  const clutterPenalty = Math.max(0, Math.min(1, (avgSafeGradient - 10) / 28));
  const safeZoneClarity = clampScore((1 - clutterPenalty) * 25, 25);

  // 4) Title Length Safety (0..20)
  const titleEval = evaluateTitleTruncation(title);
  const titleSafety =
    titleEval.length === 0
      ? 10
      : titleEval.status === "safe"
        ? 20
        : titleEval.status === "warning"
          ? 12
          : 4;

  const totalScore = clampScore(
    luminanceContrast + darkFeedPop + safeZoneClarity + titleSafety,
    100
  );
  const tier: StopScrollAnalysis["tier"] =
    totalScore >= 75 ? "strong" : totalScore >= 50 ? "solid" : "weak";

  // Build blunt prioritized fixes ordered by relative deficit
  const candidates: { deficitRatio: number; message: string }[] = [];

  if (safeZoneClarity < 19) {
    candidates.push({
      deficitRatio: (25 - safeZoneClarity) / 25,
      message: "High detail under bottom-right timestamp — move text top-left",
    });
  }
  if (darkFeedPop < 17) {
    candidates.push({
      deficitRatio: (25 - darkFeedPop) / 25,
      message: "Dark perimeter blends into #0F0F0F dark feed — brighten outer frame",
    });
  }
  if (luminanceContrast < 22) {
    candidates.push({
      deficitRatio: (30 - luminanceContrast) / 30,
      message: "Low tonal contrast — separate bright focal subject from dark backdrop",
    });
  }
  if (titleEval.length === 0) {
    candidates.push({
      deficitRatio: 0.4,
      message: "Add a crisp <=42-char title to test full feed curiosity hook",
    });
  } else if (titleEval.status === "danger") {
    candidates.push({
      deficitRatio: 0.85,
      message: "Title clips after 60 chars — front-load hook under 42 chars",
    });
  } else if (titleEval.status === "warning") {
    candidates.push({
      deficitRatio: 0.45,
      message: "Title hits 43–60 chars — trim 1–2 words for Desktop & Sidebar",
    });
  }

  candidates.sort((a, b) => b.deficitRatio - a.deficitRatio);
  const fixes =
    candidates.length > 0
      ? candidates.slice(0, 3).map((item) => item.message)
      : ["Strong focal contrast & clean timestamp zone — ready for A/B testing."];

  return {
    score: totalScore,
    tier,
    subScores: {
      luminanceContrast,
      darkFeedPop,
      safeZoneClarity,
      titleSafety,
    },
    fixes,
  };
}

export async function analyzeThumbnailStopScroll(
  imageSrc: string,
  title: string
): Promise<StopScrollAnalysis> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !imageSrc) {
      resolve(computeStopScrollScoreFromRgba(new Uint8ClampedArray(), 0, 0, title));
      return;
    }

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const sampleW = 160;
        const sampleH = 90;
        const canvas = document.createElement("canvas");
        canvas.width = sampleW;
        canvas.height = sampleH;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) {
          resolve(
            computeStopScrollScoreFromRgba(new Uint8ClampedArray(), 0, 0, title)
          );
          return;
        }
        ctx.drawImage(img, 0, 0, sampleW, sampleH);
        const imageData = ctx.getImageData(0, 0, sampleW, sampleH);
        resolve(computeStopScrollScoreFromRgba(imageData.data, sampleW, sampleH, title));
      } catch {
        resolve({
          score: 0,
          tier: "weak",
          subScores: {
            luminanceContrast: 0,
            darkFeedPop: 0,
            safeZoneClarity: 0,
            titleSafety: 0,
          },
          fixes: ["Could not sample pixels for this image format."],
        });
      }
    };
    img.onerror = () => {
      resolve(computeStopScrollScoreFromRgba(new Uint8ClampedArray(), 0, 0, title));
    };
    img.src = imageSrc;
  });
}
