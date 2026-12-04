import raw from "../data/timeline.json";
import { FPS } from "../remotion/theme";
import type { CharId, Unit } from "./types";

// Who "speaks" each quoted unit (inclusive ranges). Everything else is narrator voice-over (captions).
const RANGES: [number, number, CharId | "msg"][] = [
  [9, 10, "maa"], [12, 13, "police"], [16, 16, "maa"], [26, 26, "maa"], [28, 29, "maa"], [36, 36, "maa"],
  [38, 39, "chhoto"], [51, 51, "bhai"], [53, 54, "maa"], [56, 57, "chhoto"], [64, 65, "bhai"], [67, 68, "chhoto"],
  [75, 75, "chhoto"], [77, 78, "bhai"], [80, 81, "chhoto"], [84, 84, "chhoto"], [87, 87, "bhai"],
  [99, 100, "chhoto"], [102, 102, "bhai"], [104, 106, "chhoto"], [108, 109, "bhai"], [112, 112, "chhoto"],
  [114, 116, "maa"], [118, 119, "chhoto"], [121, 123, "bhai"], [125, 125, "chhoto"], [139, 140, "chhoto"],
  [142, 142, "bou"], [144, 147, "chhoto"], [149, 152, "msg"], [162, 162, "nwife"], [164, 165, "bhai"],
  [166, 166, "nwife"], [168, 170, "bhai"], [176, 176, "bou"], [179, 180, "chhoto"], [187, 187, "chhoto"],
  [200, 201, "bou"], [209, 209, "boy"], [217, 217, "police"], [222, 223, "maa"], [225, 225, "police"],
  [228, 228, "maa"], [231, 233, "bou"], [237, 238, "maa"], [248, 248, "boy"], [264, 264, "bhai"],
  [266, 267, "maa"], [271, 271, "bhai"], [273, 273, "maa"], [278, 279, "boy"], [282, 284, "boy"],
  [287, 287, "boy"], [290, 290, "boy"], [293, 294, "boy"], [298, 299, "maa"], [302, 303, "maa"],
  [306, 308, "maa"], [311, 312, "maa"], [328, 328, "maa"], [330, 330, "bhai"], [339, 339, "bhai"],
];

export const UNITS: Unit[] = (raw as any[]).map((r) => {
  const rg = RANGES.find(([a, b]) => r.i >= a && r.i <= b);
  const who = rg ? rg[2] : undefined;
  return {
    i: r.i,
    text: String(r.text).replace(/\*\*/g, ""),
    para: r.para,
    quote: r.quote,
    start: r.start,
    end: r.end,
    sf: Math.round(r.start * FPS),
    ef: Math.round(r.end * FPS),
    who,
    caption: !who || who === "msg",
  };
});

export const AUDIO_SECONDS = 1000.71;
export const DURATION = Math.round(AUDIO_SECONDS * FPS) + 60;

/** index of the unit that is "current" at frame f (the latest one that has started) */
export function unitAt(f: number): number {
  let lo = 0, hi = UNITS.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (UNITS[mid].sf - 2 <= f) lo = mid; else hi = mid - 1;
  }
  return lo;
}
