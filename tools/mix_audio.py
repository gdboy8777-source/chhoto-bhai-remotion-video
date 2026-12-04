"""Builds the final audio track: narration (full volume) + low-volume scene SFX, positioned by script unit."""
import json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import sfx_lib as L

SR = L.SR
root = os.path.join(os.path.dirname(__file__), "..")
units = json.load(open(os.path.join(root, "src/data/timeline.json")))
T = lambda u: units[u]["start"]
E_ = lambda u: units[u]["end"]

# narration → float32
nar = L._decode(os.path.join(root, "public/audio/narration.mp3"), 4000)
nar = nar / np.abs(nar).max() * 0.92
total = len(nar) / SR + 2.0
mix_sfx = np.zeros(int(total * SR), dtype=np.float32)

# (sound, first unit, last unit | None for one-shot, volume, offset seconds, kind)
#   kind "loop" = ambience that loops between the units; "one" = single hit
CUES = [
    ("rain", 0, 18, .05, 0, "loop"), ("clock", 0, 18, .035, 0, "loop"), ("heartbeat", 14, 17, .06, 0, "loop"),
    ("cup", 4, None, .10, 1.8, "one"), ("birds", 3, 5, .03, 0, "loop"),
    ("birds", 19, 21, .05, 0, "loop"), ("hens", 19, 21, .07, 0, "loop"), ("rooster", 19, None, .05, 1.0, "one"),
    ("traffic", 22, 24, .06, 0, "loop"), ("bus", 23, None, .06, 0.5, "one"),
    ("hens", 25, 29, .06, 0, "loop"), ("crowd", 25, 29, .04, 0, "loop"), ("birds", 25, 29, .04, 0, "loop"),
    ("hens", 30, 32, .05, 0, "loop"), ("footsteps", 30, 31, .08, 0, "loop"), ("tin", 32, 32, .10, 0, "loop"),
    ("crickets", 33, 33, .04, 0, "loop"), ("birds", 34, 39, .03, 0, "loop"),
    ("hens", 40, 45, .05, 0, "loop"), ("birds", 40, 45, .04, 0, "loop"),
    ("birds", 46, 58, .03, 0, "loop"), ("birds", 59, 68, .03, 0, "loop"), ("crickets", 59, 68, .03, 0, "loop"),
    ("tin", 70, 70, .07, 0, "loop"),
    ("phone", 74, None, .09, 0, "one"), ("traffic", 73, 89, .03, 0, "loop"), ("phone", 83, None, .08, 0.6, "one"),
    ("rain", 90, 126, .06, 0, "loop"), ("crowd", 90, 93, .05, 0, "loop"),
    ("phone", 95, None, .13, -0.4, "one"), ("phone", 96, None, .13, -0.3, "one"), ("phone", 97, None, .13, -0.3, "one"),
    ("vibe", 95, None, .08, -0.4, "one"), ("vibe", 96, None, .08, -0.3, "one"), ("thunder", 97, None, .10, 1.5, "one"),
    ("rain_heavy", 127, 128, .08, 0, "loop"), ("rain", 129, 152, .04, 0, "loop"), ("beep", 129, 152, .045, 0, "loop"),
    ("notify", 149, None, .12, -0.2, "one"),
    ("rain", 153, 171, .05, 0, "loop"), ("crowd", 153, 160, .05, 0, "loop"),
    ("rain_heavy", 172, 183, .06, 0, "loop"), ("crickets", 172, 183, .025, 0, "loop"), ("footsteps", 172, 172, .08, 0, "one"),
    ("rain", 184, 188, .05, 0, "loop"), ("door", 188, None, .13, 1.6, "one"),
    ("rain_heavy", 189, 197, .09, 0, "loop"), ("bell", 191, None, .07, 0, "one"), ("thunder", 193, None, .10, 0.5, "one"),
    ("horn", 193, None, .12, 3.4, "one"), ("crash", 193, None, .22, 4.5, "one"),
    ("rooster", 198, None, .05, 0, "one"), ("birds", 198, 203, .06, 0, "loop"), ("phone", 198, None, .12, -0.2, "one"),
    ("thud", 203, None, .14, 3.2, "one"), ("sob", 203, 211, .06, 0, "loop"), ("beep", 204, 211, .05, 0, "loop"),
    ("clock", 212, 239, .03, 0, "loop"), ("rain", 212, 239, .04, 0, "loop"), ("sob", 222, 239, .05, 0, "loop"), ("heartbeat", 234, 238, .08, 0, "loop"),
    ("crowd", 245, 249, .05, 0, "loop"), ("sob", 245, 249, .05, 0, "loop"), ("wind", 245, 249, .04, 0, "loop"),
    ("wind", 250, 257, .07, 0, "loop"), ("crowd", 250, 253, .03, 0, "loop"), ("birds", 250, 257, .03, 0, "loop"),
    ("crickets", 258, 261, .05, 0, "loop"), ("clock", 258, 260, .04, 0, "loop"), ("wind", 261, 261, .04, 0, "loop"),
    ("birds", 262, 268, .03, 0, "loop"), ("crickets", 262, 268, .025, 0, "loop"),
    ("plate", 270, None, .09, 0.5, "one"), ("birds", 269, 274, .03, 0, "loop"),
    ("birds", 275, 284, .03, 0, "loop"), ("page", 281, None, .09, 0, "one"),
    ("wind", 285, 312, .03, 0, "loop"), ("sob", 295, 303, .06, 0, "loop"), ("heartbeat", 304, 312, .05, 0, "loop"),
    ("heartbeat", 313, 321, .07, 0, "loop"), ("clock", 313, 321, .03, 0, "loop"),
    ("birds", 322, 326, .04, 0, "loop"), ("hens", 322, 326, .04, 0, "loop"),
    ("crickets", 327, 339, .04, 0, "loop"), ("phone", 327, None, .11, -0.3, "one"), ("heartbeat", 332, 339, .08, 0, "loop"),
    ("wind", 338, 339, .035, 0, "loop"),
]

fade_s = 0.8
log = []
for name, u0, u1, vol, off, kind in CUES:
    try:
        src = L.get(name)
    except Exception as e:
        print("skip", name, e); continue
    t0 = max(0.0, T(u0) + off)
    if kind == "one":
        seg = src[: int(min(len(src), 6 * SR))]
        seg = L.fade(seg, 0.005, 0.1)
        L.place(mix_sfx, seg, t0, vol)
    else:
        t1 = E_(u1) + 0.6
        n = int((t1 - t0) * SR)
        if n <= 0: continue
        seg = L.loop_to(src, n)
        seg = L.fade(seg, fade_s, fade_s)
        L.place(mix_sfx, seg, t0, vol)
    log.append((name, round(t0, 1), vol))

# gentle low-pass-free safety: SFX never exceed 0.28 peak
pk = np.abs(mix_sfx).max()
if pk > 0.28: mix_sfx *= 0.28 / pk
out = np.zeros_like(mix_sfx)
out[: len(nar)] += nar
out += mix_sfx
out = np.tanh(out * 1.05) / np.tanh(1.05)
out = (out / max(1.0, np.abs(out).max() / 0.97)).astype(np.float32)
os.makedirs(os.path.join(root, "out"), exist_ok=True)
raw = os.path.join(root, "out", "mix.f32")
out.tofile(raw)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", raw, "-c:a", "aac", "-b:a", "192k", os.path.join(root, "out", "final_audio.m4a")], check=True)
json.dump(log, open(os.path.join(root, "out", "sfx_log.json"), "w"))
print("audio mix done:", len(log), "cues, SFX peak", float(pk))
