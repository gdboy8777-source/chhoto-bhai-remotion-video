import React from "react";
import { interpolate, spring } from "remotion";
import { C, FPS, H, W } from "./theme";
import { FONT } from "./fonts";
import { UNITS } from "../story/units";
import type { Insert } from "../story/types";

const INK = C.ink;

const Phone: React.FC<{ children: React.ReactNode; shake?: number }> = ({ children, shake = 0 }) => (
  <g transform={`translate(${shake},0)`}>
    <rect x={0} y={0} width={400} height={760} rx={56} fill="#2b2f45" stroke={INK} strokeWidth={8} />
    <rect x={22} y={26} width={356} height={708} rx={38} fill="#10162f" />
    <rect x={150} y={36} width={100} height={16} rx={8} fill="#2b2f45" />
    {children}
  </g>
);

const wrapText = (t: string, n: number) => {
  const words = t.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > n) { lines.push(cur.trim()); cur = w; } else cur += " " + w;
  }
  if (cur.trim()) lines.push(cur.trim());
  return lines;
};

export const InsertView: React.FC<{ ins: Insert; f: number }> = ({ ins, f }) => {
  const s0 = UNITS[ins.u0].sf - 6;
  const e0 = UNITS[ins.u1].ef + 14;
  if (f < s0 || f > e0) return null;
  const pop = spring({ frame: f - s0, fps: FPS, config: { damping: 13, stiffness: 150, mass: 0.7 } });
  const out = interpolate(f, [e0 - 10, e0], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const t = (f - s0) / FPS;

  if (ins.kind === "title") {
    const a = interpolate(f, [s0, s0 + 36], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const u1 = UNITS[ins.u0], u2 = UNITS[ins.u1];
    const words = u2.text.replace(/[“”]/g, "").split(" ");
    const prog = interpolate(f, [u2.sf, u2.sf + (u2.ef - u2.sf) * 0.85], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const shown = Math.ceil(prog * words.length);
    const glow = 0.55 + Math.sin(f / 18) * 0.12;
    return (
      <div style={{ position: "absolute", inset: 0, opacity: a }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 55%, rgba(60,36,70,0.78) 0%, rgba(18,13,28,0.96) 70%)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 52, color: "#e9dcc9", opacity: 0.9 }}>{u1.text.replace(/[“”]/g, "")}</div>
        <div style={{ position: "absolute", left: 160, right: 160, top: 400, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 108, lineHeight: 1.3, color: C.paper, textShadow: `0 0 ${50 * glow}px rgba(255,201,122,${glow}), 6px 8px 0 rgba(0,0,0,0.35)` }}>
          “{words.map((w, k) => (<span key={k} style={{ visibility: k < shown ? "visible" : "hidden" }}>{w}{k < words.length - 1 ? " " : ""}</span>))}”
        </div>
      </div>
    );
  }

  const frameStyle: React.CSSProperties = {
    position: "absolute", left: 0, top: 0, width: W, height: H, opacity: out,
    background: `rgba(24,14,32,${0.55 * pop})`,
  };
  const slide = (1 - pop) * 380;
  const unitsIn = (a: number, b: number) => UNITS.filter((u) => u.i >= a && u.i <= b && f >= u.sf - 2);

  const wrapper = (inner: React.ReactNode, w: number, h: number, rot = 0, fromRight = false) => (
    <div style={frameStyle}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <g transform={`translate(${W / 2 - w / 2 + (fromRight ? slide : 0)},${H / 2 - h / 2 + (fromRight ? 0 : (1 - pop) * 120)}) rotate(${rot},${w / 2},${h / 2}) scale(${0.7 + pop * 0.3})`} style={{ transformOrigin: "center" }}>
          {inner}
        </g>
      </svg>
    </div>
  );

  if (ins.kind === "scar") {
    const pulse = 1 + Math.sin(f / 5) * 0.08;
    return wrapper(
      <g>
        <rect x={7} y={11} width={880} height={620} rx={40} fill="rgba(43,29,51,0.28)" />
        <rect x={0} y={0} width={880} height={620} rx={40} fill={C.paper} stroke={INK} strokeWidth={8} />
        <rect x={-60} y={150} width={560} height={150} rx={75} fill="#cf9d70" stroke={INK} strokeWidth={8} />
        <path d="M 120,160 Q 300,140 480,160 M 120,280 Q 300,300 480,280" stroke="#e8b58a" strokeWidth={0} />
        <g transform="translate(440,225)">
          <path d="M 0,-70 Q 150,-96 250,-40 Q 330,10 300,70 Q 240,110 120,86 Q 30,80 0,70 Z" fill="#cf9d70" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          {[0, 1, 2, 3].map((i) => (<path key={i} d={`M ${200 + i * 26},${-30 + i * 20} q 60,${-8 + i * 6} 100,${10 + i * 16}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.0} />))}
          <path d="M 250,-34 q 70,16 74,70" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
        <g transform={`translate(330,200) scale(${pulse})`}>
          <path d="M -34,-20 q 28,-34 62,-6 q 14,34 -10,58 q -42,20 -64,-12 q -8,-18 12,-40 Z" fill="#8e4a3c" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M -12,-4 q 14,-10 26,2 M -18,16 q 20,10 36,-4" stroke="#d98a73" strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
        <circle cx={330} cy={200} r={74 + ((f * 1.2) % 40)} fill="none" stroke="#e8788a" strokeWidth={5} opacity={1 - ((f * 1.2) % 40) / 40} />
        <text x={440} y={500} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={50} fill={INK}>বাঁ হাতের কবজির সেই পোড়া দাগ</text>
        <path d="M 260,440 L 330,290" stroke={INK} strokeWidth={5} strokeDasharray="10 10" />
      </g>, 880, 620, -2);
  }

  if (ins.kind === "tinbox") {
    const lift = Math.min(1, t / 0.6);
    return wrapper(
      <g>
        <rect x={7} y={11} width={900} height={620} rx={40} fill="rgba(43,29,51,0.28)" />
        <rect x={0} y={0} width={900} height={620} rx={40} fill={C.paper} stroke={INK} strokeWidth={8} />
        <rect x={190} y={290} width={520} height={250} rx={14} fill="#8e99a3" stroke={INK} strokeWidth={8} />
        <path d="M 190,360 H 710" stroke={INK} strokeWidth={5} opacity={0.5} />
        <g transform={`translate(0,${-lift * 60})`}>
          <path d="M 190,290 L 160,160 L 740,160 L 710,290 Z" fill="#a3adb6" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        </g>
        {[0, 1, 2, 3].map((i) => (<g key={i} transform={`translate(${260 + i * 100},${230 - Math.min(1, lift * 1.3) * (30 + (i % 2) * 22)}) rotate(${(i - 1.5) * 5})`}><rect width={120} height={56} rx={6} fill={["#b9d98c", "#e9d78c", "#b9d98c", "#e9d78c"][i]} stroke={INK} strokeWidth={5} /><circle cx={60} cy={28} r={14} fill="none" stroke={INK} strokeWidth={4} opacity={0.6} /></g>))}
        <rect x={430} y={330} width={40} height={50} rx={6} fill="#e6c36c" stroke={INK} strokeWidth={5} />
        <text x={450} y={90} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={52} fill={INK}>পুরান টিনের বাক্সের জমানো টাকা</text>
        <g transform="translate(140,560)"><rect x={0} y={-34} width={290} height={52} rx={26} fill="#2f7f7a" stroke={INK} strokeWidth={5} /><text x={145} y={4} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={32} fill="#fff">পোলার স্কুল ভর্তি</text></g>
        <g transform="translate(470,560)"><rect x={0} y={-34} width={290} height={52} rx={26} fill="#c0643a" stroke={INK} strokeWidth={5} /><text x={145} y={4} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={32} fill="#fff">দোকানের অগ্রিম</text></g>
      </g>, 900, 620, 1.5);
  }

  if (ins.kind === "phoneCall") {
    const calls = UNITS.filter((u) => u.i >= 95 && u.i <= 97 && f >= u.sf).length;
    const ring = (f % 30) / 30;
    const shake = calls < 3 && Math.floor(f / 3) % 2 ? 4 : calls < 3 ? -4 : 0;
    return wrapper(
      <Phone shake={shake}>
        <rect x={22} y={26} width={356} height={708} rx={38} fill="#1b2347" />
        <circle cx={200} cy={250} r={70 + ring * 70} fill="none" stroke="#5be08c" strokeWidth={5} opacity={1 - ring} />
        <circle cx={200} cy={250} r={62} fill="#c0643a" stroke={INK} strokeWidth={6} />
        <text x={200} y={268} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={56} fill="#fff">ছো</text>
        <text x={200} y={380} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={50} fill="#fff">{ins.a}</text>
        <text x={200} y={426} textAnchor="middle" fontFamily={FONT} fontWeight={500} fontSize={30} fill="#9fb0d8">ফোন আসছে…</text>
        <g transform="translate(90,560)"><circle r={42} fill="#e0505a" stroke={INK} strokeWidth={5} /><path d="M -16,6 q 16,-16 32,0" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" /></g>
        <g transform="translate(310,560)"><circle r={42} fill="#4cc27a" stroke={INK} strokeWidth={5} /><path d="M -12,12 q -4,-24 16,-26 l 10,18 q -8,6 -4,12 Z" fill="#fff" /></g>
        {calls > 0 && (<g transform="translate(200,660)"><rect x={-120} y={-28} width={240} height={52} rx={26} fill="#e0505a" stroke={INK} strokeWidth={5} /><text x={0} y={8} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} fill="#fff">{["", "১", "২", "৩"][calls]}টি মিসড কল</text></g>)}
      </Phone>, 400, 760, 3, true);
  }

  if (ins.kind === "phoneMsg") {
    const shown = unitsIn(ins.u0, ins.u1);
    return wrapper(
      <Phone>
        <rect x={22} y={26} width={356} height={90} rx={0} fill="#2f7f7a" />
        <circle cx={70} cy={86} r={26} fill="#c0643a" stroke={INK} strokeWidth={4} />
        <text x={116} y={96} fontFamily={FONT} fontWeight={700} fontSize={34} fill="#fff">{ins.a}</text>
        <rect x={22} y={116} width={356} height={618} fill="#efe6d4" />
        {shown.map((u, k) => {
          const lines = wrapText(u.text.replace(/[“”]/g, ""), 22);
          const y = 150 + shown.slice(0, k).reduce((acc, uu) => acc + wrapText(uu.text.replace(/[“”]/g, ""), 22).length * 40 + 30, 0);
          const h = lines.length * 40 + 24;
          return (
            <g key={u.i}>
              <rect x={40} y={y} width={320} height={h} rx={22} fill="#fffaf0" stroke={INK} strokeWidth={4} />
              {lines.map((l, i) => (<text key={i} x={58} y={y + 42 + i * 40} fontFamily={FONT} fontWeight={600} fontSize={29} fill={INK}>{l}</text>))}
            </g>
          );
        })}
      </Phone>, 400, 760, -2, true);
  }

  if (ins.kind === "notebook") {
    const shown = unitsIn(ins.u0 + 1, ins.u1);
    return wrapper(
      <g>
        <rect x={9} y={13} width={1120} height={700} rx={30} fill="rgba(43,29,51,0.3)" />
        <rect x={0} y={0} width={1120} height={700} rx={30} fill="#fffaf0" stroke={INK} strokeWidth={8} />
        <path d="M 120,0 V 700" stroke="#e0707f" strokeWidth={5} opacity={0.7} />
        {Array.from({ length: 11 }).map((_, i) => (<line key={i} x1={20} x2={1100} y1={110 + i * 56} y2={110 + i * 56} stroke="#8fb6d0" strokeWidth={3} opacity={0.7} />))}
        <text x={560} y={70} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={44} fill="#3d6fa3">রচনা: আমার আব্বা</text>
        {(() => {
          let line = 0;
          return shown.flatMap((u) => {
            const ls = wrapText(u.text.replace(/[“”]/g, ""), 40);
            const prog = interpolate(f, [u.sf, u.sf + (u.ef - u.sf) * 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const total = ls.join(" ").length;
            let used = 0;
            return ls.map((l, i) => {
              const vis = Math.max(0, Math.min(l.length, Math.round(prog * total) - used));
              used += l.length + 1;
              const y = 160 + line * 56 - 10; line += 1;
              return <text key={`${u.i}-${i}`} x={150} y={y + 40} fontFamily={FONT} fontWeight={600} fontSize={38} fill="#2b3a8a">{l.slice(0, vis)}</text>;
            });
          });
        })()}
      </g>, 1120, 700, -1.5);
  }

  if (ins.kind === "contact") {
    const pulse = 1 + Math.sin(f / 9) * 0.05;
    return wrapper(
      <Phone>
        <rect x={22} y={26} width={356} height={708} rx={38} fill="#fdf6e8" />
        <circle cx={200} cy={200} r={80} fill="#c0643a" stroke={INK} strokeWidth={6} />
        <text x={200} y={222} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={68} fill="#fff">ছো</text>
        <text x={200} y={340} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={56} fill={INK}>{ins.a}</text>
        <text x={200} y={396} textAnchor="middle" fontFamily={FONT} fontWeight={500} fontSize={36} fill="#6b5a70">০১৭১২-৩৪৫৬৭৮</text>
        <g transform={`translate(200,520) scale(${pulse})`}><circle r={52} fill="#4cc27a" stroke={INK} strokeWidth={6} /><path d="M -16,16 q -6,-30 20,-32 l 12,22 q -10,8 -4,14 Z" fill="#fff" /></g>
        <text x={200} y={640} textAnchor="middle" fontFamily={FONT} fontWeight={500} fontSize={28} fill="#8a7a8e">নম্বরটা বদলায় নাই</text>
      </Phone>, 400, 760, 0, true);
  }
  return null;
};
