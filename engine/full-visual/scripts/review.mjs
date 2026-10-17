#!/usr/bin/env node
// review.mjs <slug> <mp4> [--from s] [--refs a.mp4,b.mp4]
// Contract: a render -> reels/<slug>/review/, the pictures a review pass is read from. Prints every path written.
//   hook.png         the first 3 s (0, 0.25, 0.5, 0.75, 1, 1.5, 2, 3 s), with each --refs reel's same times stacked
//                    under it, so the first second is judged against the references, not alone
//   seam-NN-<id>.png 16 consecutive frames around every handover (8 before the boundary, 8 from it), the boundary
//                    placed where the engine places it (timeline.ts: the middle of the silence before the scene)
// --from s: the mp4 is a partial render that starts at s seconds of the reel (render.mjs --from s).
// Reads frames only: nothing is judged here. The agent reads every strip at full size and looks for a jump, a pop,
// a bare or half-drawn frame, an object that vanishes before the next scene takes it, still text that is blurred.
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined);
const [slug, mp4] = args;
if (!slug || !mp4 || !existsSync(mp4)) {
  console.error("usage: node scripts/review.mjs <slug> <mp4> [--from s] [--refs a.mp4,b.mp4]");
  process.exit(1);
}
const reel = path.join(ROOT, "reels", slug);
const words = JSON.parse(readFileSync(path.join(reel, "words.json"), "utf8"));
const offset = Number(opt("--from") ?? 0);
const out = path.join(reel, "review");
mkdirSync(out, { recursive: true });

const run = (cmd, a) => {
  const r = spawnSync(cmd, a, { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`${cmd} failed: ${r.stderr.slice(-400)}`);
  return r.stdout;
};
const probe = (f) => {
  const [rate, dur] = run("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate:format=duration", "-of", "csv=p=0", f]).trim().split(/\r?\n/);
  const [n, d] = rate.split("/").map(Number);
  return { fps: n / (d || 1), duration: Number(dur) };
};

// one strip of frames at the given times (seconds of this file), tiled in one row
function strip(file, times, w, name) {
  const tmp = path.join(out, `.${name}`);
  mkdirSync(tmp, { recursive: true });
  times.forEach((t, i) => run("ffmpeg", ["-v", "error", "-y", "-ss", Math.max(0, t).toFixed(4), "-i", file, "-frames:v", "1", "-vf", `scale=${w}:-2`, path.join(tmp, `${String(i).padStart(2, "0")}.png`)]));
  const png = path.join(out, `${name}.png`);
  run("ffmpeg", ["-v", "error", "-y", "-i", path.join(tmp, "%02d.png"), "-vf", `tile=${times.length}x1`, "-frames:v", "1", png]);
  rmSync(tmp, { recursive: true, force: true });
  return png;
}

const written = [];
const { fps, duration } = probe(mp4);

// the hook, against the references
const HOOK = [0, 0.25, 0.5, 0.75, 1, 1.5, 2, 3];
if (offset === 0) {
  const rows = [strip(mp4, HOOK, 270, "hook-ours")];
  for (const [i, ref] of (opt("--refs") ?? "").split(",").filter(Boolean).entries()) {
    if (!existsSync(ref)) throw new Error(`reference not found: ${ref}`);
    rows.push(strip(ref, HOOK, 270, `hook-ref-${i}`));
  }
  const hook = path.join(out, "hook.png");
  if (rows.length === 1) run("ffmpeg", ["-v", "error", "-y", "-i", rows[0], hook]);
  else run("ffmpeg", ["-v", "error", "-y", ...rows.flatMap((r) => ["-i", r]), "-filter_complex", `${rows.map((_, i) => `[${i}]`).join("")}vstack=inputs=${rows.length}`, hook]);
  rows.forEach((r) => rmSync(r, { force: true }));
  written.push(hook);
}

// every handover, frame by frame
const step = 1 / fps;
words.scenes.forEach((s, i) => {
  if (i === 0) return;
  const a = words.words[s.firstWord - 1].e, b = words.words[s.firstWord].t;
  const at = Math.round(((a + b) / 2) * 60) / 60 - offset; // the engine's boundary, in this file's seconds
  if (at < 8 * step || at > duration - 8 * step) return; // outside a partial render
  const times = Array.from({ length: 16 }, (_, k) => at + (k - 8) * step + step / 2);
  const name = `seam-${String(i).padStart(2, "0")}-${s.id}`;
  const tmp = strip(mp4, times, 270, name);
  // two rows of eight, read left to right: the top row is the outgoing scene, the bottom row starts on the boundary
  run("ffmpeg", ["-v", "error", "-y", "-i", tmp, "-filter_complex", "[0]crop=iw/2:ih:0:0[a];[0]crop=iw/2:ih:iw/2:0[b];[a][b]vstack", path.join(out, `${name}.tmp.png`)]);
  rmSync(tmp, { force: true });
  run("ffmpeg", ["-v", "error", "-y", "-i", path.join(out, `${name}.tmp.png`), tmp]);
  rmSync(path.join(out, `${name}.tmp.png`), { force: true });
  written.push(`${tmp}  (${s.id}, boundary at ${(at + offset).toFixed(2)} s)`);
});

for (const w of written) console.log(w);
console.log(`${written.length} strips in ${out}: read each one at full size before anyone sees the render`);
