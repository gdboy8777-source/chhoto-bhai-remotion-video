import React from "react";
import { Easing, interpolate } from "remotion";
import { C } from "./theme";
import type { PropSpec } from "../story/types";

const INK = C.ink;

const Wheel: React.FC<{ r: number; rot: number; spokes?: number }> = ({ r, rot, spokes = 10 }) => (
  <g>
    <circle r={r} fill="none" stroke={INK} strokeWidth={9} />
    <circle r={r - 4} fill="none" stroke="#8b8b94" strokeWidth={3} />
    <g transform={`rotate(${rot})`} stroke={INK} strokeWidth={2.5}>
      {Array.from({ length: spokes }).map((_, i) => (<line key={i} x1={0} y1={0} x2={Math.cos((i / spokes) * Math.PI * 2) * (r - 6)} y2={Math.sin((i / spokes) * Math.PI * 2) * (r - 6)} />))}
    </g>
    <circle r={7} fill="#e6c36c" stroke={INK} strokeWidth={3} />
  </g>
);

export const PropView: React.FC<{ spec: PropSpec; f: number; p: number; layer: "back" | "front" }> = ({ spec, f, p, layer }) => {
  const want = spec.layer ?? "back";
  const both = want === "both";
  if (!both && want !== layer) return null;
  let x = spec.x;
  if (spec.move) {
    const [x0, x1, p0, p1] = spec.move;
    x = interpolate(p, [p0, p1], [x0, x1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  }
  const s = spec.s ?? 1;
  const T = `translate(${x},${spec.y}) scale(${s})`;
  switch (spec.k) {
    case "stretcher":
      return (
        <g transform={T}>
          {[-190, 190].map((wx) => (<g key={wx}><path d={`M ${wx},-60 V -14`} stroke={INK} strokeWidth={9} /><circle cx={wx} cy={-8} r={14} fill="#444" stroke={INK} strokeWidth={5} /></g>))}
          <rect x={-250} y={-100} width={500} height={14} rx={5} fill="#aeb9bb" stroke={INK} strokeWidth={5} />
          <rect x={-250} y={-92} width={500} height={34} rx={5} fill="#c9d3d4" stroke={INK} strokeWidth={5} />
          <path d="M -230,-100 Q -232,-168 -190,-176 Q -150,-196 -108,-170 Q 40,-186 150,-150 Q 238,-130 236,-100 Z" fill="#f6f3ee" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M -150,-168 Q -60,-178 20,-160 M -100,-120 Q 20,-136 130,-112" stroke={INK} strokeWidth={3} opacity={0.3} fill="none" />
          <path d="M 60,-150 q 30,-4 50,6" stroke={INK} strokeWidth={3} opacity={0.2} fill="none" />
          {/* hand with the burn mark peeks out in front */}
          <g transform="translate(70,-84)">
            <rect x={-14} y={-6} width={28} height={64} rx={13} fill="#cf9d70" stroke={INK} strokeWidth={4} />
            <path d="M -8,16 q 7,-8 14,1 q 3,12 -5,17 q -12,4 -12,-8 Z" fill="#8e4a3c" stroke={INK} strokeWidth={2.4} />
            <circle cy={62} r={15} fill="#cf9d70" stroke={INK} strokeWidth={4} />
          </g>
        </g>
      );
    case "bed": {
      if (layer === "back" || both)
        if (layer === "back")
          return (
            <g transform={T}>
              <rect x={-250} y={-300} width={30} height={290} rx={6} fill="#8a8f94" stroke={INK} strokeWidth={5} />
              <rect x={-240} y={-130} width={470} height={80} rx={8} fill="#f6f3ee" stroke={INK} strokeWidth={5} />
              <rect x={-250} y={-60} width={480} height={20} fill="#8fb6d0" stroke={INK} strokeWidth={5} />
              <rect x={-236} y={-176} width={140} height={54} rx={24} fill="#fffaf0" stroke={INK} strokeWidth={5} />
              <rect x={200} y={-90} width={26} height={90} rx={5} fill="#8a8f94" stroke={INK} strokeWidth={5} />
            </g>
          );
      return (
        <g transform={T}>
          <path d="M -230,-150 Q -100,-165 40,-150 Q 150,-160 230,-146 L 230,20 L -230,20 Z" fill="#8fb6d0" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M -230,-100 H 230 M -230,-60 H 230" stroke="#fff" strokeWidth={4} opacity={0.5} />
          <path d="M -120,-156 q 60,40 140,2" stroke={INK} strokeWidth={4} fill="none" opacity={0.5} />
        </g>
      );
    }
    case "van": {
      const rot = f * 5;
      return (
        <g transform={T}>
          <g transform="translate(-300,-70)"><Wheel r={68} rot={rot} /></g>
          <g transform="translate(130,-60)"><Wheel r={58} rot={rot} /></g>
          <g transform="translate(260,-60)"><Wheel r={58} rot={rot} /></g>
          <path d="M -300,-70 L -240,-200 L -190,-200" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d="M -250,-210 H -170" stroke={INK} strokeWidth={9} strokeLinecap="round" />
          <rect x={-190} y={-150} width={540} height={26} rx={5} fill="#b58a56" stroke={INK} strokeWidth={5} />
          <path d="M -190,-137 H 350 M -190,-146 H 350" stroke={INK} strokeWidth={2.5} opacity={0.4} />
          {layer === "front" && (
            <g>
              <rect x={-150} y={-210} width={480} height={72} fill="#7a9a82" stroke={INK} strokeWidth={5} opacity={0.0} />
              <path d="M -150,-196 L 330,-196 L 340,-124 L -150,-124 Z" fill="#c9503f" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              <path d="M -130,-170 H 320" stroke="#f6c453" strokeWidth={6} />
            </g>
          )}
        </g>
      );
    }
    case "bicycle": {
      const rot = f * 9;
      return (
        <g transform={T}>
          <g transform="translate(-100,-70)"><Wheel r={70} rot={rot} spokes={12} /></g>
          <g transform="translate(110,-70)"><Wheel r={70} rot={rot} spokes={12} /></g>
          <path d="M -100,-70 L -30,-170 L 70,-170 L 110,-70 M -30,-170 L -10,-70 L 70,-170 M -10,-70 L -100,-70" stroke={INK} strokeWidth={9} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <path d="M 70,-170 L 56,-220 M 30,-224 H 90" stroke={INK} strokeWidth={9} strokeLinecap="round" />
          <rect x={-60} y={-190} width={64} height={18} rx={8} fill={INK} />
          <path d="M 110,-70 L 70,-170" stroke="#d9503f" strokeWidth={5} />
        </g>
      );
    }
    case "truck":
      return (
        <g transform={T}>
          <path d="M -700,-120 L -60,-90 L -60,10 L -700,10 Z" fill="url(#none)" opacity={0} />
          <path d={`M -80,-70 L -980,-300 L -980,150 L -80,60 Z`} fill="#fff7cf" opacity={0.28} />
          <rect x={-60} y={-220} width={420} height={230} rx={14} fill="#4f6a8f" stroke={INK} strokeWidth={6} />
          <rect x={-60} y={-220} width={150} height={150} rx={14} fill="#d9503f" stroke={INK} strokeWidth={6} />
          <rect x={-40} y={-200} width={110} height={70} fill="#cfe6f2" stroke={INK} strokeWidth={5} />
          <circle cx={-40} cy={-30} r={24} fill="#fffbd0" stroke={INK} strokeWidth={5} />
          <g transform="translate(20,20)"><Wheel r={50} rot={f * 12} /></g>
          <g transform="translate(260,20)"><Wheel r={50} rot={f * 12} /></g>
        </g>
      );
    case "cup": {
      const t = Math.max(0, Math.min(1, (p - (spec.a ?? 0.25)) / 0.25));
      const dy = t * t * 330;
      const landed = t >= 1;
      return (
        <g transform={T}>
          {landed && (<g><ellipse cx={0} cy={330 + 6} rx={60 + Math.min(40, (p - 0.5) * 220)} ry={10} fill="#b8743a" stroke={INK} strokeWidth={3} opacity={0.85} /><path d="M 30,320 l 20,-10 l -4,16 Z M -40,322 l -18,-12 l 4,18 Z" fill="#f2efe6" stroke={INK} strokeWidth={3} /></g>)}
          <g transform={`translate(0,${dy}) rotate(${t * 140})`}>
            <path d="M -18,-18 L 18,-18 L 13,18 L -13,18 Z" fill="#f2efe6" stroke={INK} strokeWidth={4} />
            <path d="M 18,-10 q 16,2 0,16" stroke={INK} strokeWidth={4} fill="none" />
            {!landed && t > 0.05 && <path d="M -14,-18 q -4,-34 -34,-40 M 10,-18 q 10,-30 36,-30" stroke="#b8743a" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.85} />}
          </g>
        </g>
      );
    }
    case "sandals":
      return (
        <g transform={T}>
          {[0, 1].map((i) => (<g key={i} transform={`translate(${i * 62},${i * 8}) rotate(${i ? -8 : 6})`}><path d="M -22,0 Q -26,-60 0,-66 Q 26,-60 22,0 Q 0,10 -22,0 Z" fill="#a3703f" stroke={INK} strokeWidth={4} /><path d="M -16,-44 Q 0,-36 16,-44" stroke={INK} strokeWidth={4} fill="none" /></g>))}
        </g>
      );
    case "plate":
      return (
        <g transform={T}>
          <ellipse cx={0} cy={0} rx={120} ry={22} fill="#d6c7a0" stroke={INK} strokeWidth={4} />
          <ellipse cx={0} cy={-10} rx={74} ry={16} fill="#e3e0d6" stroke={INK} strokeWidth={4} />
          <path d="M -44,-12 Q 0,-70 44,-12 Z" fill="#fffaf0" stroke={INK} strokeWidth={4} />
          {[0, 1, 2].map((i) => { const k = (f * 1.2 + i * 24) % 70; return <path key={i} d="M 0,0 q -8,-10 0,-20 q 8,-10 0,-20" transform={`translate(${-20 + i * 20},${-50 - k})`} stroke="#fff" strokeWidth={5} fill="none" opacity={1 - k / 70} strokeLinecap="round" />; })}
        </g>
      );
    case "chadar":
      return (
        <g transform={T}>
          <path d="M -200,0 L 200,0 L 190,-86 L -190,-86 Z" fill={spec.c ?? "#6fb3a8"} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M -200,-30 H 200 M -200,-60 H 200" stroke="#fff" strokeWidth={4} opacity={0.55} />
          {spec.a === 1 && (<g><path d="M -120,-60 l 40,-6 l 4,36 l -44,2 Z" fill="#c9876a" stroke={INK} strokeWidth={3} /><path d="M 60,-40 q 20,-10 40,2 l -4,24 l -34,-2 Z" fill="#7a8a96" stroke={INK} strokeWidth={3} /><path d="M 130,-80 l 22,10 M 20,-70 l 10,22" stroke={INK} strokeWidth={3} /></g>)}
        </g>
      );
    case "tinbox":
      return (
        <g transform={T}>
          <rect x={-90} y={-110} width={180} height={110} rx={8} fill="#8e99a3" stroke={INK} strokeWidth={5} />
          <path d="M -90,-76 H 90" stroke={INK} strokeWidth={4} opacity={0.6} />
          <rect x={-14} y={-92} width={28} height={30} rx={4} fill="#e6c36c" stroke={INK} strokeWidth={4} />
          <path d="M -60,-100 l 20,12 M 40,-30 l 16,10 M -70,-30 l 10,-12" stroke={INK} strokeWidth={3} opacity={0.4} />
          <rect x={-96} y={-130} width={192} height={28} rx={8} fill="#a3adb6" stroke={INK} strokeWidth={5} />
        </g>
      );
    case "bench":
      return (
        <g transform={T}>
          <rect x={-170} y={-100} width={340} height={22} rx={5} fill="#b58a56" stroke={INK} strokeWidth={5} />
          {[-140, 140].map((lx) => (<path key={lx} d={`M ${lx},-78 L ${lx + (lx < 0 ? -10 : 10)},0`} stroke={INK} strokeWidth={10} strokeLinecap="round" />))}
        </g>
      );
    case "chair":
      return (
        <g transform={T}>
          {layer === "back" ? (
            <g>
              <rect x={-60} y={-250} width={120} height={150} rx={10} fill="#a77a4a" stroke={INK} strokeWidth={5} />
              <path d="M -40,-230 V -120 M 0,-230 V -120 M 40,-230 V -120" stroke={INK} strokeWidth={3} opacity={0.5} />
              <path d="M -52,-100 L -62,0 M 52,-100 L 62,0" stroke={INK} strokeWidth={10} strokeLinecap="round" />
            </g>
          ) : (
            <rect x={-82} y={-104} width={164} height={26} rx={8} fill="#b58a56" stroke={INK} strokeWidth={5} />
          )}
        </g>
      );
    case "sofa":
      return (
        <g transform={T}>
          {layer === "back" ? (
            <g>
              <rect x={-250} y={-250} width={500} height={150} rx={26} fill="#8d4457" stroke={INK} strokeWidth={5} />
              <rect x={-270} y={-190} width={46} height={130} rx={18} fill="#a14f63" stroke={INK} strokeWidth={5} />
              <rect x={224} y={-190} width={46} height={130} rx={18} fill="#a14f63" stroke={INK} strokeWidth={5} />
            </g>
          ) : (
            <g>
              <rect x={-230} y={-120} width={460} height={100} rx={20} fill="#a14f63" stroke={INK} strokeWidth={5} />
              <path d="M 0,-118 V -22" stroke={INK} strokeWidth={4} opacity={0.5} />
              <rect x={-220} y={-24} width={30} height={26} fill={INK} /><rect x={190} y={-24} width={30} height={26} fill={INK} />
            </g>
          )}
        </g>
      );
    default:
      return null;
  }
};
