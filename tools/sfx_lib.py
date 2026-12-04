"""Sound-effect library: tries real recordings from Wikimedia Commons first, falls back to procedural synthesis.
All sounds are returned as mono float32 numpy arrays at SR."""
import os, re, json, time, subprocess, urllib.parse, urllib.request
import numpy as np

SR = 44100
rng = np.random.default_rng(7)
CACHE = os.path.join(os.path.dirname(__file__), "..", "out", "sfx_cache")
os.makedirs(CACHE, exist_ok=True)
UA = {"User-Agent": "chhoto-bhai-video/1.0 (https://github.com/gdboy8777-source/chhoto-bhai-remotion-video)"}

# ───────────── real recordings (Wikimedia Commons, public-domain / CC) ─────────────
REAL = {
    "rooster":   ["Medium rooster crowing.ogg", "Small rooster crowing.ogg", "Rooster crowing.ogg"],
    "hens":      ["Hens leaving coop.ogg", "Hen announcing shes lain an egg.ogg"],
    "rain":      ["Rain (1).ogg", "Sound of light rainfall.ogg", "Heavy Rain in Summer.ogg"],
    "thunder":   ["Thunder 01.ogg", "Rain and thunder.ogg"],
    "crickets":  ["Field cricket unedited.ogg", "Field cricket Gryllus pennsylvanicus.ogg"],
    "phone":     ["Telephone.ogg", "Model 500 Telephone British ring.ogg"],
    "knock":     ["Knock on door.wav", "Door knocker audio.ogg"],
    "doorcreak": ["Door handle creaking.ogg"],
}
SEARCH = {  # extra names searched through the Commons API when available
    "crowd": "crowd murmur", "birds": "birds morning forest", "wind": "wind howling", "heartbeat": "heartbeat",
    "bell": "bicycle bell", "crash": "car crash", "horn": "truck horn", "sob": "crying sobbing woman",
    "traffic": "city traffic street", "clock": "clock ticking", "footsteps": "footsteps walking",
}
BAD = re.compile(r"(^File:(En|Fr|De|Es|LL-Q)[-_ ])|pronunciation|anthem|song|music|speech", re.I)

def _get(url, tries=3):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers=UA)
            return urllib.request.urlopen(req, timeout=40).read()
        except Exception as e:
            time.sleep(2 + i * 3)
    return None

def _decode(path, max_s=40):
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-t", str(max_s), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]
    out = subprocess.run(cmd, capture_output=True).stdout
    return np.frombuffer(out, dtype=np.float32).copy()

def real_sound(key):
    names = list(REAL.get(key, []))
    if key in SEARCH:
        q = urllib.parse.quote(SEARCH[key] + " filetype:audio")
        data = _get(f"https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch={q}&gsrlimit=8&prop=imageinfo&iiprop=size&format=json")
        time.sleep(2.5)
        try:
            pages = json.loads(data)["query"]["pages"].values()
            for pg in sorted(pages, key=lambda p: p.get("index", 99)):
                t = pg["title"]
                if BAD.search(t) or pg["imageinfo"][0]["size"] > 9_000_000: continue
                names.append(t.replace("File:", ""))
        except Exception:
            pass
    for n in names:
        fp = os.path.join(CACHE, re.sub(r"\W+", "_", n))
        if not os.path.exists(fp):
            blob = _get("https://commons.wikimedia.org/wiki/Special:FilePath/" + urllib.parse.quote(n.replace(" ", "_")))
            time.sleep(1.2)
            if not blob or len(blob) < 2000: continue
            open(fp, "wb").write(blob)
        try:
            x = _decode(fp)
            if len(x) > SR * 0.4 and np.abs(x).max() > 1e-3:
                print(f"  real sound for {key}: {n} ({len(x)/SR:.1f}s)")
                return x / np.abs(x).max()
        except Exception:
            pass
    return None

# ───────────── synthesis helpers ─────────────
def t_(d): return np.arange(int(d * SR)) / SR
def env_exp(n, tau): return np.exp(-np.arange(n) / (tau * SR))
def noise(d): return rng.standard_normal(int(d * SR)).astype(np.float32)

