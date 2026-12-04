import React from "react";
import { random } from "remotion";
import { C } from "./theme";
import type { BgId, Tone } from "../story/types";

const INK = C.ink;
export type BgProps = { f: number; tone: Tone; rain: number; scroll: number };

export const Rain: React.FC<{ f: number; x: number; y: number; w: number; h: number; n: number; speed: number; opacity?: number }> = ({ f, x, y, w, h, n, speed, opacity = 0.6 }) => (
  <g opacity={opacity} stroke="#cfe0ff" strokeWidth={2.5} strokeLinecap="round">
    {Array.from({ length: n }).map((_, i) => {
      const rx = x + random(`rx${i}`) * w;
      const off = random(`ry${i}`) * h;
      const sp = speed * (0.8 + random(`rs${i}`) * 0.5);
      const ry = y + ((f * sp + off) % (h + 40)) - 20;
      return <line key={i} x1={rx} y1={ry} x2={rx - 6} y2={ry + 22} />;
    })}
  </g>
);

const sky = (tone: Tone): [string, string] =>
  tone === "night" || tone === "dark" ? ["#10162f", "#2a3763"]
  : tone === "dusk" ? ["#e98a6a", "#f7d08a"]
  : tone === "dawn" ? ["#8e9cc4", "#f2c8a8"]
  : tone === "cold" ? ["#8aa0b0", "#c9d6d8"]
  : ["#8fc6e4", "#f4ecd0"];

