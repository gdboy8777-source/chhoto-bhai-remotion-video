import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { noise2D } from "@remotion/noise";
import Character, { NAMES } from "./Character";
import { BG } from "./Backgrounds";
import { PropView } from "./Props";
import { InsertView } from "./Inserts";
import { C, FPS, H, W } from "./theme";
import { FONT } from "./fonts";
import { INSERTS } from "../story/shots";
import { DURATION, UNITS, unitAt } from "../story/units";
import { Ctx, actorState, ctxAt, handheld, headTopOf } from "../story/engine";
import type { Point, Shot } from "../story/types";
import "./fonts";

export type StoryProps = { audioSrc?: string; handheld: number; boil: boolean; grain: boolean; bubbles: boolean; captions: boolean };
export const defaultStoryProps: StoryProps = { handheld: 1, boil: true, grain: true, bubbles: true, captions: true };

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

function camAt(cam: number[][], p: number) {
  if (cam.length === 1) return { cx: cam[0][0], cy: cam[0][1], z: cam[0][2] };
  const seg = Math.min(cam.length - 2, Math.floor(p * (cam.length - 1)));
  const lp = p * (cam.length - 1) - seg;
  const t = Easing.inOut(Easing.quad)(clamp(lp, 0, 1));
  const a = cam[seg], b = cam[seg + 1];
  return { cx: a[0] + (b[0] - a[0]) * t, cy: a[1] + (b[1] - a[1]) * t, z: a[2] + (b[2] - a[2]) * t };
}

const TONE: Record<string, string> = {
  day: "rgba(255,230,190,0.05)",
  dusk: "rgba(255,150,80,0.20)",
  night: "rgba(24,34,96,0.30)",
  cold: "rgba(120,160,200,0.20)",
  dawn: "rgba(255,190,170,0.16)",
  flash: "rgba(255,255,255,0)",
  dark: "rgba(8,6,20,0.50)",
};

const FrontLayer: React.FC<{ f: number }> = ({ f }) => {
  const sway = Math.sin(f / 38) * 2.5;
  return (
    <g opacity={0.95}>
      <g transform="translate(40,1050)">
        <path d="M -60,0 L 60,0 L 46,150 L -46,150 Z" fill="#6b3e3a" stroke={C.ink} strokeWidth={6} />
        <rect x={-70} y={-14} width={140} height={26} rx={8} fill="#7e4a42" stroke={C.ink} strokeWidth={6} />
        <g transform={`rotate(${sway},0,-10)`}>
          {[-40, -18, 0, 20, 42].map((a, i) => (<path key={i} d={`M 0,-10 Q ${a * 2.2},-110 ${a * 3.4},-${150 + (i % 2) * 40}`} stroke={C.ink} strokeWidth={5} fill="none" />))}
          {[-40, -18, 0, 20, 42].map((a, i) => (<ellipse key={i} cx={a * 3.4} cy={-150 - (i % 2) * 40} rx={34} ry={64} fill={i % 2 ? "#4a6b45" : "#5f8352"} stroke={C.ink} strokeWidth={5} transform={`rotate(${a * 1.1},${a * 3.4},${-150 - (i % 2) * 40})`} />))}
        </g>
      </g>
    </g>
  );
};

type Box = { x: number; y: number; w: number; h: number };

