import type { Emotion } from "../remotion/theme";

export type CharId =
  | "maa" | "chhoto" | "bhai" | "bou" | "boy" | "police" | "doctor" | "nwife"
  | "guest1" | "guest2" | "kidBhai" | "kidChhoto" | "neighbor";
export type Point = { x: number; y: number };
export type BgId = "morgue" | "courtyard" | "room" | "city" | "flat" | "road" | "ward" | "grave" | "bazaar";
export type Tone = "day" | "dusk" | "night" | "cold" | "dawn" | "flash" | "dark";
export type LookT = CharId | "cam" | "floor" | "up" | "away" | Point;
export type PoseName = "rest" | "phone" | "cover" | "hold" | "carry" | "wipe" | "point" | "clasp" | "reach" | "hammer" | "give";

export type CastEntry = {
  id: CharId;
  x: number;
  y: number;
  s?: number;
  look?: LookT;
  /** walk: starts at [x0,y0] and arrives at x,y between shot-progress a..b */
  from?: [number, number];
  t?: [number, number];
  pose?: PoseName | [number, PoseName][]; // keyed by shot progress 0..1
  hideLegs?: boolean;
  sit?: boolean; // lowers body (drawn behind a front prop)
  hold?: "phone" | "bag" | "cup" | "notebook" | "chadar" | "plate" | "umbrella";
  pedal?: boolean; // legs keep moving (cycling)
};

export type PropSpec = {
  k: "stretcher" | "bed" | "van" | "bicycle" | "truck" | "cup" | "sandals" | "plate" | "chadar" | "tinbox" | "bench" | "chair" | "sofa" | "tealight";
  x: number;
  y: number;
  s?: number;
  layer?: "back" | "front" | "both";
  a?: number; // arbitrary param
  b?: number;
  c?: string;
  move?: [number, number, number, number]; // x0 → x1 across shot progress, [x0,x1,p0,p1]
};

export type Shot = {
  u: number; // first unit
  bg: BgId;
  tone?: Tone;
  rain?: number; // 0..1.5
  cast: CastEntry[];
  props?: PropSpec[];
  cam: number[][]; // [cx,cy,z] evenly spread over the shot
  sepia?: boolean;
  split?: Shot; // right half (phone call) – this shot becomes the left half
  scroll?: number; // background scroll speed px/frame (road, city)
  flashAt?: number; // progress when lightning/crash flash happens
  note?: string;
  place?: string; // Bengali location / time chip shown at shot start
  vig?: number; // extra vignette 0..1
};

export type Insert = { u0: number; u1: number; kind: "scar" | "phoneCall" | "phoneMsg" | "tinbox" | "notebook" | "contact" | "title" | "time" | "tealess"; a?: string; b?: string };
export type SfxCue = { u: number; off?: number; n: string; v: number; len?: number; loopTo?: number };
export type EmoKey = [number, CharId, Emotion];
export type Unit = { i: number; text: string; para: number; quote: boolean; start: number; end: number; sf: number; ef: number; who?: CharId | "msg"; caption: boolean };