const Cloud: React.FC<{ x: number; y: number; s: number; f: number; sp: number; c?: string }> = ({ x, y, s, f, sp, c = "#fff" }) => {
  const px = ((x + f * sp + 600) % 3000) - 600;
  return (
    <g transform={`translate(${px},${y}) scale(${s})`} opacity={0.92}>
      <path d="M -90,30 Q -100,-10 -50,-14 Q -40,-60 10,-44 Q 50,-70 80,-30 Q 130,-30 120,30 Z" fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
};

const Floor: React.FC<{ top: number; c1: string; c2: string; plank?: boolean }> = ({ top, c1, c2, plank = true }) => (
  <g>
    <defs>
      <linearGradient id={`fl-${c1.slice(1)}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient>
    </defs>
    <rect x={-400} y={top} width={2720} height={900} fill={`url(#fl-${c1.slice(1)})`} />
    {plank && (
      <g stroke={INK} strokeOpacity={0.14} strokeWidth={3}>
        {[top + 60, top + 130, top + 220, top + 330, top + 460, top + 600].map((y) => (<line key={y} x1={-400} x2={2320} y1={y} y2={y} />))}
        {[-300, 100, 480, 800, 1100, 1400, 1760, 2200].map((x, i) => (<line key={x} x1={960 + (x - 960) * 0.55} y1={top} x2={x * 1.1 - 100} y2={top + 680} opacity={i % 2 ? 0.7 : 1} />))}
      </g>
    )}
    <line x1={-400} x2={2320} y1={top} y2={top} stroke={INK} strokeWidth={6} />
  </g>
);

const WinFrame: React.FC<{ x: number; y: number; w: number; h: number; f: number; tone: Tone; rain: number; id: string }> = ({ x, y, w, h, f, tone, rain, id }) => {
  const [a, b] = sky(tone);
  return (
    <g>
      <defs>
        <linearGradient id={`wg-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
        <clipPath id={`wc-${id}`}><rect x={x} y={y} width={w} height={h} /></clipPath>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#wg-${id})`} />
      <g clipPath={`url(#wc-${id})`}>
        <path d={`M ${x},${y + h} L ${x + 50},${y + h - 120} L ${x + 110},${y + h} Z`} fill="#101833" opacity={0.6} />
        <path d={`M ${x + w - 130},${y + h} L ${x + w - 40},${y + h - 150} L ${x + w},${y + h} Z`} fill="#101833" opacity={0.45} />
        {rain > 0 && <Rain f={f} x={x} y={y} w={w} h={h} n={Math.round(26 * rain)} speed={14} opacity={0.75} />}
      </g>
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={8} />
      <path d={`M ${x + w / 2},${y} V ${y + h} M ${x},${y + h / 2} H ${x + w}`} stroke={INK} strokeWidth={7} />
      <rect x={x - 14} y={y + h} width={w + 28} height={16} rx={4} fill="#a88259" stroke={INK} strokeWidth={5} />
    </g>
  );
};

// ───────────── village room (style-pack room, re-dressed) ─────────────
const Room: React.FC<BgProps> = ({ f, tone, rain }) => {
  const night = tone === "night" || tone === "dark";
  const flicker = 1 + Math.sin(f / 5.5) * 0.04 + Math.sin(f / 2.3) * 0.02;
  return (
    <g>
      <rect x={-400} y={-300} width={2720} height={1000} fill={night ? "#cfc0aa" : C.wall} />
      <rect x={-400} y={650} width={2720} height={50} fill={C.wallShade} />
      <Floor top={700} c1="#c19463" c2="#8f6540" />
      <WinFrame x={1010} y={130} w={280} h={290} f={f} tone={tone} rain={rain} id="room" />
      {/* bed */}
      <rect x={56} y={420} width={34} height={410} rx={6} fill="#8a5a38" stroke={INK} strokeWidth={5} />
      <rect x={80} y={560} width={400} height={84} rx={8} fill="#f1e7da" stroke={INK} strokeWidth={5} />
      <rect x={80} y={640} width={400} height={26} fill="#c9876a" stroke={INK} strokeWidth={5} />
      <rect x={112} y={512} width={120} height={50} rx={22} fill="#fffaf0" stroke={INK} strokeWidth={5} />
      <rect x={452} y={620} width={26} height={210} rx={5} fill="#8a5a38" stroke={INK} strokeWidth={5} />
      {/* wall decor */}
      <rect x={640} y={150} width={150} height={190} rx={6} fill="#f6efe2" stroke={INK} strokeWidth={5} />
      <rect x={660} y={174} width={110} height={100} fill="#9bb57a" stroke={INK} strokeWidth={4} />
      <path d="M 660,274 L 700,220 L 730,252 L 748,232 L 770,274 Z" fill="#6b8d5a" />
      <circle cx={738} cy={198} r={12} fill="#f6c453" />
      <rect x={1420} y={170} width={120} height={160} rx={4} fill="#fffaf0" stroke={INK} strokeWidth={5} />
      <rect x={1420} y={170} width={120} height={36} fill="#d9503f" stroke={INK} strokeWidth={5} />
      <g fill={INK} opacity={0.45}>{Array.from({ length: 12 }).map((_, i) => (<rect key={i} x={1434 + (i % 4) * 26} y={222 + Math.floor(i / 4) * 30} width={14} height={14} rx={3} />))}</g>
      {/* lantern */}
      <path d="M 860,250 H 900 M 880,250 V 285" stroke={INK} strokeWidth={5} />
      <path d="M 866,285 H 894 L 900,340 H 860 Z" fill="#ffd98a" stroke={INK} strokeWidth={5} />
      <circle cx={880} cy={316} r={22 * flicker} fill="#fff3c4" opacity={0.7} />
      <rect x={858} y={338} width={44} height={10} rx={3} fill={INK} />
      {/* closed door */}
      <rect x={1608} y={218} width={244} height={482} fill="#4b3a3e" stroke={INK} strokeWidth={6} />
      <rect x={1620} y={230} width={220} height={470} fill="#6e8f86" stroke={INK} strokeWidth={5} />
      <rect x={1638} y={256} width={184} height={190} rx={6} fill="#5d7e76" stroke={INK} strokeWidth={4} />
      <rect x={1638} y={470} width={184} height={190} rx={6} fill="#5d7e76" stroke={INK} strokeWidth={4} />
      <circle cx={1650} cy={470} r={9} fill="#e6c36c" stroke={INK} strokeWidth={3} />
      {night && (
        <defs><radialGradient id="lampg-r"><stop offset="0" stopColor={C.lamp} stopOpacity={0.55} /><stop offset="0.5" stopColor={C.lamp} stopOpacity={0.16} /><stop offset="1" stopColor={C.lamp} stopOpacity={0} /></radialGradient></defs>
      )}
      {night && <circle cx={880} cy={340} r={780 * flicker} fill="url(#lampg-r)" />}
    </g>
  );
};

// ───────────── morgue / identification room ─────────────
const Morgue: React.FC<BgProps> = ({ f, rain }) => {
  const tube = 1 + (random(`tube${Math.floor(f / 3)}`) > 0.93 ? -0.35 : 0);
  return (
    <g>
      <rect x={-400} y={-300} width={2720} height={1000} fill="#cfdad5" />
      <rect x={-400} y={430} width={2720} height={270} fill="#9db8b2" />
      <g stroke={INK} strokeOpacity={0.18} strokeWidth={3}>
        {Array.from({ length: 24 }).map((_, i) => (<line key={i} x1={-400 + i * 120} x2={-400 + i * 120} y1={430} y2={700} />))}
        {[490, 550, 610, 660].map((y) => (<line key={y} x1={-400} x2={2320} y1={y} y2={y} />))}
      </g>
      <line x1={-400} x2={2320} y1={430} y2={430} stroke={INK} strokeWidth={6} />
      <Floor top={700} c1="#a8aaa6" c2="#7d807d" plank={false} />
      <g stroke={INK} strokeOpacity={0.14} strokeWidth={3}>
        {Array.from({ length: 14 }).map((_, i) => (<line key={i} x1={-400} x2={2320} y1={730 + i * i * 2.4 + i * 26} y2={730 + i * i * 2.4 + i * 26} />))}
        {Array.from({ length: 16 }).map((_, i) => (<line key={i} x1={960 + (i - 8) * 130} y1={700} x2={960 + (i - 8) * 330} y2={1300} />))}
      </g>
      {/* high window with rain */}
      <WinFrame x={300} y={120} w={240} h={200} f={f} tone="cold" rain={Math.max(rain, 0.6)} id="morg" />
      {/* clock */}
      <circle cx={960} cy={190} r={52} fill="#fffaf0" stroke={INK} strokeWidth={6} />
      <path d={`M 960,190 L 960,${190 - 34}`} stroke={INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${(f / 30) * 6},960,190)`} />
      <path d="M 960,190 L 982,200" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      {/* sign + notice board */}
      <rect x={1240} y={150} width={300} height={160} rx={6} fill="#f6efe2" stroke={INK} strokeWidth={5} />
      <g stroke={INK} strokeWidth={4} opacity={0.4}><path d="M 1262,186 H 1518 M 1262,216 H 1480 M 1262,246 H 1500 M 1262,276 H 1450" /></g>
      <rect x={1270} y={168} width={90} height={10} fill="#d9503f" />
      {/* steel cabinet */}
      <rect x={1480} y={350} width={330} height={350} fill="#aeb9bb" stroke={INK} strokeWidth={6} />
      {[0, 1, 2].map((i) => (<g key={i}><rect x={1498 + i * 104} y={370} width={96} height={312} fill="#c6d0d1" stroke={INK} strokeWidth={4} /><rect x={1530 + i * 104} y={520} width={32} height={10} rx={4} fill={INK} /></g>))}
      {/* door left */}
      <rect x={50} y={250} width={190} height={450} fill="#4d5c63" stroke={INK} strokeWidth={6} />
      <rect x={90} y={290} width={110} height={120} fill="#9fc4cf" stroke={INK} strokeWidth={5} />
      {/* ceiling tubes */}
      {[560, 1260].map((x) => (
        <g key={x}>
          <rect x={x} y={-20} width={280} height={22} rx={8} fill="#f5fbff" stroke={INK} strokeWidth={5} opacity={tube} />
          <path d={`M ${x},2 L ${x - 120},700 L ${x + 400},700 L ${x + 280},2 Z`} fill="#dff3ff" opacity={0.12 * tube} />
        </g>
      ))}
    </g>
  );
};

// ───────────── village courtyard ─────────────
const Courtyard: React.FC<BgProps> = ({ f, tone }) => {
  const [a, b] = sky(tone);
  const sway = Math.sin(f / 38) * 3;
  const hen = (x0: number, seed: number) => {
    const peck = Math.max(0, Math.sin(f / 6 + seed)) * 14;
    const x = x0 + Math.sin(f / 70 + seed) * 70;
    const dir = Math.cos(f / 70 + seed) > 0 ? 1 : -1;
    return (
      <g transform={`translate(${x},${840 + seed * 6}) scale(${dir},1)`} key={seed}>
        <ellipse cx={0} cy={4} rx={36} ry={8} fill={C.shadow} />
        <path d={`M -34,-30 Q -40,-70 -10,-64 Q 24,-70 30,-40 L 40,${-58 + peck} L 46,${-46 + peck} L 34,${-34 + peck / 2} Q 20,-6 -14,-8 Q -34,-12 -34,-30 Z`} fill={seed % 2 ? "#e9d6b0" : "#b8573a"} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d="M 12,-66 q 6,-14 12,-4 q 6,-10 8,2" fill="#d9503f" stroke={INK} strokeWidth={3} />
        <circle cx={22} cy={-52} r={3.5} fill={INK} />
        <path d="M -8,-8 V 12 M 8,-8 V 12" stroke={INK} strokeWidth={4} />
      </g>
    );
  };
  return (
    <g>
      <defs><linearGradient id="csky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect x={-400} y={-300} width={2720} height={940} fill="url(#csky)" />
      <Cloud x={200} y={150} s={1.2} f={f} sp={0.25} c={tone === "dusk" ? "#ffd9b8" : "#fff"} />
      <Cloud x={1100} y={90} s={0.9} f={f} sp={0.18} c={tone === "dusk" ? "#ffd9b8" : "#fff"} />
      <Cloud x={1700} y={210} s={1.4} f={f} sp={0.3} c={tone === "dusk" ? "#ffd9b8" : "#fff"} />
      {/* tree line */}
      <g fill="#5f8a56" stroke={INK} strokeWidth={5}>
        {[0, 220, 470, 760, 1000, 1280, 1520, 1800, 2050].map((x, i) => (<ellipse key={x} cx={x} cy={600} rx={150 + (i % 3) * 30} ry={90 + (i % 2) * 30} fill={i % 2 ? "#4f7a4a" : "#5f8a56"} />))}
      </g>
      <rect x={-400} y={620} width={2720} height={900} fill="#c9a678" />
      <path d="M 700,1100 Q 840,800 960,640 L 1060,640 Q 1100,820 1320,1100 Z" fill="#dcc08e" stroke={INK} strokeWidth={4} opacity={0.9} />
      <line x1={-400} x2={2320} y1={640} y2={640} stroke={INK} strokeWidth={6} />
      {/* house */}
      <g>
        <rect x={60} y={330} width={620} height={320} fill="#dcb892" stroke={INK} strokeWidth={6} />
        <path d="M 20,340 L 160,190 L 600,190 L 720,340 Z" fill="#8b99a2" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {Array.from({ length: 9 }).map((_, i) => (<line key={i} x1={160 + i * 50 - i * 2} y1={190} x2={80 + i * 74} y2={340} stroke={INK} strokeWidth={3} opacity={0.4} />))}
        <rect x={300} y={400} width={140} height={250} fill="#3a2a2c" stroke={INK} strokeWidth={5} />
        <rect x={110} y={420} width={120} height={110} fill="#9fc3cf" stroke={INK} strokeWidth={5} />
        <path d="M 170,420 V 530 M 110,475 H 230" stroke={INK} strokeWidth={4} />
        <rect x={470} y={430} width={170} height={120} fill="#c9a07a" stroke={INK} strokeWidth={4} opacity={0.6} />
        {[96, 640].map((x) => (<rect key={x} x={x - 12} y={340} width={24} height={310} fill="#8a5a38" stroke={INK} strokeWidth={5} />))}
      </g>
      {/* fence */}
      <g stroke={INK} strokeWidth={5} fill="#b58a56">
        {Array.from({ length: 14 }).map((_, i) => (<rect key={i} x={760 + i * 70} y={560} width={28} height={110} rx={6} />))}
        <rect x={760} y={590} width={950} height={14} /><rect x={760} y={636} width={950} height={14} />
      </g>
      {/* banana trees */}
      {[1580, 1780].map((x, i) => (
        <g key={x} transform={`translate(${x},660) rotate(${sway * (i ? -1 : 1)},0,0)`}>
          <path d="M -14,0 L -10,-300 L 10,-300 L 14,0 Z" fill="#9ab36a" stroke={INK} strokeWidth={5} />
          {[-70, -35, 0, 35, 70].map((a, k) => (<ellipse key={k} cx={a * 1.9} cy={-310 - Math.abs(a) * -0.2} rx={30} ry={110} fill={k % 2 ? "#4a7a46" : "#5f9a52"} stroke={INK} strokeWidth={5} transform={`rotate(${a},0,-300)`} />))}
        </g>
      ))}
      {/* hen coop */}
      <g transform="translate(1340,640)">
        <rect x={-70} y={-110} width={140} height={110} fill="#c28a52" stroke={INK} strokeWidth={5} />
        <path d="M -90,-104 L 0,-170 L 90,-104 Z" fill="#8b99a2" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <rect x={-26} y={-70} width={52} height={70} fill="#3a2a2c" stroke={INK} strokeWidth={4} />
      </g>
      {hen(980, 1)}{hen(1190, 2)}{hen(840, 3)}
    </g>
  );
};

// ───────────── city street ─────────────
const City: React.FC<BgProps> = ({ f, tone, scroll }) => {
  const [a, b] = sky(tone === "day" ? "cold" : tone);
  const bus = ((f * 6) % 3600) - 700;
  const blds = [[-40, 330, 260, "#b9a9b8"], [240, 230, 220, "#a9b5c6"], [480, 400, 300, "#c4b09a"], [800, 300, 240, "#9eb0a6"], [1060, 440, 300, "#b8a2a8"], [1380, 260, 260, "#a8b0c8"], [1660, 360, 300, "#c0b49e"]] as [number, number, number, string][];
  return (
    <g>
      <defs><linearGradient id="citysky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect x={-400} y={-300} width={2720} height={1000} fill="url(#citysky)" />
      {blds.map(([x, h, w, c], i) => (
        <g key={i}>
          <rect x={x} y={700 - h} width={w} height={h} fill={c} stroke={INK} strokeWidth={5} />
          {Array.from({ length: Math.floor(h / 70) }).map((_, r) => Array.from({ length: Math.floor(w / 62) }).map((__, k) => (
            <rect key={`${r}-${k}`} x={x + 16 + k * 62} y={700 - h + 20 + r * 70} width={34} height={42} fill={random(`w${i}${r}${k}`) > 0.6 ? "#ffe9a8" : "#7d93aa"} stroke={INK} strokeWidth={3} />
          )))}
        </g>
      ))}
      <rect x={-400} y={700} width={2720} height={60} fill="#b5b0b0" stroke={INK} strokeWidth={5} />
      <rect x={-400} y={760} width={2720} height={500} fill="#6b6b73" />
      <g stroke="#f1e3a8" strokeWidth={8} strokeDasharray="60 50" opacity={0.8}><line x1={-400 - (f * (scroll || 0)) % 110} x2={2320} y1={900} y2={900} /></g>
      <rect x={-400} y={1020} width={2720} height={200} fill="#9c9a9e" stroke={INK} strokeWidth={5} />
      {/* bus */}
      <g transform={`translate(${bus},720)`}>
        <rect x={0} y={0} width={420} height={130} rx={18} fill="#d9503f" stroke={INK} strokeWidth={6} />
        <rect x={20} y={20} width={300} height={44} fill="#cfe6f2" stroke={INK} strokeWidth={4} />
        <rect x={334} y={20} width={64} height={70} fill="#cfe6f2" stroke={INK} strokeWidth={4} />
        <circle cx={90} cy={134} r={28} fill={INK} /><circle cx={330} cy={134} r={28} fill={INK} />
        <rect x={20} y={80} width={300} height={16} fill="#f6c453" />
      </g>
      {/* sign + lamp post */}
      <g transform="translate(1500,700)"><rect x={-8} y={-300} width={16} height={300} fill="#555" stroke={INK} strokeWidth={4} /><rect x={-80} y={-340} width={160} height={70} rx={8} fill="#f6c453" stroke={INK} strokeWidth={5} /><path d="M -50,-320 H 50 M -50,-296 H 30" stroke={INK} strokeWidth={5} opacity={0.6} /></g>
    </g>
  );
};

// ───────────── narrator's flat (night) ─────────────
const Flat: React.FC<BgProps> = ({ f, rain }) => (
  <g>
    <rect x={-400} y={-300} width={2720} height={1000} fill="#d7cfc2" />
    <rect x={-400} y={620} width={2720} height={80} fill="#bdb3a3" />
    <Floor top={700} c1="#b8b2a8" c2="#8c867c" />
    <WinFrame x={1100} y={140} w={400} h={340} f={f} tone="night" rain={rain} id="flat" />
    {[0, 1, 2, 3, 4, 5].map((i) => (<rect key={i} x={1110 + i * 56} y={400 - (i % 3) * 40} width={40} height={90 + (i % 3) * 40} fill="#0b1126" opacity={0.8} />))}
    <path d="M 1060,120 Q 1100,300 1060,520 L 1120,520 Q 1160,300 1120,120 Z" fill="#a14f63" stroke={INK} strokeWidth={5} />
    <path d="M 1540,120 Q 1500,300 1540,520 L 1480,520 Q 1440,300 1480,120 Z" fill="#a14f63" stroke={INK} strokeWidth={5} />
    {/* clock reads 10:30 */}
    <circle cx={620} cy={230} r={64} fill="#fffaf0" stroke={INK} strokeWidth={6} />
    <path d="M 620,230 L 620,182" stroke={INK} strokeWidth={5} strokeLinecap="round" transform="rotate(180,620,230)" />
    <path d="M 620,230 L 650,214" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    {[0, 90, 180, 270].map((r) => (<circle key={r} cx={620 + Math.sin((r * Math.PI) / 180) * 52} cy={230 - Math.cos((r * Math.PI) / 180) * 52} r={4} fill={INK} />))}
    <rect x={180} y={170} width={260} height={160} rx={6} fill="#f3e9d9" stroke={INK} strokeWidth={5} />
    <rect x={204} y={192} width={212} height={116} fill="#9bb57a" stroke={INK} strokeWidth={4} />
    <path d="M 204,308 L 260,240 L 310,286 L 350,250 L 416,308 Z" fill="#6b8d5a" />
    {/* pendant lamp */}
    <path d="M 900,-40 V 80" stroke={INK} strokeWidth={5} />
    <path d="M 850,140 Q 900,60 950,140 Z" fill="#f6c453" stroke={INK} strokeWidth={5} />
    <circle cx={900} cy={150} r={420} fill="#ffd98a" opacity={0.08} />
  </g>
);

// ───────────── rainy village road at night ─────────────
const Road: React.FC<BgProps> = ({ f, rain, scroll }) => {
  const sc = f * (scroll || 0);
  const wrap = (x: number, span: number) => ((((x - sc) % span) + span) % span) - 300;
  return (
    <g>
      <defs>
        <linearGradient id="rsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c1128" /><stop offset="1" stopColor="#27345a" /></linearGradient>
        <radialGradient id="poleg"><stop offset="0" stopColor="#ffd98a" stopOpacity={0.6} /><stop offset="1" stopColor="#ffd98a" stopOpacity={0} /></radialGradient>
      </defs>
      <rect x={-400} y={-300} width={2720} height={960} fill="url(#rsky)" />
      <Cloud x={300} y={120} s={1.6} f={f} sp={0.5} c="#3a4670" />
      <Cloud x={1300} y={200} s={1.9} f={f} sp={0.35} c="#313c63" />
      <g>
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} transform={`translate(${wrap(i * 560, 2800)},640)`}>
            <path d="M -8,0 L -6,-260 L 6,-260 L 8,0 Z" fill="#1a1f33" stroke={INK} strokeWidth={4} />
            {[-60, -20, 30, 70].map((a, k) => (<ellipse key={k} cx={a * 1.6} cy={-280 + Math.abs(a) * 0.3} rx={90} ry={150} fill={k % 2 ? "#1d2c3a" : "#233a40"} stroke={INK} strokeWidth={4} transform={`rotate(${a * 0.4},0,-250)`} />))}
          </g>
        ))}
      </g>
      <rect x={-400} y={640} width={2720} height={900} fill="#2f3a36" />
      <path d="M -400,760 L 2320,760 L 2320,1100 L -400,1100 Z" fill="#4a3b3a" stroke={INK} strokeWidth={6} />
      <line x1={-400} x2={2320} y1={640} y2={640} stroke={INK} strokeWidth={6} />
      {/* puddles */}
      {[200, 700, 1250, 1750].map((x, i) => (<ellipse key={i} cx={wrap(x, 2800)} cy={880 + (i % 2) * 90} rx={170} ry={22} fill="#7a93c0" opacity={0.45} stroke={INK} strokeWidth={3} />))}
      {/* poles */}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${wrap(300 + i * 900, 2700)},700)`}>
          <rect x={-9} y={-380} width={18} height={380} fill="#3b3640" stroke={INK} strokeWidth={4} />
          <circle cx={0} cy={-370} r={160} fill="url(#poleg)" />
          <circle cx={0} cy={-370} r={14} fill="#ffe9a8" stroke={INK} strokeWidth={4} />
        </g>
      ))}
      <Rain f={f} x={-400} y={-100} w={2720} h={1100} n={Math.round(90 * Math.max(rain, 0.5))} speed={26} opacity={0.5} />
    </g>
  );
};

