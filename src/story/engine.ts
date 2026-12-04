import { Easing, interpolate, random } from "remotion";
import { noise2D } from "@remotion/noise";
import { EMO_KEYS, SHOTS } from "./shots";
import { UNITS, unitAt } from "./units";
import type { CastEntry, CharId, LookT, Point, PoseName, Shot } from "./types";
import type { Emotion, MouthShape } from "../remotion/theme";

export const HEAD_CENTER = 405;
export const UPPER = 72;
export const FORE = 66;

// ───────── shot timing ─────────
export const SHOT_F0: number[] = SHOTS.map((s, i) => (i === 0 ? 0 : Math.max(0, UNITS[s.u].sf - 8)));
export const SHOT_F1: number[] = SHOTS.map((_, i) => (i === SHOTS.length - 1 ? 1e9 : SHOT_F0[i + 1]));

export function shotIndexAt(f: number): number {
  let lo = 0, hi = SHOTS.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (SHOT_F0[mid] <= f) lo = mid; else hi = mid - 1;
  }
  return lo;
}

export type Ctx = { f: number; si: number; shot: Shot; f0: number; f1: number; p: number; u: number };
export function ctxAt(f: number, lastFrame: number): Ctx {
  const si = shotIndexAt(f);
  const shot = SHOTS[si];
  const f0 = SHOT_F0[si];
  const f1 = Math.min(SHOT_F1[si], lastFrame);
  const p = Math.max(0, Math.min(1, (f - f0) / Math.max(1, f1 - f0)));
  return { f, si, shot, f0, f1, p, u: unitAt(f) };
}

