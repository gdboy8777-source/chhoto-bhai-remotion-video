import type { CastEntry, CharId, EmoKey, Insert, Shot } from "./types";
import type { Emotion } from "../remotion/theme";

const c = (id: CharId, x: number, y: number, o: Partial<CastEntry> = {}): CastEntry => ({ id, x, y, ...o });
const morgueCast = (): CastEntry[] => [
  c("maa", 960, 935, { s: 0.95, look: "floor" }),
  c("bou", 1170, 945, { s: 0.95, look: "maa" }),
  c("bhai", 1380, 950, { s: 1.0, look: "maa" }),
  c("police", 1620, 950, { s: 1.02, look: "maa" }),
];
const strMorgue = [{ k: "stretcher", x: 520, y: 905, s: 1.05 } as const];

export const SHOTS: Shot[] = [
  // ───────────────── 1. Identification room (hook) ─────────────────
  { u: 0, bg: "morgue", tone: "cold", rain: 0.7, place: "লাশ শনাক্তকরণ কক্ষ", cast: morgueCast(), props: [...strMorgue], cam: [[960, 560, 1.0], [800, 590, 1.28]] },
  { u: 3, bg: "courtyard", tone: "dusk", sepia: true, place: "ছোটবেলা", cast: [c("kidBhai", 700, 905, { s: 0.58, look: "kidChhoto", hold: "cup", pose: "hold" }), c("kidChhoto", 990, 915, { s: 0.52, look: "kidBhai", pose: [[0, "rest"], [0.5, "reach"]] })], props: [{ k: "cup", x: 780, y: 560, s: 1.3, a: 0.28 }], cam: [[860, 640, 1.55], [880, 700, 1.7]] },
  { u: 6, bg: "morgue", tone: "cold", rain: 0.7, cast: morgueCast(), props: [...strMorgue], cam: [[1100, 580, 1.12], [1200, 580, 1.3]] },
  { u: 11, bg: "morgue", tone: "cold", rain: 0.7, cast: morgueCast(), props: [...strMorgue], cam: [[1150, 570, 1.45], [1320, 570, 1.5]] },
  { u: 14, bg: "morgue", tone: "cold", rain: 0.7, cast: morgueCast(), props: [...strMorgue], cam: [[960, 590, 1.55], [900, 600, 1.8]] },
  { u: 17, bg: "morgue", tone: "cold", rain: 0.7, cast: [c("maa", 960, 935, { s: 0.95, look: "floor" }), c("bhai", 1380, 950, { look: "maa" })], props: [...strMorgue], cam: [[1180, 600, 1.4], [1250, 580, 1.55]] },

  // ───────────────── 2. Who they were ─────────────────
  { u: 19, bg: "courtyard", tone: "day", place: "গ্রামের বাড়ি", cast: [c("bhai", 800, 930, { look: "chhoto", pose: "hold" }), c("chhoto", 1100, 930, { look: "bhai" })], cam: [[900, 600, 1.1], [980, 590, 1.35]] },
  { u: 22, bg: "city", tone: "day", place: "শহর", scroll: 0, cast: [c("bhai", 960, 960, { pose: "phone", look: "cam" })], cam: [[960, 640, 1.2], [1000, 620, 1.45]] },
  { u: 25, bg: "courtyard", tone: "day", place: "ঈদে বাড়িতে", cast: [c("maa", 900, 930, { s: 0.95, look: "guest1" }), c("guest1", 1180, 940, { look: "maa" }), c("guest2", 1450, 945, { look: "maa" }), c("bhai", 640, 940, { look: "maa" })], cam: [[960, 600, 1.15], [1000, 590, 1.35]] },
  { u: 27, bg: "courtyard", tone: "day", cast: [c("maa", 760, 930, { s: 0.95, look: "guest1" }), c("guest1", 1050, 940, { look: "maa" }), c("guest2", 1280, 945, { look: "maa" }), c("chhoto", 1690, 890, { s: 0.88, look: "floor", hold: "bag", pose: "carry" })], cam: [[1050, 620, 1.2], [1350, 640, 1.3]] },
  { u: 30, bg: "courtyard", tone: "day", cast: [c("chhoto", 760, 935, { from: [-120, 935], t: [0.05, 0.6], hold: "bag", pose: "carry", look: "cam" })], cam: [[640, 620, 1.25], [820, 620, 1.3]] },
  { u: 32, bg: "courtyard", tone: "day", cast: [c("chhoto", 640, 840, { s: 0.92, pose: "hammer", look: "up" })], cam: [[480, 420, 1.5], [520, 400, 1.7]] },
  { u: 33, bg: "room", tone: "night", cast: [c("maa", 360, 760, { s: 0.85, hideLegs: true, look: "chhoto" }), c("chhoto", 820, 945, { from: [1150, 945], t: [0.05, 0.5], hold: "cup", pose: "hold", look: "maa" })], props: [{ k: "bed", x: 360, y: 800, s: 0.85, layer: "front" }], cam: [[560, 600, 1.35], [620, 610, 1.5]] },
  { u: 34, bg: "room", tone: "day", cast: [c("maa", 760, 935, { s: 0.95, look: "chhoto" }), c("chhoto", 1180, 945, { look: "maa" })], cam: [[960, 580, 1.25], [980, 580, 1.4]] },
  { u: 40, bg: "courtyard", tone: "day", cast: [c("bou", 520, 935, { look: "chhoto" }), c("chhoto", 1480, 935, { from: [950, 935], t: [0.2, 0.85], look: "cam" }), c("boy", 1350, 945, { s: 0.62, from: [850, 945], t: [0.28, 0.9], look: "chhoto" })], cam: [[900, 620, 1.1], [1150, 620, 1.2]] },
  { u: 46, bg: "room", tone: "day", cast: [c("bhai", 1080, 945, { look: "cam", pose: "hold" })], cam: [[1000, 560, 1.2], [1040, 560, 1.4]] },
  { u: 48, bg: "room", tone: "day", cast: [c("maa", 720, 935, { s: 0.95, look: "bhai", hold: "chadar", pose: "give" }), c("bhai", 1060, 945, { look: "maa" }), c("chhoto", 1500, 945, { look: "maa" })], props: [{ k: "bench", x: 1350, y: 830, s: 1 }, { k: "chadar", x: 1350, y: 740, s: 0.55, c: "#a6a9ad", a: 1 }], cam: [[960, 600, 1.15], [1250, 640, 1.35]] },
  { u: 50, bg: "room", tone: "day", cast: [c("maa", 720, 935, { s: 0.95, look: "bhai" }), c("bhai", 1060, 945, { look: "maa" }), c("chhoto", 1500, 945, { look: "maa" })], props: [{ k: "bench", x: 1350, y: 830, s: 1 }, { k: "chadar", x: 1350, y: 740, s: 0.55, c: "#a6a9ad", a: 1 }], cam: [[950, 580, 1.3], [1100, 580, 1.4], [1350, 590, 1.4]] },
  { u: 59, bg: "courtyard", tone: "dusk", cast: [c("chhoto", 1050, 935, { look: "up" }), c("bhai", 1380, 940, { look: "chhoto" })], cam: [[1150, 600, 1.2], [1200, 590, 1.4]] },
  { u: 60, bg: "bazaar", tone: "day", place: "ছোট ভাইয়ের স্বপ্ন", cast: [c("chhoto", 960, 700, { s: 0.85, hideLegs: true, look: "boy", pose: [[0, "rest"], [0.5, "give"]] }), c("boy", 1250, 960, { s: 0.62, look: "chhoto" })], props: [], cam: [[960, 520, 1.15], [1000, 560, 1.4]] },
  { u: 63, bg: "courtyard", tone: "dusk", cast: [c("chhoto", 1050, 935, { look: "bhai" }), c("bhai", 1380, 940, { look: "chhoto" })], cam: [[1180, 600, 1.35], [1220, 590, 1.5]] },
  { u: 69, bg: "room", tone: "day", cast: [c("chhoto", 1000, 945, { look: "floor" })], props: [{ k: "tinbox", x: 680, y: 900, s: 1.3 }], cam: [[820, 640, 1.35], [760, 700, 1.6]] },

  // ───────────────── 3. Phone calls (split screen) ─────────────────
  { u: 73, bg: "room", tone: "dusk", place: "ফোনে", cast: [c("chhoto", 1000, 945, { pose: "phone", look: "cam" })], cam: [[1000, 560, 1.15], [1000, 560, 1.3]],
    split: { u: 73, bg: "city", tone: "day", cast: [c("bhai", 960, 960, { pose: "phone", look: "cam" })], cam: [[960, 640, 1.2], [960, 640, 1.35]] } },
  { u: 83, bg: "courtyard", tone: "dusk", cast: [c("chhoto", 960, 940, { pose: "phone", look: "floor" })], cam: [[960, 580, 1.25], [960, 580, 1.4]],
    split: { u: 83, bg: "city", tone: "day", cast: [c("bhai", 960, 960, { pose: "phone", look: "cam" })], cam: [[960, 640, 1.25], [960, 640, 1.4]] } },
  { u: 90, bg: "flat", tone: "night", rain: 0.9, place: "রাত ১০:৩০ — শহরের বাসা", cast: [c("nwife", 740, 880, { s: 0.92, hideLegs: true, look: "guest1" }), c("bhai", 960, 880, { s: 0.92, hideLegs: true, look: "guest1" }), c("guest1", 1180, 880, { s: 0.92, hideLegs: true, look: "bhai" }), c("guest2", 1400, 880, { s: 0.92, hideLegs: true, look: "nwife" })], props: [{ k: "sofa", x: 1070, y: 950, s: 1.55, layer: "both" }], cam: [[1000, 600, 1.0], [1020, 600, 1.25]] },
  { u: 94, bg: "flat", tone: "night", rain: 0.9, cast: [c("bhai", 960, 880, { s: 1, hideLegs: false, pose: "phone", look: "cam" }), c("nwife", 560, 940, { look: "bhai" }), c("guest1", 1360, 945, { look: "nwife" })], cam: [[960, 560, 1.25], [980, 560, 1.5]], note: "ring" },
  { u: 98, bg: "room", tone: "night", rain: 1.0, cast: [c("chhoto", 1050, 945, { pose: "phone", look: "maa" }), c("maa", 280, 735, { s: 0.85, hideLegs: true, look: "chhoto" })], props: [{ k: "bed", x: 280, y: 790, s: 0.85, layer: "front" }], cam: [[900, 560, 1.15], [960, 560, 1.3]],
    split: { u: 98, bg: "flat", tone: "night", rain: 0.9, cast: [c("bhai", 960, 945, { pose: "phone", look: "cam" }), c("guest1", 1450, 945, { s: 0.9, look: "nwife" }), c("nwife", 480, 945, { s: 0.9, look: "guest1" })], cam: [[960, 570, 1.25], [960, 570, 1.4]] } },
  { u: 114, bg: "room", tone: "night", rain: 1.0, cast: [c("chhoto", 1050, 945, { pose: "phone", look: "maa" }), c("maa", 580, 935, { s: 0.92, look: "chhoto" })], cam: [[820, 560, 1.25], [840, 560, 1.4]],
    split: { u: 114, bg: "flat", tone: "night", rain: 0.9, cast: [c("bhai", 960, 945, { pose: "phone", look: "cam" })], cam: [[960, 570, 1.3], [960, 570, 1.45]] } },
  { u: 117, bg: "room", tone: "night", rain: 1.0, cast: [c("chhoto", 1050, 945, { pose: "phone", look: "maa" }), c("maa", 280, 735, { s: 0.85, hideLegs: true, look: "chhoto" })], props: [{ k: "bed", x: 280, y: 790, s: 0.85, layer: "front" }], cam: [[900, 560, 1.2], [960, 560, 1.35]],
    split: { u: 117, bg: "flat", tone: "night", rain: 0.9, cast: [c("bhai", 960, 945, { pose: "phone", look: "floor" })], cam: [[960, 570, 1.3], [960, 570, 1.45]] } },

  // ───────────────── 4. Hospital ─────────────
  { u: 127, bg: "road", tone: "night", rain: 1.3, scroll: 7, place: "বৃষ্টির রাত", cast: [c("neighbor", 640, 905, { s: 0.95, pedal: true, pose: "hold", look: "cam" }), c("maa", 960, 830, { s: 0.8, hideLegs: true, look: "chhoto" }), c("chhoto", 1210, 830, { s: 0.85, hideLegs: true, hold: "umbrella", pose: "hold", look: "maa" })], props: [{ k: "van", x: 1050, y: 985, s: 1, layer: "both" }], cam: [[960, 600, 1.0], [980, 600, 1.2]] },
  { u: 129, bg: "ward", tone: "night", rain: 1.0, place: "উপজেলা স্বাস্থ্যকেন্দ্র", cast: [c("maa", 760, 880, { s: 0.85, hideLegs: true, look: "doctor" }), c("chhoto", 1120, 945, { look: "doctor" }), c("doctor", 1420, 950, { look: "chhoto", pose: "point" })], props: [{ k: "bed", x: 740, y: 900, s: 1.2, layer: "both" }], cam: [[1000, 570, 1.0], [1060, 570, 1.25]] },
  { u: 133, bg: "ward", tone: "night", rain: 1.0, cast: [c("maa", 760, 880, { s: 0.85, hideLegs: true, look: "chhoto" }), c("chhoto", 1090, 945, { look: "maa" })], props: [{ k: "bed", x: 740, y: 900, s: 1.2, layer: "both" }], cam: [[900, 600, 1.3], [940, 600, 1.5]] },
  { u: 138, bg: "ward", tone: "night", rain: 1.0, cast: [c("chhoto", 960, 945, { pose: "phone", look: "cam" })], cam: [[960, 570, 1.25], [960, 570, 1.4]],
    split: { u: 138, bg: "room", tone: "night", rain: 1.0, cast: [c("bou", 960, 945, { pose: "phone", look: "cam" })], cam: [[960, 570, 1.25], [960, 570, 1.4]] } },
  { u: 148, bg: "ward", tone: "night", rain: 1.0, cast: [c("chhoto", 960, 945, { pose: "hold", look: "floor" })], cam: [[960, 580, 1.3], [960, 600, 1.5]] },
  { u: 153, bg: "flat", tone: "night", rain: 0.9, cast: [c("bhai", 960, 940, { pose: "hold", look: "floor" }), c("guest1", 1380, 945, { look: "guest2" }), c("guest2", 1650, 945, { look: "guest1" }), c("nwife", 560, 945, { look: "guest1" })], cam: [[960, 580, 1.3], [980, 580, 1.55]] },
  { u: 161, bg: "flat", tone: "night", rain: 0.9, cast: [c("nwife", 700, 945, { look: "bhai" }), c("bhai", 1150, 945, { look: "nwife" }), c("guest1", 1560, 945, { s: 0.88, look: "guest2" }), c("guest2", 1790, 945, { s: 0.88, look: "guest1" })], cam: [[900, 580, 1.2], [960, 580, 1.4]] },

  // ───────────────── 5. The night ─────────────
  { u: 172, bg: "room", tone: "night", rain: 1.0, place: "বাড়িতে — রাত", cast: [c("bou", 760, 945, { look: "chhoto" }), c("chhoto", 1340, 945, { from: [1850, 945], t: [0.02, 0.2], look: "bou" })], props: [{ k: "tinbox", x: 520, y: 900, s: 1.2 }], cam: [[1000, 600, 1.1], [980, 590, 1.3]] },
  { u: 177, bg: "room", tone: "night", rain: 1.0, cast: [c("bou", 760, 945, { look: "chhoto", pose: "hold" }), c("chhoto", 1250, 945, { look: "floor", hold: "bag" })], props: [{ k: "tinbox", x: 520, y: 900, s: 1.2 }], cam: [[1000, 590, 1.35], [1000, 590, 1.55]] },
  { u: 184, bg: "room", tone: "night", cast: [c("boy", 300, 760, { s: 0.62, hideLegs: true, look: "chhoto" }), c("chhoto", 700, 945, { look: "boy", hold: "bag", pose: "carry" })], props: [{ k: "bed", x: 300, y: 800, s: 0.8, layer: "front" }], cam: [[480, 620, 1.45], [450, 620, 1.65]] },
  { u: 188, bg: "room", tone: "night", cast: [c("chhoto", 1560, 945, { look: "cam", from: [1250, 945], t: [0, 0.8], hold: "bag", pose: "carry" })], cam: [[1500, 590, 1.4], [1540, 590, 1.5]], flashAt: 0.1 },
  { u: 189, bg: "road", tone: "night", rain: 1.3, scroll: 6, place: "রাস্তা", cast: [c("chhoto", 985, 868, { s: 0.95, pedal: true, hold: "bag", pose: "hold", look: "cam" })], props: [{ k: "bicycle", x: 990, y: 960, s: 1.05 }], cam: [[980, 600, 1.1], [990, 640, 1.3]] },
  { u: 193, bg: "road", tone: "night", rain: 1.4, scroll: 6, cast: [c("chhoto", 985, 868, { s: 0.95, pedal: true, hold: "bag", pose: "hold", look: "cam" })], props: [{ k: "bicycle", x: 990, y: 960, s: 1.05 }, { k: "truck", x: 2900, y: 960, s: 1.2, move: [2900, 700, 0.0, 0.7] }], flashAt: 0.82, cam: [[980, 600, 1.1], [980, 620, 1.2]] },
  { u: 194, bg: "road", tone: "night", rain: 1.5, scroll: 0, cast: [], props: [{ k: "bicycle", x: 880, y: 975, s: 1.0, a: 78 }], cam: [[960, 640, 1.2], [880, 700, 1.5]] },
  { u: 196, bg: "road", tone: "night", rain: 1.3, scroll: 0, cast: [c("neighbor", 1300, 940, { from: [2000, 940], t: [0.0, 0.7], look: "floor", s: 0.95 })], props: [{ k: "bicycle", x: 880, y: 975, s: 1.0, a: 78 }], cam: [[1100, 640, 1.1], [1000, 660, 1.3]] },

  // ───────────────── 6. Morning ─────────────
  { u: 198, bg: "flat", tone: "dawn", place: "ভোর", cast: [c("bhai", 960, 945, { pose: "phone", look: "cam" })], cam: [[960, 570, 1.25], [960, 570, 1.45]],
    split: { u: 198, bg: "ward", tone: "dawn", rain: 0.3, cast: [c("bou", 960, 945, { pose: "phone", look: "cam" })], cam: [[960, 570, 1.25], [960, 570, 1.4]] } },
  { u: 203, bg: "flat", tone: "dawn", cast: [c("bhai", 960, 945, { look: "floor", pose: "cover" })], cam: [[960, 580, 1.3], [960, 600, 1.55]] },
  { u: 204, bg: "ward", tone: "dawn", rain: 0.3, place: "হাসপাতাল", cast: [c("maa", 520, 880, { s: 0.85, hideLegs: true, look: "cam" }), c("bou", 980, 955, { s: 0.85, pose: "cover", look: "floor" }), c("boy", 1500, 950, { s: 0.62, look: "bhai" }), c("bhai", 1280, 945, { from: [2100, 945], t: [0.35, 0.58], look: "boy" })], props: [{ k: "bed", x: 500, y: 900, s: 1.2, layer: "both" }], cam: [[960, 580, 1.0], [1150, 600, 1.2]] },
  { u: 209, bg: "ward", tone: "dawn", rain: 0.3, cast: [c("bhai", 1150, 945, { look: "boy" }), c("boy", 1480, 955, { s: 0.7, look: "bhai" })], cam: [[1280, 640, 1.4], [1300, 660, 1.6]] },
  { u: 212, bg: "morgue", tone: "cold", rain: 0.5, place: "হাসপাতাল — শনাক্তকরণ", cast: [c("bhai", 800, 945, { look: "police" }), c("police", 1280, 950, { s: 1.02, look: "bhai" })], props: [...strMorgue], cam: [[1000, 570, 1.15], [1050, 570, 1.3]] },
  { u: 218, bg: "morgue", tone: "cold", rain: 0.5, cast: [c("maa", 1000, 935, { s: 0.95, from: [1950, 935], t: [0.05, 0.6], look: "floor" }), c("bou", 1250, 945, { s: 0.95, from: [2200, 945], t: [0.05, 0.6], look: "maa" }), c("bhai", 1500, 950, { look: "maa" }), c("police", 1740, 950, { look: "maa" })], props: [...strMorgue], cam: [[1100, 590, 1.1], [1000, 590, 1.25]] },
  { u: 222, bg: "morgue", tone: "cold", rain: 0.5, cast: morgueCast(), props: [...strMorgue], cam: [[1000, 580, 1.55], [980, 580, 1.75]] },
  { u: 226, bg: "morgue", tone: "cold", rain: 0.5, cast: morgueCast(), props: [...strMorgue], cam: [[980, 580, 1.6], [940, 590, 1.85]] },
  { u: 229, bg: "morgue", tone: "cold", rain: 0.5, cast: [c("maa", 960, 935, { s: 0.95, look: "floor" }), c("bou", 700, 945, { s: 0.95, look: "maa", from: [1170, 945], t: [0.0, 0.3], pose: [[0.3, "point"]] }), c("bhai", 1380, 950, { look: "maa" }), c("police", 1620, 950, { look: "maa" })], props: [...strMorgue], cam: [[900, 600, 1.2], [760, 650, 1.5]] },
  { u: 234, bg: "morgue", tone: "cold", rain: 0.5, cast: [c("maa", 960, 935, { s: 0.95, look: "floor" }), c("bou", 700, 945, { s: 0.95, look: "maa" }), c("bhai", 1380, 950, { look: "maa" })], props: [...strMorgue], cam: [[960, 540, 1.7], [960, 520, 2.0]] },
  { u: 239, bg: "morgue", tone: "cold", rain: 0.5, cast: [c("bhai", 1380, 950, { look: "maa", pose: "clasp" }), c("maa", 960, 935, { s: 0.95, look: "floor" }), c("bou", 700, 945, { s: 0.95, look: "maa" })], props: [...strMorgue], cam: [[1250, 580, 1.25], [1380, 560, 1.7]] },

  // ───────────────── 7. Aftermath ─────────────
  { u: 245, bg: "courtyard", tone: "cold", place: "বাড়ি", cast: [c("boy", 960, 955, { s: 0.7, look: "bhai" }), c("bou", 1250, 945, { pose: "cover", look: "floor" }), c("guest1", 520, 940, { look: "floor" }), c("guest2", 1600, 945, { look: "floor" }), c("bhai", 700, 945, { look: "boy" })], cam: [[1000, 650, 1.1], [980, 700, 1.5]] },
  { u: 250, bg: "grave", tone: "cold", place: "কবরস্থান", cast: [c("bhai", 760, 940, { look: "floor" }), c("bou", 1010, 945, { pose: "cover", look: "floor" }), c("guest1", 1260, 940, { look: "floor" }), c("boy", 880, 955, { s: 0.65, look: "floor" }), c("maa", 1760, 840, { s: 0.78, look: "floor" })], cam: [[900, 600, 1.1], [1400, 640, 1.2], [1740, 620, 1.7]] },
  { u: 254, bg: "grave", tone: "cold", cast: [c("maa", 1500, 900, { s: 0.95, look: "floor" })], cam: [[1500, 560, 1.4], [1500, 540, 1.75]] },
  { u: 258, bg: "room", tone: "night", place: "কয়েকদিন পর", cast: [c("maa", 1000, 915, { s: 0.92, hideLegs: true, look: "floor" })], props: [{ k: "chair", x: 1000, y: 960, s: 1.15, layer: "both" }], cam: [[1000, 600, 1.2], [1000, 580, 1.5]] },
  { u: 261, bg: "courtyard", tone: "night", cast: [c("maa", 1000, 940, { s: 0.95, look: "up", from: [500, 940], t: [0.1, 0.6] })], cam: [[900, 600, 1.15], [1000, 600, 1.4]] },
  { u: 262, bg: "courtyard", tone: "dusk", cast: [c("maa", 980, 935, { s: 0.95, look: "bhai" }), c("bhai", 1360, 940, { look: "maa" })], props: [{ k: "sandals", x: 370, y: 700, s: 1.1 }], cam: [[520, 640, 1.5], [700, 640, 1.2], [1100, 600, 1.3]] },
  { u: 269, bg: "room", tone: "day", cast: [c("maa", 820, 935, { s: 0.95, hold: "plate", pose: "hold" }), c("bhai", 1300, 945, { look: "maa" })], props: [{ k: "plate", x: 1000, y: 880, s: 0.9 }, { k: "plate", x: 1480, y: 900, s: 0.8 }], cam: [[1000, 700, 1.3], [1100, 720, 1.5]] },
  { u: 275, bg: "courtyard", tone: "dusk", cast: [c("maa", 1150, 915, { s: 0.92, hideLegs: true, look: "boy" }), c("boy", 1250, 950, { s: 0.65, hold: "notebook", pose: "hold", from: [200, 950], t: [0.05, 0.5], look: "maa" }), c("bhai", 1650, 940, { look: "maa" })], props: [{ k: "chair", x: 1150, y: 965, s: 1.15, layer: "both" }], cam: [[900, 620, 1.15], [1100, 620, 1.35]] },
  { u: 280, bg: "courtyard", tone: "dusk", cast: [c("maa", 1150, 915, { s: 0.92, hideLegs: true, look: "boy" }), c("boy", 840, 950, { s: 0.7, hold: "notebook", pose: "hold", look: "maa" })], props: [{ k: "chair", x: 1150, y: 965, s: 1.15, layer: "both" }], cam: [[1000, 660, 1.4], [980, 680, 1.55]] },
  { u: 285, bg: "courtyard", tone: "dusk", cast: [c("maa", 1150, 915, { s: 0.92, hideLegs: true, look: "boy" }), c("boy", 840, 950, { s: 0.7, hold: "notebook", pose: "hold", look: "maa" })], props: [{ k: "chair", x: 1150, y: 965, s: 1.15, layer: "both" }], cam: [[1000, 650, 1.6], [1000, 620, 1.9]] },
  { u: 295, bg: "courtyard", tone: "dusk", cast: [c("maa", 1060, 935, { s: 0.95, look: "boy", pose: "hold" }), c("boy", 950, 955, { s: 0.7, look: "maa" })], cam: [[1000, 640, 1.5], [1000, 620, 1.8]] },
  { u: 304, bg: "courtyard", tone: "dusk", cast: [c("maa", 900, 935, { s: 0.95, look: "bhai" }), c("boy", 1150, 955, { s: 0.65, look: "maa" }), c("bhai", 1380, 940, { look: "maa" })], cam: [[1000, 600, 1.2], [1000, 570, 1.6]] },
  { u: 313, bg: "room", tone: "night", cast: [c("bhai", 960, 945, { look: "floor", pose: "cover" })], cam: [[960, 580, 1.15], [960, 560, 1.6]] },
  { u: 322, bg: "courtyard", tone: "dusk", place: "অনেক বছর পর", cast: [c("maa", 900, 915, { s: 0.92, hideLegs: true, look: "boy" }), c("boy", 1250, 945, { s: 0.88, look: "maa" }), c("bhai", 1560, 940, { look: "maa" })], props: [{ k: "chair", x: 900, y: 965, s: 1.15, layer: "both" }], cam: [[1000, 620, 1.1], [1000, 600, 1.3]] },
  { u: 327, bg: "room", tone: "night", place: "রাত", cast: [c("maa", 520, 935, { s: 0.92, look: "bhai" }), c("bhai", 1280, 945, { pose: "hold", look: "maa" })], cam: [[900, 580, 1.15], [960, 580, 1.4]] },
  { u: 332, bg: "room", tone: "night", cast: [c("bhai", 1000, 945, { pose: "hold", look: "floor" })], cam: [[1000, 580, 1.3], [1000, 560, 1.75]] },
  { u: 338, bg: "room", tone: "dark", cast: [c("bhai", 960, 945, { look: "cam", pose: "cover" })], cam: [[960, 560, 1.4], [960, 520, 2.0]], vig: 0.5 },
];