// ───────────── health-centre ward ─────────────
const Ward: React.FC<BgProps> = ({ f, tone, rain }) => {
  const beat = (f % 45) / 45;
  const ecg = `M 0,40 L 30,40 L 40,40 L 48,10 L 58,64 L 66,40 L 130,40`;
  return (
    <g>
      <rect x={-400} y={-300} width={2720} height={1000} fill="#d9e6dc" />
      <rect x={-400} y={470} width={2720} height={230} fill="#a9c8bf" />
      <line x1={-400} x2={2320} y1={470} y2={470} stroke={INK} strokeWidth={6} />
      <Floor top={700} c1="#b8c4bd" c2="#8d9a94" plank={false} />
      <g stroke={INK} strokeOpacity={0.12} strokeWidth={3}>{Array.from({ length: 16 }).map((_, i) => (<line key={i} x1={960 + (i - 8) * 130} y1={700} x2={960 + (i - 8) * 330} y2={1300} />))}</g>
      <WinFrame x={1300} y={130} w={300} h={280} f={f} tone={tone === "dawn" ? "dawn" : "night"} rain={tone === "dawn" ? rain * 0.4 : rain} id="ward" />
      {/* curtain rail + curtain */}
      <rect x={-100} y={60} width={700} height={12} fill="#777" stroke={INK} strokeWidth={4} />
      <path d="M 40,72 Q 20,300 40,560 L 220,560 Q 240,300 220,72 Z" fill="#8fb6d0" stroke={INK} strokeWidth={5} />
      {/* IV stand */}
      <g transform="translate(1000,700)">
        <rect x={-6} y={-420} width={12} height={420} fill="#aaa" stroke={INK} strokeWidth={4} />
        <path d="M -50,0 H 50" stroke={INK} strokeWidth={8} />
        <path d="M -26,-420 H 26" stroke={INK} strokeWidth={6} />
        <rect x={-26} y={-400} width={52} height={86} rx={14} fill="#dff3ff" stroke={INK} strokeWidth={4} />
        <rect x={-20} y={-340 + (f % 90) * 0.05} width={40} height={20} fill="#9fd6f2" />
        <circle cx={0} cy={-300 + ((f * 2) % 40)} r={4} fill="#9fd6f2" opacity={0.8} />
      </g>
      {/* oxygen cylinder */}
      <g transform="translate(1180,700)">
        <rect x={-34} y={-220} width={68} height={220} rx={26} fill="#3d7fb0" stroke={INK} strokeWidth={5} />
        <rect x={-14} y={-250} width={28} height={36} rx={6} fill="#aaa" stroke={INK} strokeWidth={4} />
        <rect x={-34} y={-150} width={68} height={22} fill="#f6f3ee" />
      </g>
      {/* monitor */}
      <g transform="translate(700,330)">
        <rect x={0} y={0} width={200} height={130} rx={10} fill="#243238" stroke={INK} strokeWidth={5} />
        <g clipPath="url(#ecgclip)"><defs><clipPath id="ecgclip"><rect x={14} y={16} width={172} height={90} /></clipPath></defs>
          <g transform={`translate(${14 - beat * 130},20)`} stroke="#7dffa6" strokeWidth={4} fill="none" strokeLinejoin="round">
            <path d={ecg} /><path d={ecg} transform="translate(130,0)" /><path d={ecg} transform="translate(260,0)" />
          </g>
        </g>
        <circle cx={170} cy={116} r={5} fill={beat < 0.2 ? "#ff6b6b" : "#552"} />
      </g>
      {/* second bed in the back */}
      <rect x={1560} y={560} width={420} height={80} rx={8} fill="#f1e7da" stroke={INK} strokeWidth={5} />
      <rect x={1560} y={630} width={420} height={20} fill="#8fb6d0" stroke={INK} strokeWidth={5} />
      <rect x={1550} y={500} width={24} height={190} fill="#8a8f94" stroke={INK} strokeWidth={5} />
      <rect x={-400} y={-300} width={2720} height={1400} fill={tone === "night" ? "#0a1230" : "#fff"} opacity={tone === "night" ? 0.12 : 0} />
    </g>
  );
};

