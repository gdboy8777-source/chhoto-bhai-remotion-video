import React from "react";
import { noise2D } from "@remotion/noise";
import type { CastEntry, CharId } from "../story/types";
import { C, EMOTIONS, Emotion } from "./theme";
import {
  Arm, Ctx, FORE, HEAD_CENTER, UPPER, actorState, armsAt, blinkAt, emotionAt, gazeAt, handLocal, mouthAt, poseNow, speakEnv,
} from "../story/engine";

type Look = {
  skin: string;
  headwear: "scarf" | "hair" | "cap" | "longhair" | "topi";
  cloth: string; // scarf or hair colour
  hairBack?: string;
  top: string;
  topLight: string;
  bottom: "lungi" | "dress" | "saree" | "pants" | "shorts" | "uniform";
  bottomColor: string;
  hem: string;
  brow: string;
  glasses?: boolean;
  wrinkles?: boolean;
  lashes?: boolean;
  flower?: boolean;
  moustache?: boolean;
  forearm: "sleeve" | "skin";
  cane?: boolean;
  coat?: boolean;
  scar?: boolean;
  headScale?: number;
  stubble?: boolean;
  shoe?: string;
};

export const NAMES: Record<CharId, { name: string; color: string }> = {
  maa: { name: "মা", color: "#6c7fa6" },
  chhoto: { name: "ছোট ভাই", color: "#c0643a" },
  bhai: { name: "আমি", color: "#3d6fa3" },
  bou: { name: "ছোট ভাইয়ের বউ", color: "#a14f63" },
  boy: { name: "পোলাডা", color: "#e0a93a" },
  police: { name: "পুলিশ", color: "#7a7448" },
  doctor: { name: "ডাক্তার", color: "#4c9a96" },
  nwife: { name: "আমার বউ", color: "#7e5aa0" },
  guest1: { name: "মেহমান", color: "#6b8d5a" },
  guest2: { name: "মেহমান", color: "#b86b7a" },
  kidBhai: { name: "আমি", color: "#3d6fa3" },
  kidChhoto: { name: "ছোট ভাই", color: "#c0643a" },
  neighbor: { name: "প্রতিবেশী", color: "#7f9a55" },
};