def bandpass(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    m = ((f >= lo) & (f <= hi)).astype(np.float32)
    k = max(1, int(len(m) * 0.001))
    m = np.convolve(m, np.ones(k) / k, mode="same")
    return np.fft.irfft(X * m, len(x)).astype(np.float32)

def norm(x, p=1.0):
    m = np.abs(x).max()
    return (x / m * p).astype(np.float32) if m > 0 else x

def fade(x, a=0.02, b=0.05):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x

def tone(freq, d, tau=None, harm=(1,)):
    t = t_(d)
    y = sum((1 / (i + 1)) * np.sin(2 * np.pi * freq * h * t) for i, h in enumerate(harm))
    return (y * (env_exp(len(t), tau) if tau else 1)).astype(np.float32)

def place(dst, src, at, gain=1.0):
    i = int(at * SR)
    if i >= len(dst): return
    j = min(len(dst), i + len(src))
    dst[i:j] += src[: j - i] * gain

def loop_to(x, n):
    if len(x) >= n: return x[:n]
    xf = int(min(len(x) // 3, 0.6 * SR))
    out = x.copy()
    while len(out) < n:
        a = out[-xf:] * np.linspace(1, 0, xf); b = x[:xf] * np.linspace(0, 1, xf)
        out = np.concatenate([out[:-xf], a + b, x[xf:]])
    return out[:n]

# ───────────── procedural sounds ─────────────
def s_rain(d=12, heavy=False):
    n = bandpass(noise(d), 900, 9000) * 0.6 + bandpass(noise(d), 200, 900) * (0.55 if heavy else 0.25)
    drops = np.zeros_like(n)
    for _ in range(int(d * (90 if heavy else 40))):
        place(drops, tone(rng.uniform(2500, 6000), 0.015, 0.004), rng.uniform(0, d - 0.05), rng.uniform(0.05, 0.25))
    return norm(n + drops * 0.4, 0.9)

def s_thunder(d=7):
    n = noise(d); lo = bandpass(n, 25, 160) * env_exp(len(n), 1.8)
    rumble = bandpass(noise(d), 60, 400) * env_exp(len(n), 1.2) * (0.5 + 0.5 * np.sin(t_(d) * 9))
    crack = np.zeros_like(n); crack[: int(0.5 * SR)] = bandpass(noise(0.5), 800, 6000) * env_exp(int(0.5 * SR), 0.08)
    return norm(lo + rumble * 0.6 + crack * 0.5, 0.95)

def s_wind(d=12):
    n = bandpass(noise(d), 150, 900)
    lfo = 0.55 + 0.45 * np.sin(2 * np.pi * 0.17 * t_(d) + 1) * np.sin(2 * np.pi * 0.07 * t_(d))
    return norm(n * lfo, 0.8)

def s_crickets(d=12):
    out = np.zeros(int(d * SR), dtype=np.float32)
    for v in range(4):
        f0 = rng.uniform(4200, 5200); rate = rng.uniform(2.6, 3.6); t0 = rng.uniform(0, 0.3)
        chirp = np.zeros(int(0.22 * SR), dtype=np.float32)
        for k in range(3):
            pulse = tone(f0, 0.03) * np.hanning(int(0.03 * SR))
            place(chirp, pulse, k * 0.055)
        k = 0
        while t0 + k / rate < d - 0.3:
            place(out, chirp, t0 + k / rate + rng.normal(0, 0.01), 0.35)
            k += 1
    return norm(out, 0.7)

def s_hens(d=14):
    out = np.zeros(int(d * SR), dtype=np.float32)
    t = 0.3
    while t < d - 0.6:
        for k in range(rng.integers(2, 6)):
            dur = rng.uniform(0.07, 0.14); f = rng.uniform(450, 900)
            tt = t_(dur); sweep = np.sin(2 * np.pi * (f * tt + 300 * tt * tt)) + 0.5 * np.sin(4 * np.pi * (f * tt + 300 * tt * tt))
            sweep *= np.hanning(len(tt)) * (0.6 + 0.4 * np.sin(2 * np.pi * 60 * tt))
            place(out, sweep.astype(np.float32), t + k * 0.13, 0.5)
        t += rng.uniform(1.2, 3.2)
    return norm(out, 0.8)

def s_rooster(d=3.4):
    tt = t_(d); out = np.zeros_like(tt)
    segs = [(0.0, 0.35, 520, 780), (0.45, 0.35, 600, 900), (0.9, 0.5, 650, 1000), (1.5, 1.2, 900, 520)]
    for s, dur, a, b in segs:
        t2 = t_(dur); f = a + (b - a) * (t2 / dur) ** 0.8
        ph = 2 * np.pi * np.cumsum(f) / SR
        y = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph)) * np.hanning(len(t2)) * (0.8 + 0.2 * np.sin(2 * np.pi * 28 * t2))
        place(out, y.astype(np.float32), s)
    return norm(out, 0.8)

def s_phone(d=2.2):
    out = np.zeros(int(d * SR), dtype=np.float32)
    for k in range(2):
        seg = (tone(440, 0.4) + tone(480, 0.4)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 20 * t_(0.4))))
        place(out, fade(seg.astype(np.float32), 0.01, 0.02), 0.05 + k * 0.6)
    return norm(out, 0.8)