// ───────────── graveyard ─────────────
const Grave: React.FC<BgProps> = ({ f }) => {
  const sway = Math.sin(f / 40) * 2;
  return (
    <g>
      <defs><linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8e8aa0" /><stop offset="1" stopColor="#dcd6dd" /></linearGradient></defs>
      <rect x={-400} y={-300} width={2720} height={960} fill="url(#gsky)" />
      <Cloud x={200} y={140} s={1.8} f={f} sp={0.2} c="#c9c4d0" />
      <Cloud x={1200} y={100} s={1.5} f={f} sp={0.15} c="#c4bfcc" />
      {[100, 520, 1500, 1820].map((x, i) => (
        <g key={x} transform={`translate(${x},660) rotate(${sway * (i % 2 ? -1 : 1)},0,0)`}>
          <path d="M -14,0 L -8,-380 L 8,-380 L 14,0 Z" fill="#5a4a46" stroke={INK} strokeWidth={5} />
          {[-60, -25, 15, 55].map((a, k) => (<ellipse key={k} cx={a * 1.7} cy={-400 + Math.abs(a) * 0.4} rx={80} ry={120} fill={k % 2 ? "#4a6048" : "#58724f"} stroke={INK} strokeWidth={5} transform={`rotate(${a * 0.4},0,-380)`} />))}
        </g>
      ))}
      <rect x={-400} y={640} width={2720} height={900} fill="#7f8f70" />
      <line x1={-400} x2={2320} y1={640} y2={640} stroke={INK} strokeWidth={6} />
      {/* mounds */}
      {[260, 700, 1560, 1840].map((x, i) => (
        <g key={x} transform={`translate(${x},${770 + (i % 2) * 40})`}>
          <ellipse cx={0} cy={0} rx={150} ry={40} fill="#9a7f5c" stroke={INK} strokeWidth={5} />
          <path d="M -120,0 Q 0,-70 120,0 Z" fill="#a98e68" stroke={INK} strokeWidth={4} />
          <rect x={-3} y={-110} width={6} height={110} fill="#8a5a38" stroke={INK} strokeWidth={3} />
          <path d="M 3,-108 L 44,-96 L 3,-82 Z" fill={i % 2 ? "#e6c36c" : "#d9503f"} stroke={INK} strokeWidth={3} />
        </g>
      ))}
      {/* fresh mound with marigolds */}
      <g transform="translate(1150,800)">
        <ellipse cx={0} cy={0} rx={190} ry={48} fill="#8a6f4e" stroke={INK} strokeWidth={5} />
        <path d="M -150,0 Q 0,-96 150,0 Z" fill="#a0845a" stroke={INK} strokeWidth={4} />
        {Array.from({ length: 11 }).map((_, i) => (<circle key={i} cx={-110 + i * 22} cy={-30 - Math.sin(i * 0.6) * 24 + 20} r={11} fill={i % 2 ? "#f6a93a" : "#ffd45e"} stroke={INK} strokeWidth={3} />))}
        <rect x={-3} y={-150} width={6} height={150} fill="#8a5a38" stroke={INK} strokeWidth={3} />
      </g>
      <rect x={-400} y={560} width={2720} height={200} fill="#fff" opacity={0.18} />
    </g>
  );
};

