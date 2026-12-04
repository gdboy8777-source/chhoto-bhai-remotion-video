// Renders a handful of still frames (for visual QA) – usage: node tools/stills.mjs 100,2000,5000
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";

const frames = (process.argv[2] || "60").split(",").map((x) => Number(x.trim()));
const out = path.resolve("out/stills");
fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/remotion/index.ts"), publicDir: path.resolve("public") });
const comp = await selectComposition({ serveUrl, id: "Story" });
for (const f of frames) {
  await renderStill({ composition: comp, serveUrl, frame: f, output: path.join(out, `f${String(f).padStart(5, "0")}.png`), imageFormat: "png", timeoutInMS: 120000 });
  console.log("still", f);
}