export const LOOKS: Record<CharId, Look> = {
  maa: {
    skin: "#d9b28d", headwear: "scarf", cloth: "#ebe6da", hairBack: "#a39ca6", top: "#ebe6da", topLight: "#7f9fc2",
    bottom: "saree", bottomColor: "#e2dccf", hem: "#6f93b8", brow: "#8b8591", wrinkles: true, forearm: "sleeve", cane: true,
  },
  chhoto: {
    skin: "#cf9d70", headwear: "hair", cloth: "#2b1d33", top: "#c0643a", topLight: "#e49a6e", bottom: "lungi",
    bottomColor: "#4f7d55", hem: "#e8d9b8", brow: C.ink, forearm: "skin", scar: true, stubble: true,
  },
  bhai: {
    skin: "#d8a678", headwear: "hair", cloth: "#2b1d33", top: "#8fb2d6", topLight: "#b9d1e8", bottom: "pants",
    bottomColor: "#3a3f57", hem: "#2b1d33", brow: C.ink, forearm: "sleeve", shoe: "#2b1d33",
  },
  bou: {
    skin: "#e0b48c", headwear: "scarf", cloth: "#c9545a", top: "#a14f63", topLight: "#d79aa9", bottom: "saree",
    bottomColor: "#8d4457", hem: "#f0cf8a", brow: C.ink, lashes: true, forearm: "sleeve",
  },
  boy: {
    skin: "#d2a176", headwear: "hair", cloth: "#2b1d33", top: "#e0a93a", topLight: "#f2cf74", bottom: "shorts",
    bottomColor: "#3b5b8c", hem: "#3b5b8c", brow: C.ink, forearm: "sleeve", headScale: 1.2,
  },
  police: {
    skin: "#c99a70", headwear: "cap", cloth: "#6b6a3c", top: "#b8ae78", topLight: "#d2c993", bottom: "uniform",
    bottomColor: "#4a4a3a", hem: "#2b1d33", brow: C.ink, moustache: true, forearm: "sleeve", shoe: "#2b1d33",
  },
  doctor: {
    skin: "#d6a982", headwear: "hair", cloth: "#2b1d33", top: "#f6f3ee", topLight: "#ffffff", bottom: "pants",
    bottomColor: "#4a5a72", hem: "#2b1d33", brow: C.ink, glasses: true, coat: true, forearm: "sleeve", shoe: "#2b1d33",
  },
  nwife: {
    skin: "#ecc6a0", headwear: "longhair", cloth: "#2b1d33", top: "#7e5aa0", topLight: "#b496cf", bottom: "dress",
    bottomColor: "#6b4a8c", hem: "#f4dca0", brow: C.ink, lashes: true, forearm: "sleeve",
  },
  guest1: {
    skin: "#c99a70", headwear: "topi", cloth: "#f3efe4", top: "#efe9d8", topLight: "#ffffff", bottom: "pants",
    bottomColor: "#efe9d8", hem: "#2b1d33", brow: "#8b8591", moustache: true, wrinkles: true, forearm: "sleeve", shoe: "#5a4636",
  },
  guest2: {
    skin: "#e0b48c", headwear: "scarf", cloth: "#b86b7a", top: "#b86b7a", topLight: "#e0a0ac", bottom: "saree",
    bottomColor: "#a55a69", hem: "#f0cf8a", brow: C.ink, lashes: true, forearm: "sleeve",
  },
  kidBhai: {
    skin: "#d8a678", headwear: "hair", cloth: "#2b1d33", top: "#8fb2d6", topLight: "#b9d1e8", bottom: "shorts",
    bottomColor: "#3a3f57", hem: "#3a3f57", brow: C.ink, forearm: "sleeve", headScale: 1.2,
  },
  kidChhoto: {
    skin: "#cf9d70", headwear: "hair", cloth: "#2b1d33", top: "#c0643a", topLight: "#e49a6e", bottom: "shorts",
    bottomColor: "#4f7d55", hem: "#4f7d55", brow: C.ink, forearm: "sleeve", headScale: 1.25,
  },
  neighbor: {
    skin: "#bf8e62", headwear: "hair", cloth: "#2b1d33", top: "#7f9a55", topLight: "#a9bf7c", bottom: "lungi",
    bottomColor: "#3b5b8c", hem: "#e8d9b8", brow: C.ink, moustache: true, forearm: "sleeve", stubble: true,
  },
};

const INK = C.ink;
const SW = 5;

function blendEmotion(id: CharId, f: number) {
  const n = 7;
  const acc = { browY: 0, browAngle: 0, lid: 0, blush: 0 };
  for (let k = 0; k < n; k++) {
    const e = EMOTIONS[emotionAt(id, f - k * 2)];
    acc.browY += e.browY / n; acc.browAngle += e.browAngle / n; acc.lid += e.lid / n; acc.blush += e.blush / n;
  }
  return acc;
}
const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
};

const Seg: React.FC<{ len: number; color: string }> = ({ len, color }) => (
  <rect x={-6.5} y={-6} width={13} height={len + 8} rx={6.5} fill={color} stroke={INK} strokeWidth={4} />
);

const ArmShape: React.FC<{ side: "L" | "R"; arm: Arm; look: Look }> = ({ side, arm, look }) => {
  const s = side === "L" ? -1 : 1;
  return (
    <g transform={`translate(${s * 50},-287) rotate(${-s * arm.a})`}>
      <g transform={`translate(0,${UPPER}) rotate(${-s * arm.b})`}>
        <Seg len={FORE} color={look.forearm === "skin" ? look.skin : look.top} />
        {look.scar && side === "R" && (
          <path d={`M -5,${FORE - 24} q 6,-6 11,1 q 2,9 -4,13 q -9,3 -9,-6 Z`} fill="#8e4a3c" stroke={INK} strokeWidth={2.2} opacity={0.95} />
        )}
        <circle cy={FORE + 2} r={11.5} fill={look.skin} stroke={INK} strokeWidth={4} />
      </g>
      <Seg len={UPPER} color={look.top} />
    </g>
  );
};