// ───────────── bazaar tea stall (imagination) ─────────────
const Bazaar: React.FC<BgProps> = ({ f, tone }) => {
  const [a, b] = sky(tone === "dusk" ? "dusk" : "day");
  const steam = (i: number) => ({ y: -((f * 1.4 + i * 22) % 90), o: 1 - ((f * 1.4 + i * 22) % 90) / 90 });
  return (
    <g>
      <defs><linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect x={-400} y={-300} width={2720} height={1000} fill="url(#bsky)" />
      {[[100, 300, 260], [420, 220, 240], [1350, 280, 300], [1700, 340, 260]].map(([x, h, w], i) => (
        <g key={i}><rect x={x} y={700 - h} width={w} height={h} fill={["#c9a98a", "#b8bfa0", "#d6b4a0", "#aab6bf"][i]} stroke={INK} strokeWidth={5} /><rect x={x + 30} y={700 - h + 40} width={50} height={60} fill="#7d93aa" stroke={INK} strokeWidth={4} /></g>
      ))}
      <rect x={-400} y={700} width={2720} height={700} fill="#c7a77a" />
      <line x1={-400} x2={2320} y1={700} y2={700} stroke={INK} strokeWidth={6} />
      {/* stall */}
      <g>
        <path d="M 640,300 L 1280,300 L 1340,420 L 580,420 Z" fill="#d9503f" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {Array.from({ length: 6 }).map((_, i) => (<path key={i} d={`M ${640 + i * 107},300 L ${580 + i * 126},420`} stroke="#fff3df" strokeWidth={30} opacity={i % 2 ? 0 : 0.85} />))}
        <rect x={600} y={420} width={20} height={280} fill="#8a5a38" stroke={INK} strokeWidth={5} /><rect x={1300} y={420} width={20} height={280} fill="#8a5a38" stroke={INK} strokeWidth={5} />
        <rect x={620} y={520} width={680} height={40} fill="#b58a56" stroke={INK} strokeWidth={5} />
        <rect x={640} y={560} width={640} height={140} fill="#a37a48" stroke={INK} strokeWidth={5} />
        <rect x={760} y={440} width={400} height={70} rx={10} fill="#fffaf0" stroke={INK} strokeWidth={5} />
        <text x={960} y={492} textAnchor="middle" fontSize={50} fontWeight={700} fill={INK} fontFamily="Hind Siliguri, sans-serif">চা · নাস্তা</text>
        {/* kettle */}
        <g transform="translate(700,470)"><path d="M -34,0 L 34,0 L 28,-46 L -28,-46 Z" fill="#c9cfd2" stroke={INK} strokeWidth={4} /><path d="M 34,-30 q 30,-16 34,-40" stroke={INK} strokeWidth={5} fill="none" /></g>
        {[0, 1, 2].map((i) => { const s = steam(i); return <path key={i} d="M 0,0 q -8,-10 0,-20 q 8,-10 0,-20" transform={`translate(${690 + i * 14},${430 + s.y})`} stroke="#fff" strokeWidth={5} fill="none" opacity={s.o * 0.8} strokeLinecap="round" />; })}
        {[0, 1, 2, 3].map((i) => (<g key={i} transform={`translate(${1000 + i * 52},508)`}><path d="M -14,-26 L 14,-26 L 10,0 L -10,0 Z" fill="#f2efe6" stroke={INK} strokeWidth={3} /></g>))}
      </g>
      <rect x={-400} y={-300} width={2720} height={1400} fill="#ffe2a8" opacity={0.12} />
    </g>
  );
};

export const BG: Record<BgId, React.FC<BgProps>> = {
  room: Room, morgue: Morgue, courtyard: Courtyard, city: City, flat: Flat, road: Road, ward: Ward, grave: Grave, bazaar: Bazaar,
};
