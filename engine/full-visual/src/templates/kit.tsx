// Plus, Biblioteca de escenas: what every template shares. A template is a scene whose content comes from
// reels/<slug>/scenes.json instead of code, and whose every move is still tied to a spoken word.
// Cues are written as words of the scene ("2023.", "it#2" for the second "it"); a missing cue throws the same error
// as cue() does, so a template can never silently drift off its word.
import React from "react";
import { Img, staticFile } from "remotion";
import { useReel, useScene } from "../engine";
import { LEAD } from "../engine/Stage";
import { useLightness } from "../engine/Ground";

/** a cue written as "word" or "word#2" */
export type Cue = string;

export function useCues() {
  const s = useScene();
  const enter = s.scene.index === 0 ? -14 : s.scene.from - LEAD; // the hook is already moving on frame 0
  const at = (ref: Cue | undefined, fallback: number = enter): number => {
    if (ref === undefined || ref === null || ref === "") return fallback;
    const [tok, n] = String(ref).split("#");
    return s.cue(tok, n ? parseInt(n, 10) : 1);
  };
  const ends = (ref: Cue | undefined, dur: number, fallback?: number): number =>
    ref ? Math.max(enter, at(ref) - dur) : fallback ?? enter;
  return { ...s, enter, at, ends };
}

export type Tone = "ink" | "dim" | "alarm" | "ok" | "positive" | "brand" | "link";

/** the colours a template may use, for the ground under it at this frame */
export function usePalette() {
  const { theme } = useReel();
  const { ground } = useScene();
  const light = useLightness() > 0.5;
  const tone = (t: Tone | undefined) =>
    !t || t === "ink" ? ground.ink : t === "dim" ? ground.dim : (theme.roles as Record<string, string>)[t] ?? ground.ink;
  return {
    ...ground,
    light,
    tone,
    shadow: light ? "0 24px 60px rgba(0,0,0,0.10), 0 2px 6px rgba(0,0,0,0.06)" : "0 24px 70px rgba(0,0,0,0.55)",
    raised: light ? "#FFFFFF" : lift(ground.card, 0.04),
    roles: theme.roles,
    font: theme.font,
  };
}

function lift(hex: string, k: number) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * k));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

/** an image the reel brought in reels/<slug>/assets/ (render.mjs copies them beside the voice) */
export const Asset: React.FC<{ src: string; style?: React.CSSProperties }> = ({ src, style }) => {
  const { slug } = useReel();
  const url = /^https?:\/\//.test(src) ? src : staticFile(`${slug}/${src}`);
  return <Img src={url} style={{ objectFit: "contain", ...style }} />;
};

/** numbers the way the reel's language writes them: 1,000.5 in English, 1.000,5 in Spanish, Catalan, Portuguese */
export function useNumber() {
  const { language } = useReel();
  const locale = language && !language.startsWith("en") ? language : "en-US";
  return (n: number, decimals = 0) =>
    new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: true }).format(n);
}

/** a breath so a held frame is never dead: a few pixels, slower than anything else on screen */
export const idle = (f: number, amp = 4, period = 190) => Math.sin((f / period) * Math.PI * 2) * amp;

/** the one grey line that cites a source, at the foot of the stage */
export const Source: React.FC<{ text?: string; at: number; y?: number }> = ({ text, at, y = 1376 }) => {
  const { f } = useScene();
  const p = usePalette();
  if (!text || f < at) return null;
  const k = Math.min(1, (f - at) / 10);
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: y, textAlign: "center", fontFamily: p.font.ui, fontSize: 32, color: p.dim, opacity: k, filter: k < 1 ? `blur(${((1 - k) * 8).toFixed(1)}px)` : undefined }}>
      {text}
    </div>
  );
};

/** checks a template's own props at render time, with a message that names the scene */
export function need<T>(value: T | undefined, what: string, scene: string): T {
  if (value === undefined || value === null || (Array.isArray(value) && value.length === 0)) {
    throw new Error(`scenes.json, scene "${scene}": ${what} is missing. node scripts/plus/scenes.mjs <slug> lists what each template needs.`);
  }
  return value;
}