const Eye: React.FC<{ id: CharId; side: -1 | 1; look: Look; lid: number; px: number; py: number }> = ({ id, side, look, lid, px, py }) => {
  const rx = 19, ry = 22;
  const L = Math.max(-0.2, Math.min(1, lid));
  const lidY = -ry + 2 * ry * L;
  const clip = `eye-${id}-${side}`;
  return (
    <g transform={`translate(${side * 40},-2)`}>
      <clipPath id={clip}><ellipse rx={rx} ry={ry} /></clipPath>
      <ellipse rx={rx} ry={ry} fill="#fffdf6" />
      <g clipPath={`url(#${clip})`}>
        <circle cx={px} cy={py} r={11.5} fill={INK} />
        <circle cx={px + 3.5} cy={py - 4.5} r={3.6} fill="#fff" />
        {L > 0.01 && <rect x={-rx - 3} y={-ry - 3} width={rx * 2 + 6} height={lidY + ry + 3} fill={look.skin} />}
      </g>
      <ellipse rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={4} />
      {L > 0.04 && <path d={`M ${-rx},${lidY} Q 0,${lidY + 3} ${rx},${lidY}`} stroke={INK} strokeWidth={4} fill="none" />}
      {look.lashes && <path d={`M ${side * 16},-15 l ${side * 10},-8 M ${side * 19},-8 l ${side * 10},-3`} stroke={INK} strokeWidth={3.5} strokeLinecap="round" />}
      {look.glasses && <circle r={29} fill="rgba(255,255,255,0.18)" stroke={INK} strokeWidth={3.5} />}
    </g>
  );
};

const Mouth: React.FC<{ shape: string; speaking: boolean; rest: string }> = ({ shape, speaking, rest }) => {
  const dark = "#5a2330";
  const line = { stroke: INK, strokeWidth: 4.5, fill: "none", strokeLinecap: "round" as const };
  if (!speaking) {
    if (rest === "smile") return <path d="M -24,-2 Q 0,22 24,-2" {...line} />;
    if (rest === "frown") return <path d="M -17,9 Q 0,-5 17,9" {...line} />;
    if (rest === "o") return <ellipse rx={10} ry={13} fill={dark} stroke={INK} strokeWidth={4} />;
    return <path d="M -14,3 Q 0,6 14,3" {...line} />;
  }
  switch (shape) {
    case "A":
      return (<g><ellipse rx={17} ry={15} fill={dark} stroke={INK} strokeWidth={4} /><ellipse cy={8} rx={10} ry={5} fill="#e0707f" /></g>);
    case "O":
      return <ellipse rx={10} ry={12} fill={dark} stroke={INK} strokeWidth={4} />;
    case "E":
      return <path d="M -22,0 Q 0,14 22,0 Q 0,-4 -22,0 Z" fill={dark} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
    case "teeth":
      return (<g><path d="M -21,-2 Q 0,18 21,-2 Q 0,-6 -21,-2 Z" fill={dark} stroke={INK} strokeWidth={4} strokeLinejoin="round" /><path d="M -15,-1 Q 0,-4 15,-1 L 13,4 Q 0,2 -13,4 Z" fill="#fffdf6" /></g>);
    default:
      return <path d="M -13,2 Q 0,8 13,2" {...line} />;
  }
};

