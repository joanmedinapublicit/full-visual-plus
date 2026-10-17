// The real marks, drawn from their published SVGs (paths.ts is generated from the files, never typed), bare: no tile,
// no circle. Hugging Face's mark is an emoji face, so its expression is a state it can change in place (worry 0 = the
// logo exactly as published).
import React from "react";
import { HF_PATHS, MARKS } from "./paths";

export type MarkName = keyof typeof MARKS;

/** a single-colour mark, `size` px square */
export const Mark: React.FC<{ name: MarkName; size: number; color?: string; style?: React.CSSProperties }> = ({ name, size, color = "#fff", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block", flex: "none", overflow: "visible", ...style }}>
    <path d={MARKS[name]} fill={color} />
  </svg>
);

/** the same mark inside an svg already in page space: centred on (x, y), `size` px */
export const MarkG: React.FC<{ name: MarkName; x: number; y: number; size: number; color?: string; opacity?: number }> = ({ name, x, y, size, color = "#fff", opacity = 1 }) => (
  <g transform={`translate(${(x - size / 2).toFixed(2)} ${(y - size / 2).toFixed(2)}) scale(${(size / 24).toFixed(4)})`} opacity={opacity}>
    <path d={MARKS[name]} fill={color} />
  </g>
);

/** Meta's own blue */
export const META_BLUE = "#0082FB";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const HFp = (i: number, opacity = 1) => (
  <path key={i} d={HF_PATHS[i].d} fill={HF_PATHS[i].fill} fillRule={HF_PATHS[i].evenodd ? "evenodd" : undefined} clipRule={HF_PATHS[i].evenodd ? "evenodd" : undefined} opacity={opacity} />
);

/**
 * Hugging Face's logo (95 x 88 units in its file), centred on (x, y), `size` px wide.
 * worry 0: as published (laughing, eyes closed in joy). worry 1: the same face scared: eyes open wide under raised
 * brows, the laugh closed to a small wavy mouth. Face, rim, cheeks and hands are the file's own paths throughout.
 */
export const HFLogo: React.FC<{ x: number; y: number; size: number; worry?: number; dx?: number }> = ({ x, y, size, worry = 0, dx = 0 }) => {
  const s = size / 95;
  const w = Math.max(0, Math.min(1, worry));
  return (
    <g transform={`translate(${(x - size / 2 + dx).toFixed(2)} ${(y - (88 * s) / 2).toFixed(2)}) scale(${s.toFixed(4)})`}>
      {HFp(0)}
      {HFp(1)}
      {HFp(2, 1 - w)}
      <g opacity={w}>
        <ellipse cx={35.2} cy={31.6} rx={4.4} ry={lerp(3, 5.4, w)} fill="#3A3B45" />
        <ellipse cx={58.9} cy={31.6} rx={4.4} ry={lerp(3, 5.4, w)} fill="#3A3B45" />
        <circle cx={36.5} cy={29.8} r={1.5} fill="#fff" />
        <circle cx={60.2} cy={29.8} r={1.5} fill="#fff" />
        <path d={`M29.5 ${lerp(25, 22.4, w)} Q35 ${lerp(23, 18.6, w)} 40.4 ${lerp(24, 23.6, w)}`} stroke="#3A3B45" strokeWidth={2.3} strokeLinecap="round" fill="none" />
        <path d={`M54 ${lerp(24, 23.6, w)} Q59.4 ${lerp(23, 18.6, w)} 64.9 ${lerp(25, 22.4, w)}`} stroke="#3A3B45" strokeWidth={2.3} strokeLinecap="round" fill="none" />
      </g>
      {HFp(3, 1 - w)}
      {HFp(4, 1 - w)}
      <path d="M39.5 50.6 Q43 47.6 46.5 50.3 Q50 52.9 54.2 49.9 L54.2 52.7 Q50 56.6 46.5 54.1 Q43 51.9 39.5 54.5 Z" fill="#3A3B45" opacity={w} />
      {HFp(5)}
      {HFp(6)}
      {HFp(7)}
      {HFp(8)}
    </g>
  );
};
