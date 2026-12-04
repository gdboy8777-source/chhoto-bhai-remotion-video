# ছোট ভাই — Remotion code-animated Bangla story video

* Style: strictly the "Best style" pack (flat SVG characters, aubergine ink outlines, toon shading, line-boil, grain, handheld camera, speech bubbles).
* New characters, backgrounds and props for this story (`src/remotion/Character.tsx`, `Backgrounds.tsx`, `Props.tsx`).
* Narration synced: `tools/align.py` aligns the script (`src/data/script.txt`) to the narration audio (silence-based forced alignment) → `src/data/timeline.json` (340 timed units).
* Storyboard / shot list: `src/story/shots.ts`, speakers: `src/story/units.ts`, SFX plan: `tools/mix_audio.py` (low volume).
* Rendering happens on GitHub Actions (parallel chunks): see `.github/workflows/render.yml`.