const Head: React.FC<{ c: CastEntry; look: Look; ctx: Ctx }> = ({ c, look, ctx }) => {
  const id = c.id;
  const f = ctx.f;
  const g = gazeAt(c, ctx);
  const em = blendEmotion(id, f);
  const emotion: Emotion = emotionAt(id, f);
  const rest = EMOTIONS[emotion].mouth;
  const m = mouthAt(id, f);
  const blink = blinkAt(id, f);
  const lid = em.lid + blink * (1 - em.lid);
  const env = speakEnv(id, f);
  const turn = g.headX * 0.9;
  const fx = turn * 30;
  const fy = g.headY * 10;
  const droop = emotion === "cry" ? 7 : emotion === "sad" ? 4 : 0;
  const tilt =
    g.headX * 2.5 + noise2D(id + "t", f / 40, 0) * 1.8 +
    (emotion === "worried" ? 3 : emotion === "tired" ? -3 : emotion === "sad" || emotion === "cry" ? -5 : 0) +
    Math.sin(f / 5.5) * 1.6 * env;
  const bob = Math.sin(f / 4.3) * 2.2 * env + droop + (emotion === "cry" ? Math.sin(f / 2.2) * 2.2 : 0);
  const px = g.eyeX * 8.5;
  const py = g.eyeY * 9;
  const RX = 104, RY = 110;
  const holeCx = fx * 0.35;
  const crying = emotion === "cry";
  const sad = emotion === "sad";

  return (
    <g transform={`translate(0,${-HEAD_CENTER}) scale(${look.headScale ?? 1}) translate(0,${HEAD_CENTER}) translate(${turn * 8},${-HEAD_CENTER + bob}) rotate(${tilt},0,100)`}>
      {look.hairBack && <circle cx={-92} cy={-98} r={38} fill={look.hairBack} stroke={INK} strokeWidth={SW} />}
      {look.headwear === "longhair" && (
        <path d="M -108,-40 C -150,40 -140,150 -96,190 L -40,150 L 40,150 L 96,190 C 140,150 150,40 108,-40 Z" fill={look.cloth} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      )}
      {(look.headwear === "hair" || look.headwear === "cap" || look.headwear === "topi") && (
        <g>
          <circle cx={-RX + 2} cy={10} r={19} fill={look.skin} stroke={INK} strokeWidth={SW} />
          <circle cx={RX - 2} cy={10} r={19} fill={look.skin} stroke={INK} strokeWidth={SW} />
          <path d={`M ${-RX},10 q 8,-2 10,8 M ${RX},10 q -8,-2 -10,8`} stroke={INK} strokeWidth={3} fill="none" />
        </g>
      )}
      <clipPath id={`head-${id}`}><ellipse rx={RX} ry={RY} /></clipPath>
      <ellipse rx={RX} ry={RY} fill={look.skin} />
      <g clipPath={`url(#head-${id})`}>
        <ellipse rx={RX} ry={RY} fill={shade(look.skin, -34)} opacity={0.5} />
        <ellipse cx={15} cy={-8} rx={RX} ry={RY} fill={look.skin} />
        {look.stubble && <path d="M -80,60 Q 0,150 80,60 Q 60,110 0,118 Q -60,110 -80,60 Z" fill={INK} opacity={0.16} />}
      </g>
      <ellipse rx={RX} ry={RY} fill="none" stroke={INK} strokeWidth={SW} />

      <g transform={`translate(${fx},${fy})`}>
        <circle cx={-62} cy={38} r={20} fill={C.blush} opacity={em.blush} />
        <circle cx={62} cy={38} r={20} fill={C.blush} opacity={em.blush} />
        {look.wrinkles && (
          <g stroke={INK} strokeWidth={2.5} opacity={0.55} fill="none" strokeLinecap="round">
            <path d="M -48,-72 Q 0,-82 48,-72" />
            <path d="M -40,-62 Q 0,-70 40,-62" />
            <path d="M -66,-8 l -14,-6 M -66,2 l -16,2" />
            <path d="M 66,-8 l 14,-6 M 66,2 l 16,2" />
            <path d="M -34,60 q -6,12 0,24 M 34,60 q 6,12 0,24" />
          </g>
        )}
        <Eye id={id} side={-1} look={look} lid={lid} px={px} py={py} />
        <Eye id={id} side={1} look={look} lid={lid} px={px} py={py} />
        {look.glasses && <path d="M -11,-4 Q 0,-12 11,-4" stroke={INK} strokeWidth={3.5} fill="none" />}
        {(crying || sad) &&
          [-1, 1].map((sd) => {
            const t = crying ? ((f * 1.7 + (sd > 0 ? 20 : 0)) % 60) / 60 : ((f * 0.8 + (sd > 0 ? 30 : 0)) % 110) / 110;
            const len = crying ? 78 : 50;
            return (
              <g key={sd}>
                {crying && <path d={`M ${sd * 44},20 Q ${sd * 50},${40} ${sd * 46},${20 + len * t}`} stroke="#8fd0f0" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.85} />}
                <ellipse cx={sd * 46} cy={22 + len * t} rx={6.5} ry={9.5} fill="#bfe6fb" stroke={INK} strokeWidth={2.5} opacity={Math.min(1, (1 - t) * 1.6)} />
              </g>
            );
          })}
        <g transform={`translate(-40,${-46 + em.browY}) rotate(${-em.browAngle})`}>
          <path d="M -19,2 Q 0,-8 19,0" stroke={look.brow} strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
        <g transform={`translate(40,${-46 + em.browY}) rotate(${em.browAngle})`}>
          <path d="M -19,0 Q 0,-8 19,2" stroke={look.brow} strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
        <path d={`M ${turn * 4},12 Q ${turn * 4 - 9},32 ${turn * 4 + 5},34`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        {look.moustache && (
          <path d="M -30,52 Q -14,40 0,48 Q 14,40 30,52 Q 14,58 0,53 Q -14,58 -30,52 Z" fill={look.cloth === "#2b1d33" ? INK : look.brow} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        )}
        <g transform={`translate(0,${66 + (crying ? Math.sin(f / 2) * 2 : 0)})`}>
          <Mouth shape={m.shape} speaking={m.speaking || (crying && Math.floor(f / 8) % 3 !== 2)} rest={rest} />
        </g>
      </g>

      {look.headwear === "scarf" ? (
        <g>
          <path
            fillRule="evenodd" fill={look.cloth} stroke={INK} strokeWidth={SW} strokeLinejoin="round"
            d={`M -122,-6 C -134,-100 -70,-146 0,-146 C 70,-146 134,-100 122,-6 L 130,108 Q 104,142 56,132 L -56,132 Q -104,142 -130,108 Z
                M ${holeCx - 90},4 a 90,100 0 1,0 180,0 a 90,100 0 1,0 -180,0 Z`}
          />
          <path d="M -108,-76 Q -60,-120 -8,-126" stroke="#fff" strokeWidth={5} opacity={0.2} fill="none" strokeLinecap="round" />
          {look.flower && (
            <g transform="translate(-84,-92)">
              {[0, 72, 144, 216, 288].map((a) => (<ellipse key={a} cx={0} cy={-13} rx={8} ry={12} fill="#ffd45e" stroke={INK} strokeWidth={3} transform={`rotate(${a})`} />))}
              <circle r={7} fill="#d9503f" stroke={INK} strokeWidth={3} />
            </g>
          )}
        </g>
      ) : (
        <g>
          <path
            clipPath={`url(#head-${id})`}
            d="M -120,-20 C -124,-134 124,-134 120,-20 C 104,-66 70,-84 30,-72 C 6,-96 -40,-80 -64,-62 C -86,-50 -104,-38 -120,-20 Z"
            fill={look.headwear === "topi" ? look.skin : look.cloth} stroke={INK} strokeWidth={SW} strokeLinejoin="round"
          />
          <path d="M -60,-100 Q -10,-122 40,-104" stroke="#fff" strokeWidth={5} opacity={0.28} fill="none" strokeLinecap="round" />
          {look.headwear === "cap" && (
            <g>
              <path d="M -112,-48 C -112,-150 112,-150 112,-48 Q 0,-66 -112,-48 Z" fill={look.cloth} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
              <path d="M -118,-46 Q 0,-70 118,-46 L 124,-30 Q 0,-52 -124,-30 Z" fill={shade(look.cloth, -30)} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              <path d="M -30,-118 l 30,-18 l 30,18 l -30,20 Z" fill="#e6c36c" stroke={INK} strokeWidth={3} />
            </g>
          )}
          {look.headwear === "topi" && (
            <g>
              <path d="M -92,-62 C -96,-140 96,-140 92,-62 Q 0,-84 -92,-62 Z" fill="#f6f2e8" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
              <path d="M -70,-88 q 20,-6 40,0 M -20,-100 q 20,-6 40,0 M 30,-88 q 20,-6 36,0" stroke={INK} strokeWidth={2.5} fill="none" opacity={0.5} />
            </g>
          )}
        </g>
      )}
    </g>
  );
};