def s_vibe(d=2.0):
    out = np.zeros(int(d * SR), dtype=np.float32)
    for k in range(4):
        place(out, fade(tone(150, 0.25, None, (1, 2)) * (0.6 + 0.4 * np.sin(2 * np.pi * 45 * t_(0.25))), 0.02, 0.03), k * 0.5)
    return norm(out + 0.15 * bandpass(noise(d), 100, 400), 0.8)

def s_notify(d=1.0):
    out = np.zeros(int(d * SR), dtype=np.float32)
    place(out, tone(880, 0.25, 0.08, (1, 2)), 0.0); place(out, tone(1320, 0.4, 0.12, (1, 2)), 0.14)
    return norm(out, 0.8)

def s_footsteps(d=8):
    out = np.zeros(int(d * SR), dtype=np.float32); t = 0.1; i = 0
    while t < d - 0.3:
        th = bandpass(noise(0.12), 60, 600) * env_exp(int(0.12 * SR), 0.03) + bandpass(noise(0.05), 800, 3000) * env_exp(int(0.05 * SR), 0.01) * 0.3
        place(out, th.astype(np.float32), t, 0.8 if i % 2 else 0.6); t += 0.52 + rng.normal(0, 0.015); i += 1
    return norm(out, 0.9)

def s_door(d=1.4):
    out = np.zeros(int(d * SR), dtype=np.float32)
    place(out, bandpass(noise(0.4), 40, 300) * env_exp(int(0.4 * SR), 0.07), 0.25, 1.0)
    place(out, tone(1900, 0.06, 0.01) * 0.3, 0.2); place(out, bandpass(noise(0.15), 600, 2500) * env_exp(int(0.15 * SR), 0.03) * 0.4, 0.22)
    return norm(out, 0.9)

def s_tin(d=6):
    out = np.zeros(int(d * SR), dtype=np.float32); t = 0.2
    while t < d - 0.4:
        f = rng.uniform(1500, 2300)
        place(out, tone(f, 0.25, 0.05, (1, 2.4, 3.7)), t, 0.7)
        t += 0.63 + rng.normal(0, 0.02)
    return norm(out, 0.8)

def s_murmur(d=12):
    n = bandpass(noise(d), 250, 2800)
    am = np.zeros(int(d * SR), dtype=np.float32)
    for k in range(6):
        am += np.abs(np.sin(2 * np.pi * rng.uniform(2.5, 5.5) * t_(d) + rng.uniform(0, 6)))
    am = np.convolve(am / 6, np.ones(2000) / 2000, mode="same")
    return norm(n * (0.25 + am), 0.7)

def s_beep(d=6):
    out = np.zeros(int(d * SR), dtype=np.float32); t = 0.1
    while t < d - 0.2:
        place(out, fade(tone(1000, 0.09), 0.005, 0.02), t, 0.8); t += 0.8
    return norm(out, 0.7)

def s_bell(d=1.6):
    out = np.zeros(int(d * SR), dtype=np.float32)
    for k in range(2): place(out, tone(2700, 0.7, 0.18, (1, 2.01, 3.2)), k * 0.22)
    return norm(out, 0.8)

def s_horn(d=1.6):
    t = t_(d); f = np.where(t < 1.1, 1, 0.9)
    y = (np.sign(np.sin(2 * np.pi * 180 * t * f)) * 0.5 + np.sin(2 * np.pi * 240 * t * f)) * np.minimum(1, t * 30) * np.exp(-np.maximum(0, t - 1.1) * 8)
    return norm(bandpass(y.astype(np.float32), 120, 2500), 0.9)

def s_crash(d=3.0):
    out = np.zeros(int(d * SR), dtype=np.float32)
    place(out, bandpass(noise(1.4), 80, 5000) * env_exp(int(1.4 * SR), 0.18), 0.0, 1.0)
    place(out, tone(55, 1.5, 0.35) * 1.0, 0.0)
    for k in range(6): place(out, tone(rng.uniform(900, 3000), 0.3, 0.06, (1, 2.7)) * 0.3, rng.uniform(0.05, 0.9))
    return norm(out, 0.95)

def s_cup(d=1.6):
    out = np.zeros(int(d * SR), dtype=np.float32)
    place(out, tone(3100, 0.12, 0.02, (1, 1.6, 2.4)), 0.0, 0.8); place(out, bandpass(noise(0.1), 2500, 9000) * env_exp(int(0.1 * SR), 0.02), 0.0, 0.6)
    for k in range(5): place(out, tone(rng.uniform(2200, 4500), 0.08, 0.015), 0.08 + k * rng.uniform(0.05, 0.1), 0.35)
    return norm(out, 0.9)