const StageView: React.FC<{ shot: Shot; ctx: Ctx; box: Box; p: StoryProps; front: boolean; kick: number; fadeIn: number }> = ({ shot, ctx, box, p, front, kick, fadeIn }) => {
  const f = ctx.f;
  const c2: Ctx = { ...ctx, shot };
  const base = camAt(shot.cam, ctx.p);
  const hd = handheld(f, p.handheld * (shot.bg === "road" ? 1.6 : 1), kick);
  const z = base.z * hd.zoom;
  const Bg = BG[shot.bg];
  const layerTransform = (depth: number) => {
    const zd = 1 + (z - 1) * depth;
    const cxd = box.w / 2 + (base.cx - box.w / 2) * depth;
    const cyd = box.h / 2 + (base.cy - box.h / 2) * depth;
    return `translate(${box.w / 2 + hd.dx}px, ${box.h / 2 + hd.dy}px) rotate(${hd.rot}deg) scale(${zd}) translate(${-cxd}px, ${-cyd}px)`;
  };
  const project = (pt: Point): Point => {
    const r = (hd.rot * Math.PI) / 180;
    const x = (pt.x - base.cx) * z, y = (pt.y - base.cy) * z;
    return { x: box.w / 2 + hd.dx + x * Math.cos(r) - y * Math.sin(r), y: box.h / 2 + hd.dy + x * Math.sin(r) + y * Math.cos(r) };
  };
  const order = [...shot.cast].sort((a, b) => actorState(a, c2).y - actorState(b, c2).y);
  const boilId = `boil-${Math.floor(f / 3) % 3}`;
  const svg = (children: React.ReactNode) => (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>{children}</svg>
  );
  const flashP = shot.flashAt !== undefined ? ctx.p - shot.flashAt : -1;
  const flash = shot.bg === "road" && flashP >= 0 && flashP < 0.1 ? Math.max(0, 1 - flashP * 14) : 0;
  const propsT = shot.props ?? [];
  const bubbleUnit = UNITS[unitAt(f)];
  const speaker = bubbleUnit.who && bubbleUnit.who !== "msg" ? shot.cast.find((c) => c.id === bubbleUnit.who) : undefined;
  const showBubble = p.bubbles && speaker && f >= bubbleUnit.sf - 3 && f <= bubbleUnit.ef + 12;

  return (
    <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, overflow: "hidden", background: "#120d1c" }}>
      <div style={{ position: "absolute", inset: 0, filter: shot.sepia ? "sepia(0.6) saturate(0.85) contrast(1.02)" : undefined, opacity: fadeIn }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: layerTransform(1) }}>
          {svg(
            <>
              <Bg f={f} tone={shot.tone ?? "day"} rain={shot.rain ?? 0} scroll={shot.scroll ?? 0} />
              {propsT.map((pr, i) => (<g key={`b${i}`}>{pr.k === "bicycle" && pr.a ? <g transform={`rotate(${pr.a},${pr.x},${pr.y - 70})`}><PropView spec={pr} f={f} p={ctx.p} layer="back" /></g> : <PropView spec={pr} f={f} p={ctx.p} layer="back" />}</g>))}
              <g filter={p.boil ? `url(#${boilId})` : undefined}>
                {order.map((c) => (<Character key={c.id} c={c} ctx={c2} />))}
              </g>
              {propsT.map((pr, i) => (<PropView key={`f${i}`} spec={pr} f={f} p={ctx.p} layer="front" />))}
              {flash > 0 && <rect x={-400} y={-300} width={2720} height={1600} fill="#fff" opacity={flash * 0.9} />}
            </>
          )}
        </div>
        {front && (
          <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: layerTransform(1.45), pointerEvents: "none" }}>
            {svg(<FrontLayer f={f} />)}
          </div>
        )}
        <div style={{ position: "absolute", inset: 0, background: TONE[shot.tone ?? "day"], mixBlendMode: "multiply" }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 45%, rgba(25,12,40,${0.38 + (shot.vig ?? 0)}) 100%)` }} />
      </div>
      {showBubble && speaker && (
        <Bubble f={f} unit={bubbleUnit} who={speaker.id} head={project(headTopOf(speaker, c2))} box={box} />
      )}
    </div>
  );
};

const Bubble: React.FC<{ f: number; unit: (typeof UNITS)[number]; who: keyof typeof NAMES; head: Point; box: Box }> = ({ f, unit, who, head, box }) => {
  const narrow = box.w < 1000;
  const appear = unit.sf - 3;
  const vanish = unit.ef + 12;
  const text = unit.text;
  const chars = [...text].length;
  const fs = narrow ? 36 : 46;
  const w = clamp(chars * (fs * 0.63) + 110, 300, narrow ? 600 : 760);
  const lines = Math.ceil((chars * (fs * 0.6)) / (w - 80));
  const h = lines * (fs * 1.4) + 48;
  const half = w / 2;
  const cx = clamp(head.x, 30 + half, box.w - 30 - half);
  const bottom = clamp(head.y - 30, h + 60, box.h - 120);
  const tailBase = clamp(head.x - (cx - half), 56, w - 56);
  const off = clamp(head.x - (cx - half) - tailBase, -70, 70);
  const pop = spring({ frame: f - appear, fps: FPS, config: { damping: 11, stiffness: 190, mass: 0.6 } });
  const out = interpolate(f, [unit.ef + 2, vanish], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  const scale = (0.45 + pop * 0.55) * (0.92 + out * 0.08);
  const wob = noise2D("bub" + unit.i, f / 22, 0) * 0.9;
  const words = text.split(" ");
  const prog = interpolate(f, [unit.sf, unit.sf + (unit.ef - unit.sf) * 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shown = Math.ceil(prog * words.length);
  const nm = NAMES[who];
  return (
    <div style={{ position: "absolute", left: cx - half, bottom: box.h - bottom, width: w, opacity: out, transform: `rotate(${wob}deg) scale(${scale})`, transformOrigin: `${tailBase + off}px calc(100% + 38px)` }}>
      <div style={{ position: "relative", boxSizing: "border-box", minHeight: h, padding: "20px 30px 22px", background: C.paper, border: `5px solid ${C.ink}`, borderRadius: 38, boxShadow: "7px 9px 0 rgba(43,29,51,0.22)", fontFamily: FONT, fontWeight: 600, fontSize: fs, lineHeight: 1.34, color: C.ink, textAlign: "center" }}>
        <div style={{ position: "absolute", top: -24, left: 24, padding: "2px 18px 4px", background: nm.color, color: "#fff", border: `4px solid ${C.ink}`, borderRadius: 999, fontSize: 26, fontWeight: 700, lineHeight: 1.3 }}>{nm.name}</div>
        {words.map((wd, k) => (<span key={k} style={{ visibility: k < shown ? "visible" : "hidden" }}>{wd}{k < words.length - 1 ? " " : ""}</span>))}
      </div>
      <svg width={52} height={46} viewBox="0 0 52 46" style={{ position: "absolute", left: tailBase - 26, top: "calc(100% - 7px)", overflow: "visible" }}>
        <path d={`M 4,0 L ${26 + off},40 L 48,0`} fill={C.paper} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
        <rect x={7} y={-4} width={38} height={8} fill={C.paper} />
      </svg>
    </div>
  );
};

const Caption: React.FC<{ f: number }> = ({ f }) => {
  const u = UNITS[unitAt(f)];
  if (!u.caption) return null;
  const appear = u.sf - 3, vanish = u.ef + 10;
  if (f < appear || f > vanish) return null;
  if (u.i >= 338) return null;
  const pop = spring({ frame: f - appear, fps: FPS, config: { damping: 14, stiffness: 170, mass: 0.6 } });
  const out = interpolate(f, [u.ef, vanish], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const words = u.text.replace(/[“”]/g, "").split(" ");
  const prog = interpolate(f, [u.sf, u.sf + (u.ef - u.sf) * 0.82], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shown = Math.ceil(prog * words.length);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 44, display: "flex", justifyContent: "center", opacity: out, transform: `translateY(${(1 - pop) * 30}px)` }}>
      <div style={{ maxWidth: 1560, boxSizing: "border-box", padding: "14px 40px 18px", background: "rgba(255,250,240,0.96)", border: `5px solid ${C.ink}`, borderRadius: 34, boxShadow: "7px 9px 0 rgba(43,29,51,0.25)", fontFamily: FONT, fontWeight: 600, fontSize: 48, lineHeight: 1.32, color: C.ink, textAlign: "center" }}>
        {words.map((wd, k) => (<span key={k} style={{ visibility: k < shown ? "visible" : "hidden" }}>{wd}{k < words.length - 1 ? " " : ""}</span>))}
      </div>
    </div>
  );
};

const PlaceChip: React.FC<{ text: string; f: number; f0: number }> = ({ text, f, f0 }) => {
  const t = f - (f0 + 10);
  if (t < 0 || t > 120) return null;
  const pop = spring({ frame: t, fps: FPS, config: { damping: 13, stiffness: 160, mass: 0.6 } });
  const out = interpolate(t, [96, 120], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 48, top: 44, opacity: out, transform: `translateX(${(1 - pop) * -300}px) rotate(-1.2deg)`, padding: "6px 28px 10px", background: "#e6c36c", border: `5px solid ${C.ink}`, borderRadius: 18, boxShadow: "6px 7px 0 rgba(43,29,51,0.25)", fontFamily: FONT, fontWeight: 700, fontSize: 40, color: C.ink }}>
      {text}
    </div>
  );
};

export const Story: React.FC<Partial<StoryProps>> = (props) => {
  const p = { ...defaultStoryProps, ...props };
  const f = useCurrentFrame();
  const ctx = ctxAt(f, DURATION);
  const shot = ctx.shot;
  const fadeIn = interpolate(f - ctx.f0, [0, 7], [0.15, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fade = interpolate(f, [0, 12], [0, 1], { extrapolateRight: "clamp" }) * interpolate(f, [DURATION - 50, DURATION - 2], [1, 0], { extrapolateLeft: "clamp" });
  const kick = shot.flashAt !== undefined ? Math.round((ctx.p - shot.flashAt) * (ctx.f1 - ctx.f0)) : -1;
  const boilId = `boil-${Math.floor(f / 3) % 3}`;
  void boilId;

  return (
    <AbsoluteFill style={{ background: "#120d1c", overflow: "hidden" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          {[0, 1, 2].map((s) => (
            <filter key={s} id={`boil-${s}`} x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.018 0.022" numOctaves={2} seed={s * 7 + 3} result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale={4.2} xChannelSelector="R" yChannelSelector="G" />
            </filter>
          ))}
          <filter id="grain-f" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(f / 2) % 9} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
      </svg>
      {p.audioSrc && <Audio src={p.audioSrc} />}
      <AbsoluteFill style={{ opacity: fade }}>
        {shot.split ? (
          <>
            <StageView shot={shot} ctx={ctx} box={{ x: 0, y: 0, w: 956, h: H }} p={p} front={false} kick={kick} fadeIn={fadeIn} />
            <StageView shot={shot.split} ctx={ctx} box={{ x: 964, y: 0, w: 956, h: H }} p={p} front={false} kick={kick} fadeIn={fadeIn} />
            <div style={{ position: "absolute", left: 954, top: 0, width: 12, height: H, background: C.ink }} />
          </>
        ) : (
          <StageView shot={shot} ctx={ctx} box={{ x: 0, y: 0, w: W, h: H }} p={p} front={shot.bg === "room" || shot.bg === "courtyard"} kick={kick} fadeIn={fadeIn} />
        )}
        {p.grain && (
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.09, mixBlendMode: "multiply", pointerEvents: "none" }}>
            <rect width={W} height={H} filter="url(#grain-f)" />
          </svg>
        )}
        {INSERTS.map((ins, i) => (<InsertView key={i} ins={ins} f={f} />))}
        {p.captions && <Caption f={f} />}
        {shot.place && <PlaceChip text={shot.place} f={f} f0={ctx.f0} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