const Phone: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`}>
    <rect x={-10} y={-26} width={20} height={44} rx={5} fill="#2b2f45" stroke={INK} strokeWidth={3.5} />
    <rect x={-6} y={-21} width={12} height={32} rx={2} fill="#9fd6f2" />
  </g>
);

const Character: React.FC<{ c: CastEntry; ctx: Ctx }> = ({ c, ctx }) => {
  const id = c.id;
  const f = ctx.f;
  const st = actorState(c, ctx);
  const look = LOOKS[id];
  const arms = armsAt(c, ctx, !!look.cane);
  const seed = id.length * 7;
  const breathe = 1 + Math.sin(f / 21 + seed) * 0.013;
  const sway = Math.sin(f / 67 + seed) * 3 + noise2D(id + "w", f / 50, 2) * 2;
  const stride = st.walk ? Math.sin(st.walk * 0.42) : 0;
  const bob = st.walk && !c.pedal ? Math.abs(stride) * -7 : 0;
  const pose = poseNow(c, ctx);
  const hL = handLocal("L", arms.L);
  const hR = handLocal("R", arms.R);
  const b = look.bottom;
  const longSkirt = b === "saree" || b === "dress";
  const hemY = b === "lungi" ? -48 : -52;
  const phoneUp = pose === "phone";

  const legColor = b === "pants" || b === "uniform" ? look.bottomColor : look.skin;
  const shoe = look.shoe ?? INK;

  const renderArms = (
    <g>
      <ArmShape side="L" arm={arms.L} look={look} />
      <ArmShape side="R" arm={arms.R} look={look} />
    </g>
  );
  const clipLegs = c.hideLegs;

  return (
    <g transform={`translate(${st.x},${st.y}) scale(${st.scale})`}>
      <ellipse cx={0} cy={6} rx={92} ry={15} fill={C.shadow} />
      <g transform={`translate(${sway},${bob})`}>
        {!clipLegs &&
          [-1, 1].map((s) => {
            const swing = stride * 18 * s;
            const lift = st.walk ? Math.max(0, stride * s) * 12 : 0;
            return (
              <g key={s} transform={`translate(${s * 24 + swing},${-lift})`}>
                <rect x={-6.5} y={-70} width={13} height={64} rx={5} fill={look.skin} stroke={INK} strokeWidth={4} />
                {(b === "pants" || b === "uniform") && <rect x={-9} y={-76} width={18} height={70} rx={5} fill={legColor} stroke={INK} strokeWidth={4} />}
                {b === "shorts" && <rect x={-9} y={-80} width={18} height={46} rx={5} fill={look.bottomColor} stroke={INK} strokeWidth={4} />}
                <path d="M -17,-4 Q -17,-17 -2,-15 Q 14,-14 19,-5 Q 20,3 12,3 L -13,3 Q -18,3 -17,-4 Z" fill={shoe} />
              </g>
            );
          })}

        {look.cane && (
          <g>
            <path d={`M ${hL.x},${hL.y} L ${hL.x - 6},0`} stroke={INK} strokeWidth={11} strokeLinecap="round" />
            <path d={`M ${hL.x},${hL.y} L ${hL.x - 6},0`} stroke="#b07a45" strokeWidth={5} strokeLinecap="round" />
          </g>
        )}

        {b === "lungi" ? (
          <g>
            <defs>
              <pattern id={`chk-${id}`} width={26} height={26} patternUnits="userSpaceOnUse">
                <rect width={26} height={26} fill={look.bottomColor} />
                <rect width={13} height={26} fill="#fff" opacity={0.2} />
                <rect width={26} height={13} fill="#fff" opacity={0.2} />
              </pattern>
            </defs>
            <path d="M -50,-158 L 50,-158 L 62,-48 L -62,-48 Z" fill={`url(#chk-${id})`} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            <path d="M -61,-58 L 61,-58 L 62,-48 L -62,-48 Z" fill={look.hem} stroke={INK} strokeWidth={3} />
          </g>
        ) : longSkirt ? (
          <g>
            <path d={`M -50,-162 Q -76,-100 -84,${hemY} L 84,${hemY} Q 76,-100 50,-162 Z`} fill={look.bottomColor} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            <path d={`M -83,${hemY - 10} L 83,${hemY - 10} L 84,${hemY} L -84,${hemY} Z`} fill={look.hem} stroke={INK} strokeWidth={3} />
          </g>
        ) : (
          <g>
            <path d="M -50,-162 L 50,-162 L 54,-96 L -54,-96 Z" fill={look.bottomColor} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            <path d="M -50,-162 H 50" stroke="#e6c36c" strokeWidth={5} opacity={0.8} />
            <path d="M 0,-160 V -96" stroke={INK} strokeWidth={3} opacity={0.4} />
          </g>
        )}

        <g transform={`translate(0,-150) scale(1,${breathe}) translate(0,150)`}>
          <clipPath id={`torso-${id}`}><path d="M -54,-285 Q 0,-308 54,-285 L 48,-148 L -48,-148 Z" /></clipPath>
          <path d="M -54,-285 Q 0,-308 54,-285 L 48,-148 L -48,-148 Z" fill={look.top} />
          <g clipPath={`url(#torso-${id})`}>
            <rect x={-60} y={-300} width={34} height={160} fill={shade(look.top, -30)} opacity={0.4} />
            {b === "saree" && <path d="M -54,-290 L -18,-290 L 56,-170 L 56,-140 L 10,-140 Z" fill={look.topLight} opacity={0.75} />}
            {b === "dress" && <path d="M -30,-290 L 30,-290 L 22,-250 L -22,-250 Z" fill={look.topLight} opacity={0.55} />}
            {(b === "lungi" || b === "pants" || b === "shorts") && !look.coat && (
              <g>
                <path d="M 0,-296 L 0,-148" stroke={INK} strokeWidth={3} opacity={0.5} />
                <circle cx={9} cy={-250} r={3} fill={INK} />
                <circle cx={9} cy={-214} r={3} fill={INK} />
                <circle cx={9} cy={-178} r={3} fill={INK} />
              </g>
            )}
            {look.coat && (
              <g>
                <path d="M 0,-296 L 0,-148" stroke={INK} strokeWidth={3} opacity={0.5} />
                <path d="M -28,-296 L 0,-240 L 28,-296" stroke={INK} strokeWidth={3} fill="#8fc0d8" opacity={0.9} />
                <path d="M -26,-292 q -6,52 20,60 M 26,-292 q 6,52 -20,60" stroke="#3a3f57" strokeWidth={4} fill="none" />
                <circle cx={-6} cy={-232} r={7} fill="#cfd5dc" stroke="#3a3f57" strokeWidth={3} />
              </g>
            )}
            {b === "uniform" && (
              <g>
                <path d="M 0,-296 L 0,-148" stroke={INK} strokeWidth={3} opacity={0.5} />
                <rect x={14} y={-262} width={22} height={18} rx={3} fill="#e6c36c" stroke={INK} strokeWidth={2.5} />
                <rect x={-38} y={-232} width={26} height={24} rx={3} fill={look.topLight} stroke={INK} strokeWidth={2.5} />
                <path d="M -54,-210 H 54" stroke="#4a3a2c" strokeWidth={8} />
              </g>
            )}
          </g>
          <path d="M -54,-285 Q 0,-308 54,-285 L 48,-148 L -48,-148 Z" fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        </g>

        <rect x={-15} y={-312} width={30} height={30} fill={look.skin} stroke={INK} strokeWidth={4} />
        <rect x={-11} y={-314} width={22} height={10} fill={look.skin} />

        {pose !== "wipe" && renderArms}
        <Head c={c} look={look} ctx={ctx} />
        {pose === "wipe" && renderArms}

        {phoneUp && <Phone x={hR.x - 3} y={hR.y - 4} rot={8} />}
        {c.hold === "bag" && (
          <g transform={`translate(${hR.x},${hR.y}) rotate(${Math.sin(f / 9) * 3})`}>
            <path d="M -14,4 L 14,4 L 20,58 L -20,58 Z" fill="#b8956a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <path d="M -8,4 Q 0,-14 8,4" stroke={INK} strokeWidth={4} fill="none" />
          </g>
        )}
        {c.hold === "notebook" && (
          <g transform={`translate(${(hL.x + hR.x) / 2},${(hL.y + hR.y) / 2 - 10}) rotate(-8)`}>
            <rect x={-26} y={-34} width={52} height={64} rx={4} fill="#fffaf0" stroke={INK} strokeWidth={4} />
            <path d="M -16,-18 H 16 M -16,-6 H 16 M -16,6 H 10" stroke={INK} strokeWidth={2.5} opacity={0.5} />
          </g>
        )}
        {c.hold === "chadar" && (
          <g transform={`translate(${hR.x},${hR.y})`}>
            <rect x={-30} y={-12} width={60} height={42} rx={6} fill="#6fb3a8" stroke={INK} strokeWidth={4} />
            <path d="M -30,6 H 30 M -30,18 H 30" stroke="#fff" strokeWidth={3} opacity={0.6} />
          </g>
        )}
        {c.hold === "cup" && (
          <g transform={`translate(${hR.x},${hR.y - 8})`}>
            <path d="M -14,-14 L 14,-14 L 10,14 L -10,14 Z" fill="#f2efe6" stroke={INK} strokeWidth={3.5} />
            <path d="M 14,-8 q 14,2 0,14" stroke={INK} strokeWidth={3.5} fill="none" />
            <path d="M -6,-22 q -6,-10 0,-18 M 4,-22 q -6,-10 0,-18" stroke="#fff" strokeWidth={3} opacity={0.7} fill="none" />
          </g>
        )}
        {c.hold === "plate" && (
          <g transform={`translate(${(hL.x + hR.x) / 2},${(hL.y + hR.y) / 2})`}>
            <ellipse rx={44} ry={9} fill="#d9d4c8" stroke={INK} strokeWidth={3.5} />
            <path d="M -26,-2 Q 0,-30 26,-2 Z" fill="#fffaf0" stroke={INK} strokeWidth={3} />
          </g>
        )}
        {c.hold === "umbrella" && (
          <g transform={`translate(${hR.x},${hR.y})`}>
            <path d="M 0,40 V -120" stroke={INK} strokeWidth={6} strokeLinecap="round" />
            <path d="M -130,-110 Q 0,-210 130,-110 Q 90,-130 65,-110 Q 32,-130 0,-110 Q -32,-130 -65,-110 Q -90,-130 -130,-110 Z" fill="#3d6fa3" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          </g>
        )}
        {look.stubble === undefined && null}
        {id === "chhoto" && ctx.f > 0 && ctx.shot.rain && ctx.shot.rain > 0.8 &&
          [0, 1, 2].map((i) => {
            const t = ((f * 2.4 + i * 23) % 70) / 70;
            return <ellipse key={i} cx={-40 + i * 38} cy={hemY + 8 + t * 56} rx={3.5} ry={5.5} fill="#8fb4e8" opacity={(1 - t) * 0.9} />;
          })}
      </g>
    </g>
  );
};

export default Character;
