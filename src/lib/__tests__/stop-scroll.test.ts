import { describe, expect, it } from "vitest";
import { computeStopScrollScoreFromRgba } from "@/lib/stop-scroll";

function makeTestRgba(
  width: number,
  height: number,
  paintPixel: (x: number, y: number) => [number, number, number]
): Uint8ClampedArray {
  const buf = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const [r, g, b] = paintPixel(x, y);
      const idx = (y * width + x) * 4;
      buf[idx] = r;
      buf[idx + 1] = g;
      buf[idx + 2] = b;
      buf[idx + 3] = 255;
    }
  }
  return buf;
}

describe("computeStopScrollScoreFromRgba", () => {
  it("rewards high contrast, bright edge separation, clean safe zone, and <=42-char title", () => {
    const w = 80;
    const h = 45;
    const rgba = makeTestRgba(w, h, (x, y) => {
      const isBorder = x < 3 || x >= w - 3 || y < 2 || y >= h - 2;
      if (isBorder) return [245, 245, 245]; // bright frame border pops against #0F0F0F
      const isFocalCenter = x > 22 && x < 50 && y > 10 && y < 30;
      if (isFocalCenter) return [250, 210, 40]; // bright focal subject
      return [18, 18, 22]; // dark calm backdrop (including bottom-right safe zone)
    });

    const result = computeStopScrollScoreFromRgba(
      rgba,
      w,
      h,
      "I Tested 100 Thumbnails — 3 Rules"
    );

    expect(result.score).toBeGreaterThanOrEqual(80);
    expect(result.tier).toBe("strong");
    expect(result.subScores.safeZoneClarity).toBe(25);
    expect(result.subScores.titleSafety).toBe(20);
  });

  it("penalizes dark borders, flat contrast, noisy bottom-right timestamp zone, and long title", () => {
    const w = 80;
    const h = 45;
    const rgba = makeTestRgba(w, h, (x, y) => {
      const inSafeZone = x >= Math.floor(w * 0.72) && y >= Math.floor(h * 0.76);
      if (inSafeZone) {
        return (x + y) % 2 === 0 ? [240, 240, 240] : [10, 10, 10]; // busy checkerboard clutter
      }
      return [16, 16, 18]; // flat #101012 matching YouTube #0F0F0F
    });

    const result = computeStopScrollScoreFromRgba(
      rgba,
      w,
      h,
      "This Is An Extra Long YouTube Title That Definitely Gets Cut Off In Every Feed"
    );

    expect(result.score).toBeLessThan(40);
    expect(result.tier).toBe("weak");
    expect(result.subScores.titleSafety).toBe(4);
    expect(result.fixes.some((f) => f.toLowerCase().includes("bottom-right"))).toBe(
      true
    );
    expect(result.fixes.some((f) => f.toLowerCase().includes("#0f0f0f"))).toBe(
      true
    );
  });

  it("guards safely against invalid/empty buffers without throwing or returning NaN", () => {
    const empty = computeStopScrollScoreFromRgba(new Uint8ClampedArray(0), 0, 0, "");
    expect(empty.score).toBe(0);
    expect(Number.isNaN(empty.score)).toBe(false);
  });
});