def s_plate(d=1.2):
    out = np.zeros(int(d * SR), dtype=np.float32)
    place(out, tone(2400, 0.4, 0.07, (1, 2.3, 3.9)), 0.0, 0.8); place(out, tone(1900, 0.3, 0.05, (1, 2.5)), 0.3, 0.5)
    return norm(out, 0.8)

def s_page(d=0.9):
    return norm(fade(bandpass(noise(d), 1500, 7000) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * t_(d)) ** 2), 0.05, 0.3), 0.7)

def s_heartbeat(d=8):
    out = np.zeros(int(d * SR), dtype=np.float32); t = 0.1
    while t < d - 0.6:
        place(out, tone(55, 0.16, 0.05, (1, 2)), t, 1.0); place(out, tone(48, 0.18, 0.06, (1, 2)), t + 0.28, 0.75); t += 1.0
    return norm(out, 0.9)

def s_clock(d=8):
    out = np.zeros(int(d * SR), dtype=np.float32)
    for k in range(int(d)): place(out, bandpass(noise(0.03), 1200, 4500) * env_exp(int(0.03 * SR), 0.006), k + 0.1, 0.9 if k % 2 else 0.6)
    return norm(out, 0.8)

def s_traffic(d=12):
    base = bandpass(noise(d), 60, 500) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t_(d))) + bandpass(noise(d), 500, 2500) * 0.12
    out = base.astype(np.float32)
    for k in range(3):
        at = rng.uniform(1, d - 2); sw = bandpass(noise(1.8), 300, 2500) * np.hanning(int(1.8 * SR)); place(out, sw.astype(np.float32), at, 0.5)
    return norm(out, 0.8)

def s_bus(d=3.5):
    return norm(bandpass(noise(d), 80, 1200) * np.hanning(int(d * SR)) ** 2, 0.9)

def s_birds(d=14):
    out = np.zeros(int(d * SR), dtype=np.float32); t = 0.4
    while t < d - 0.6:
        for k in range(rng.integers(2, 6)):
            dur = rng.uniform(0.06, 0.16); f0 = rng.uniform(2200, 4800); tt = t_(dur)
            ph = 2 * np.pi * np.cumsum(f0 + rng.uniform(-900, 900) * (tt / dur)) / SR
            place(out, (np.sin(ph) * np.hanning(len(tt))).astype(np.float32), t + k * rng.uniform(0.09, 0.18), 0.35)
        t += rng.uniform(0.8, 2.6)
    return norm(out, 0.7)

def s_sob(d=7):
    out = np.zeros(int(d * SR), dtype=np.float32); t = 0.2
    while t < d - 1.0:
        dur = rng.uniform(0.5, 0.9); tt = t_(dur); f = 300 - 90 * (tt / dur) + 8 * np.sin(2 * np.pi * 6 * tt)
        ph = 2 * np.pi * np.cumsum(f) / SR
        y = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)) * np.hanning(len(tt))
        y = y * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * tt) ** 2) + 0.2 * bandpass(noise(dur), 800, 3000) * np.hanning(len(tt))
        place(out, bandpass(y.astype(np.float32), 180, 2600), t, 0.6)
        t += dur + rng.uniform(0.5, 1.4)
    return norm(out, 0.7)

SYN = {
    "rain": lambda: s_rain(12), "rain_heavy": lambda: s_rain(12, True), "thunder": s_thunder, "wind": s_wind, "crickets": s_crickets,
    "hens": s_hens, "rooster": s_rooster, "phone": s_phone, "vibe": s_vibe, "notify": s_notify, "footsteps": s_footsteps,
    "door": s_door, "tin": s_tin, "crowd": s_murmur, "beep": s_beep, "bell": s_bell, "horn": s_horn, "crash": s_crash,
    "cup": s_cup, "plate": s_plate, "page": s_page, "heartbeat": s_heartbeat, "clock": s_clock, "traffic": s_traffic,
    "bus": s_bus, "birds": s_birds, "sob": s_sob, "thud": lambda: norm(bandpass(noise(0.6), 40, 250) * env_exp(int(0.6 * SR), 0.1), 0.9),
}
REAL_FOR = {"rain": "rain", "rain_heavy": "rain", "thunder": "thunder", "crickets": "crickets", "hens": "hens", "rooster": "rooster",
            "crowd": "crowd", "birds": "birds", "wind": "wind", "traffic": "traffic"}

_cache = {}
def get(name, use_real=True):
    if name in _cache: return _cache[name]
    x = None
    if use_real and name in REAL_FOR:
        try:
            x = real_sound(REAL_FOR[name])
        except Exception as e:
            print("  real fetch failed", name, e)
    if x is None:
        x = SYN[name]()
        print(f"  synthesised {name} ({len(x)/SR:.1f}s)")
    _cache[name] = x.astype(np.float32)
    return _cache[name]