// ───────── actor placement ─────────
export type ActorState = { x: number; y: number; scale: number; walk: number };
export function actorState(c: CastEntry, ctx: Ctx): ActorState {
  const s = c.s ?? 1;
  if (c.from && c.t) {
    const dur = ctx.f1 - ctx.f0;
    const a = ctx.f0 + c.t[0] * dur;
    const b = ctx.f0 + c.t[1] * dur;
    const t = interpolate(ctx.f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
    const moving = t > 0 && t < 1;
    return { x: c.from[0] + (c.x - c.from[0]) * t, y: c.from[1] + (c.y - c.from[1]) * t, scale: s, walk: moving ? ctx.f - a : 0 };
  }
  return { x: c.x, y: c.y, scale: s, walk: c.pedal ? ctx.f : 0 };
}
export const headOf = (c: CastEntry, ctx: Ctx): Point => {
  const st = actorState(c, ctx);
  return { x: st.x, y: st.y - HEAD_CENTER * st.scale };
};
export const headTopOf = (c: CastEntry, ctx: Ctx): Point => {
  const st = actorState(c, ctx);
  return { x: st.x, y: st.y - 548 * st.scale };
};

// ───────── emotion ─────────
export function emotionAt(id: CharId, f: number): Emotion {
  let e: Emotion = "neutral";
  for (const [u, who, em] of EMO_KEYS) {
    if (who !== id) continue;
    if (UNITS[u].sf - 4 <= f) e = em; else break;
  }
  return e;
}

// ───────── speech ─────────
export function speakerAt(f: number): { who: CharId | "msg" | undefined; u: number; active: boolean } {
  const u = unitAt(f);
  const un = UNITS[u];
  return { who: un.who, u, active: f >= un.sf && f <= un.ef };
}
export function mouthAt(id: CharId, f: number): { shape: MouthShape; speaking: boolean } {
  const s = speakerAt(f);
  if (s.who !== id || !s.active) return { shape: "closed", speaking: false };
  const un = UNITS[s.u];
  const idx = Math.floor((f - un.sf) / 3);
  // natural micro-pauses inside a long unit
  if (idx % 9 === 8) return { shape: "closed", speaking: true };
  const r = random(`${id}m${idx}`);
  const shape: MouthShape = r < 0.36 ? "A" : r < 0.55 ? "O" : r < 0.82 ? "E" : "teeth";
  return { shape, speaking: true };
}
export function speakEnv(id: CharId, f: number): number {
  const u = unitAt(f);
  for (const k of [u, u + 1]) {
    const un = UNITS[k];
    if (!un || un.who !== id) continue;
    if (f >= un.sf - 4 && f <= un.ef + 8) return Math.min(1, (f - (un.sf - 4)) / 8, (un.ef + 8 - f) / 10);
  }
  return 0;
}

// ───────── gaze ─────────
function resolve(me: CastEntry, t: LookT | undefined, ctx: Ctx): Point {
  const mp = headOf(me, ctx);
  if (!t || t === "cam") return { x: mp.x, y: mp.y };
  if (t === "floor") return { x: mp.x + 20, y: mp.y + 420 };
  if (t === "up") return { x: mp.x + 40, y: mp.y - 380 };
  if (t === "away") return { x: mp.x + (random(me.id + "aw") > 0.5 ? 1 : -1) * 520, y: mp.y + 40 };
  if (typeof t === "object") return t;
  const o = ctx.shot.cast.find((c) => c.id === t);
  return o ? headOf(o, ctx) : { x: mp.x, y: mp.y };
}
function aside(me: CastEntry, ctx: Ctx, seed: number, up: boolean): Point {
  const mp = headOf(me, ctx);
  const dir = random(`${me.id}-dir-${seed}`) > 0.5 ? 1 : -1;
  return up ? { x: mp.x + dir * 260, y: mp.y - 190 } : { x: mp.x + dir * 380, y: mp.y + 110 };
}
function nearest(me: CastEntry, ctx: Ctx): CastEntry | undefined {
  let best: CastEntry | undefined, bd = 1e9;
  for (const c of ctx.shot.cast) {
    if (c.id === me.id) continue;
    const d = Math.abs(c.x - me.x);
    if (d < bd) { bd = d; best = c; }
  }
  return best;
}
function rawTarget(me: CastEntry, ctx: Ctx): Point {
  const f = ctx.f;
  const sp = speakerAt(f);
  const un = UNITS[sp.u];
  const base: LookT | undefined = me.look ?? nearest(me, ctx)?.id;
  if (sp.who === me.id && sp.active) {
    const t = f - un.sf;
    if (t < 9) return aside(me, ctx, un.sf, true);
    const beat = Math.floor(f / 46);
    if (f % 46 < 8 && beat % 3 === 1 && un.ef - f > 14) return aside(me, ctx, beat, false);
    return resolve(me, base, ctx);
  }
  if (sp.who && sp.who !== "msg" && sp.who !== me.id && f >= un.sf - 7 && f <= un.ef + 6) {
    const spk = ctx.shot.cast.find((c) => c.id === sp.who);
    if (spk) {
      const beat = Math.floor(f / 52);
      const phase = (f + Math.floor(random(me.id) * 30)) % 52;
      if (phase < 9 && beat % 3 === 2 && f - un.sf > 20 && un.ef - f > 20) return aside(me, ctx, beat + 50, false);
      return headOf(spk, ctx);
    }
  }
  const phase = (f + Math.floor(random(me.id + "i") * 60)) % 118;
  if (phase < 10 && base !== "cam" && base !== "floor") return aside(me, ctx, Math.floor(f / 118), phase < 5);
  return resolve(me, base, ctx);
}
function smoothTarget(me: CastEntry, ctx: Ctx, n: number): Point {
  let sx = 0, sy = 0;
  for (let k = 0; k < n; k++) {
    const c2 = { ...ctx, f: Math.max(ctx.f0, ctx.f - k) };
    const p = rawTarget(me, c2);
    sx += p.x; sy += p.y;
  }
  return { x: sx / n, y: sy / n };
}
export type Gaze = { eyeX: number; eyeY: number; headX: number; headY: number };
export function gazeAt(me: CastEntry, ctx: Ctx): Gaze {
  const mp = headOf(me, ctx);
  const eye = smoothTarget(me, ctx, 4);
  const head = smoothTarget(me, ctx, 15);
  const norm = (p: Point) => ({ x: (p.x - mp.x) / (Math.abs(p.x - mp.x) + 240), y: (p.y - mp.y) / (Math.abs(p.y - mp.y) + 240) });
  const e = norm(eye), h = norm(head);
  const sx = (random(`${me.id}sx${Math.floor(ctx.f / 17)}`) - 0.5) * 0.12;
  const sy = (random(`${me.id}sy${Math.floor(ctx.f / 23)}`) - 0.5) * 0.1;
  return { eyeX: e.x + sx, eyeY: e.y + sy, headX: h.x, headY: h.y };
}
export function blinkAt(id: CharId, f: number): number {
  const P = 104;
  const k = Math.floor(f / P);
  const start = k * P + Math.floor(random(`${id}b${k}`) * 80);
  const d = f - start;
  if (d >= 0 && d < 6) return 1 - Math.abs(d - 2.5) / 3;
  return 0;
}

// ───────── arms ─────────
export type Arm = { a: number; b: number };
export type Arms = { L: Arm; R: Arm };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mixArm = (x: Arm, y: Arm, t: number): Arm => ({ a: lerp(x.a, y.a, t), b: lerp(x.b, y.b, t) });

function poseAt(c: CastEntry, p: number): PoseName {
  if (!c.pose) return "rest";
  if (typeof c.pose === "string") return c.pose;
  let cur: PoseName = "rest";
  for (const [t, n] of c.pose) if (p >= t) cur = n;
  return cur;
}
export function poseNow(c: CastEntry, ctx: Ctx): PoseName { return poseAt(c, ctx.p); }

export function armsAt(c: CastEntry, ctx: Ctx, hasCane: boolean): Arms {
  const f = ctx.f;
  const id = c.id;
  const env = speakEnv(id, f);
  const n1 = noise2D(id + "a1", f / 14, 0);
  const n2 = noise2D(id + "a2", f / 11, 3);
  const rest: Arms = { L: { a: 7, b: 3 }, R: { a: 7, b: 3 } };
  const talk: Arms = { L: { a: 10 + n2 * 4, b: 8 }, R: { a: 22 + n1 * 10, b: 62 + n2 * 38 } };
  let L = mixArm(rest.L, talk.L, env);
  let R = mixArm(rest.R, talk.R, env);
  if (hasCane) {
    L = { a: 22, b: 2 };
    R = mixArm({ a: 8, b: 4 }, { a: 28 + n1 * 8, b: 70 + n2 * 30 }, env);
  }
  const pose = poseAt(c, ctx.p);
  const sh = Math.sin(f / 2.6) * 0.5 + 0.5;
  const set = (l?: Arm, r?: Arm) => { if (l) L = l; if (r) R = r; };
  switch (pose) {
    case "phone": set(undefined, { a: 130 + n1 * 3, b: 50 }); break;
    case "cover": set({ a: 130 + sh * 3, b: 52 }, { a: 130 + sh * 3, b: 52 }); break;
    case "hold": set({ a: 38 + n1 * 3, b: 48 }, { a: 38 + n2 * 3, b: 48 }); break;
    case "carry": set(undefined, { a: 14, b: 4 }); break;
    case "wipe": set(undefined, { a: 138, b: 28 + sh * 36 }); break;
    case "point": R = mixArm(R, { a: 78, b: 8 }, 1); break;
    case "clasp": set({ a: 30, b: 70 }, { a: 30, b: 70 }); break;
    case "reach": R = { a: 70, b: 20 }; break;
    case "hammer": R = { a: 150 + Math.sin(f / 3) * 14, b: 20 + (Math.sin(f / 3) * 0.5 + 0.5) * 40 }; break;
    case "give": R = { a: 80, b: 6 }; break;
    default: break;
  }
  return { L, R };
}
export const SHOULDER = { x: 50, y: -287 };
export function handLocal(side: "L" | "R", arm: Arm): Point {
  const s = side === "L" ? -1 : 1;
  const t1 = (arm.a * Math.PI) / 180;
  const t2 = ((arm.a + arm.b) * Math.PI) / 180;
  const ex = s * SHOULDER.x + s * Math.sin(t1) * UPPER;
  const ey = SHOULDER.y + Math.cos(t1) * UPPER;
  return { x: ex + s * Math.sin(t2) * FORE, y: ey + Math.cos(t2) * FORE };
}

// ───────── handheld camera ─────────
export function handheld(f: number, intensity: number, kick: number) {
  const t = f / 30;
  const i = intensity;
  const dx = (noise2D("hx", t * 0.55, 0) * 11 + noise2D("hx2", t * 1.9, 5) * 4.5) * i;
  const dy = (noise2D("hy", t * 0.6, 1) * 9 + noise2D("hy2", t * 2.3, 7) * 3.5) * i;
  const rot = (noise2D("hr", t * 0.45, 2) * 0.55 + noise2D("hr2", t * 1.7, 9) * 0.18) * i;
  const zoom = 1 + (noise2D("hz", t * 0.35, 3) * 0.006 + Math.sin(t * 1.3) * 0.0025) * i;
  let kx = 0, ky = 0, kr = 0;
  if (kick >= 0 && kick < 26) {
    const d = Math.exp(-kick / 6) * Math.sin(kick * 1.7) * i;
    kx = d * 14; ky = d * 9; kr = d * 0.7;
  }
  return { dx: dx + kx, dy: dy + ky, rot: rot + kr, zoom };
}
