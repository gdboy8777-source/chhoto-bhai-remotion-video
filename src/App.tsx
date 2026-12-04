import { useEffect, useRef, useState } from "react";
import { Player, PlayerRef } from "@remotion/player";
import { Story, defaultStoryProps } from "./remotion/Story";
import { DURATION, UNITS } from "./story/units";
import { SHOTS } from "./story/shots";
import { SHOT_F0 } from "./story/engine";
import { FPS, H, W } from "./remotion/theme";

const REPO = "gdboy8777-source/chhoto-bhai-remotion-video";
const AUDIO = `https://raw.githubusercontent.com/${REPO}/main/public/audio/narration.mp3`;

const mmss = (f: number) => {
  const s = Math.floor(f / FPS);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

type Release = { html_url: string; name: string; assets: { name: string; browser_download_url: string }[] } | null;

export default function App() {
  const ref = useRef<PlayerRef>(null);
  const [rel, setRel] = useState<Release>(null);
  const [tab, setTab] = useState<"preview" | "video">("preview");

  useEffect(() => {
    fetch(`https://api.github.com/repos/${REPO}/releases/latest`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (j && j.assets) { setRel(j); setTab("video"); } })
      .catch(() => {});
  }, []);
  const mp4 = rel?.assets.find((a) => a.name.endsWith(".mp4"));

  const steps = [
    ["স্টাইল", "“Best style” zip — flat SVG ক্যারেক্টার, aubergine ink আউটলাইন, line-boil, grain, handheld ক্যামেরা, স্পিচ-বাবল", "done"],
    ["ট্রান্সক্রিপশন ও সিঙ্ক", `${UNITS.length}টি বাক্য — স্ক্রিপ্ট ↔ narration.wav অডিও-অ্যালাইনমেন্ট (silence-based forced alignment)`, "done"],
    ["স্টোরিবোর্ড", `${SHOTS.length}টি শট · ৯টি নতুন ব্যাকগ্রাউন্ড · ১৩টি নতুন ক্যারেক্টার · ইনসার্ট কাট`, "done"],
    ["SFX (কম ভলিউম)", "বৃষ্টি, মুরগি, মোরগ, ঝিঁঝিঁ, ফোন, ভ্যান/ট্রাক, হার্ট-মনিটর, হাওয়া…", "done"],
    ["GitHub Actions রেন্ডার", "১৬টি প্যারালাল চাঙ্ক → ffmpeg concat + অডিও মিক্স → Release", rel ? "done" : "run"],
  ];

  return (
    <div className="min-h-screen bg-[#fdf6e8] text-[#2b1d33]" style={{ fontFamily: "'Hind Siliguri', system-ui, sans-serif" }}>
      <header className="border-b-4 border-[#2b1d33] bg-[#e6c36c]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div>
            <h1 className="text-3xl font-bold md:text-4xl">ছোট ভাই — “ভয় পাইস না ভাই, আমি আসতাছি”</h1>
            <p className="text-sm font-medium opacity-80">Remotion কোড-অ্যানিমেশন · {mmss(DURATION)} · 1920×1080 · {FPS}fps</p>
          </div>
          <a className="rounded-full border-4 border-[#2b1d33] bg-[#fffaf0] px-5 py-2 font-bold shadow-[4px_5px_0_rgba(43,29,51,.3)] hover:translate-y-0.5" href={`https://github.com/${REPO}`} target="_blank" rel="noreferrer">
            GitHub রিপো ↗
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-5 py-8">
        <section>
          <div className="mb-3 flex gap-2">
            {(["preview", "video"] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)} className={`rounded-full border-4 border-[#2b1d33] px-5 py-1.5 font-bold ${tab === t ? "bg-[#2b1d33] text-[#fffaf0]" : "bg-[#fffaf0]"}`}>
                {t === "preview" ? "লাইভ Remotion প্রিভিউ" : "রেন্ডার করা ভিডিও"}
              </button>
            ))}
          </div>
          <div className="overflow-hidden rounded-3xl border-4 border-[#2b1d33] bg-black shadow-[8px_10px_0_rgba(43,29,51,.3)]">
            {tab === "preview" ? (
              <Player
                ref={ref}
                component={Story}
                inputProps={{ ...defaultStoryProps, audioSrc: AUDIO }}
                durationInFrames={DURATION}
                fps={FPS}
                compositionWidth={W}
                compositionHeight={H}
                controls
                clickToPlay
                acknowledgeRemotionLicense
                style={{ width: "100%", aspectRatio: "16/9" }}
              />
            ) : mp4 ? (
              <video src={mp4.browser_download_url} controls className="aspect-video w-full" />
            ) : (
              <div className="grid aspect-video place-items-center p-10 text-center text-xl text-white">GitHub Actions এ রেন্ডার চলছে — শেষ হলে এখানে ভিডিও আসবে।</div>
            )}
          </div>
          {rel && (
            <p className="mt-3 font-semibold">
              ✅ ফাইনাল ভিডিও: <a className="underline" href={mp4?.browser_download_url}>{mp4?.name} ডাউনলোড</a> · <a className="underline" href={rel.html_url}>Release পেজ</a>
            </p>
          )}
        </section>

        <section className="grid gap-4 md:grid-cols-5">
          {steps.map(([a, b, s], i) => (
            <div key={i} className="rounded-2xl border-4 border-[#2b1d33] bg-[#fffaf0] p-4 shadow-[5px_6px_0_rgba(43,29,51,.25)]">
              <div className={`mb-2 inline-block rounded-full border-2 border-[#2b1d33] px-3 text-sm font-bold text-white ${s === "done" ? "bg-[#2f7f7a]" : "bg-[#c0643a]"}`}>{s === "done" ? "সম্পন্ন" : "চলছে"}</div>
              <h3 className="text-lg font-bold">{a}</h3>
              <p className="text-sm leading-snug opacity-80">{b}</p>
            </div>
          ))}
        </section>

        <section>
          <h2 className="mb-3 text-2xl font-bold">স্টোরিবোর্ড (ক্লিক করলে প্রিভিউ সেখানে যাবে)</h2>
          <div className="grid max-h-[520px] gap-2 overflow-auto rounded-2xl border-4 border-[#2b1d33] bg-[#fffaf0] p-3 md:grid-cols-2">
            {SHOTS.map((s, i) => (
              <button
                key={i}
                onClick={() => { setTab("preview"); setTimeout(() => { ref.current?.seekTo(SHOT_F0[i] + 2); ref.current?.play(); }, 80); }}
                className="flex items-start gap-3 rounded-xl border-2 border-[#2b1d33]/40 bg-white px-3 py-2 text-left hover:bg-[#e6c36c]/40"
              >
                <span className="mt-0.5 rounded-md bg-[#2b1d33] px-2 text-sm font-bold text-white">{mmss(SHOT_F0[i])}</span>
                <span className="text-sm">
                  <b>{s.bg}</b>{s.split ? " ⟷ " + s.split.bg : ""} · {s.cast.map((c) => c.id).join(", ") || "—"}
                  <br />
                  <span className="opacity-70">{UNITS[s.u].text.slice(0, 60)}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