const E = (s: string): EmoKey[] =>
  s.trim().split(/\n+/).map((l) => {
    const [u, who, em] = l.trim().split(/\s+/);
    return [Number(u), who as CharId, em as Emotion];
  });

// emotions persist until changed (by unit index)
export const EMO_KEYS: EmoKey[] = E(`
0 maa tired
0 bou sad
0 bhai sad
0 police grumpy
3 kidBhai surprised
3 kidChhoto sad
5 kidChhoto happy
5 kidBhai worried
9 maa sad
12 police grumpy
14 maa cry
16 maa sad
19 bhai neutral
19 chhoto happy
22 bhai neutral
25 maa happy
25 bhai happy
25 guest1 happy
25 guest2 happy
27 maa grumpy
27 chhoto sad
30 chhoto happy
32 chhoto neutral
33 maa tired
33 chhoto worried
34 maa grumpy
34 chhoto happy
40 bou happy
40 boy happy
40 chhoto happy
46 bhai neutral
48 maa happy
50 bhai worried
53 maa grumpy
56 chhoto happy
59 chhoto happy
60 chhoto happy
60 boy happy
63 chhoto happy
63 bhai worried
66 chhoto happy
69 chhoto neutral
73 chhoto happy
73 bhai neutral
83 chhoto worried
83 bhai grumpy
90 bhai happy
90 nwife happy
90 guest1 happy
90 guest2 happy
94 bhai grumpy
94 nwife neutral
98 chhoto worried
98 maa tired
98 bhai grumpy
102 bhai grumpy
104 chhoto worried
112 chhoto sad
114 maa grumpy
117 chhoto worried
121 bhai grumpy
125 chhoto sad
127 maa tired
127 chhoto worried
127 neighbor worried
129 doctor neutral
129 chhoto worried
133 chhoto tired
138 chhoto worried
138 bou worried
148 chhoto worried
153 bhai neutral
153 guest1 happy
153 guest2 happy
159 bhai happy
161 nwife worried
161 bhai neutral
168 bhai grumpy
172 chhoto tired
172 bou worried
177 chhoto sad
177 bou sad
184 chhoto sad
184 boy tired
188 chhoto sad
189 chhoto worried
193 chhoto surprised
196 neighbor worried
198 bhai tired
198 bou cry
200 bhai worried
202 bhai surprised
203 bhai cry
204 maa tired
204 bou cry
204 boy worried
204 bhai sad
209 boy worried
210 bhai cry
212 bhai sad
212 police grumpy
218 maa tired
218 bou cry
218 police neutral
222 maa cry
229 bou cry
234 maa cry
237 maa cry
239 bhai cry
245 boy worried
245 bou cry
245 bhai sad
245 guest1 sad
245 guest2 sad
250 maa sad
250 bou cry
250 bhai cry
254 maa sad
258 maa sad
261 maa cry
262 maa sad
262 bhai sad
269 maa sad
271 bhai worried
275 maa sad
275 boy neutral
275 bhai sad
278 boy happy
285 boy worried
287 boy sad
290 boy sad
291 maa cry
295 maa cry
295 boy worried
298 maa cry
304 maa cry
304 bhai cry
313 bhai cry
322 maa tired
322 boy neutral
322 bhai sad
327 maa tired
327 bhai sad
332 bhai cry
338 bhai cry
`);

export const INSERTS: Insert[] = [
  { u0: 1, u1: 2, kind: "scar" },
  { u0: 70, u1: 72, kind: "tinbox" },
  { u0: 94, u1: 97, kind: "phoneCall", a: "ছোট ভাই", b: "মিসড কল" },
  { u0: 149, u1: 152, kind: "phoneMsg", a: "ছোট ভাই" },
  { u0: 231, u1: 232, kind: "scar" },
  { u0: 281, u1: 284, kind: "notebook" },
  { u0: 332, u1: 334, kind: "contact", a: "ছোট ভাই" },
  { u0: 338, u1: 339, kind: "title" },
];

export type { Shot };
