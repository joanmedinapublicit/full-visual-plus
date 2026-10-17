// What the scenes of this reel share, so they read as one film: real NASA photographs (public domain) cut out of
// their black sky, a star field that never stops moving, the two readings the whole reel weighs against each other
// (time in cyan, bone in amber), the X-ray femur and the clock.
import React from "react";
import { Img, staticFile } from "remotion";
import { ease, prog } from "../../../src/engine";

export const SLUG = "gravedad-edad";
export const asset = (name: string) => staticFile(`${SLUG}/${name}`);

/** time: younger. The reel's cool side */
export const CYAN = "#7FE7FF";
/** bone: older. The reel's warm side, the same amber as the key-word marker */
export const AMBER = "#FFB547";
export const RED = "#FF5A5F";
export const INK = "#FFFFFF";
export const DIM = "#9AA6C2";
export const MONO = "'JetBrains Mono', monospace";
export const UI = "Figtree, sans-serif";

export const clamp01 = (k: number) => Math.max(0, Math.min(1, k));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** 0,005 the Spanish way */
export const es = (n: number, digits = 0) =>
  n.toLocaleString("es-ES", { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: Math.abs(n) >= 10000 });

/** the sky: three layers of stars at three depths, drifting at three speeds, each one breathing on its own */
export const Stars: React.FC<{ f: number; seed?: number; n?: number; speed?: number; streak?: number; o?: number }> = ({ f, seed = 1, n = 150, speed = 1, streak = 0, o = 1 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: o }}>
    {Array.from({ length: n }, (_, i) => {
      const depth = rnd(i, seed) < 0.6 ? 0.25 : rnd(i, seed) < 0.9 ? 0.55 : 1;
      const x0 = rnd(i, seed + 1) * 1180 - 50;
      const y = rnd(i, seed + 2) * 1920;
      const x = ((x0 - f * 0.35 * speed * depth) % 1180 + 1180) % 1180 - 50;
      const r = 0.7 + depth * 1.5 * rnd(i, seed + 3);
      const tw = 0.55 + 0.45 * Math.sin(f / (11 + 9 * rnd(i, seed + 4)) + i);
      const len = streak * depth * 90;
      return len > 2 ? (
        <line key={i} x1={x} y1={y} x2={x + len} y2={y} stroke="#DDE8FF" strokeWidth={r * 1.2} strokeLinecap="round" opacity={0.5 * tw} />
      ) : (
        <circle key={i} cx={x} cy={y} r={r} fill={depth === 1 && rnd(i, seed + 5) < 0.3 ? "#CFE3FF" : "#FFFFFF"} opacity={(0.25 + 0.6 * depth) * tw} />
      );
    })}
  </svg>
);

/** a darkening behind the caption band, so the words read over a photograph */
export const CaptionShade: React.FC<{ to?: number; o?: number }> = ({ to = 640, o = 1 }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: to, opacity: o, background: "linear-gradient(180deg, rgba(4,6,13,0.92) 0%, rgba(4,6,13,0.78) 55%, rgba(4,6,13,0) 100%)" }} />
);

/** the Earth under McCandless (STS-41B, NASA s84-27017), turning slowly under everything */
export const Earth: React.FC<{ f: number; top?: number; w?: number; o?: number; drift?: number }> = ({ f, top = 1020, w = 2100, o = 1, drift = 0.22 }) => (
  <Img
    src={asset("earth-mcc.png")}
    style={{ position: "absolute", left: (1080 - w) / 2 - 60 + ((f * drift) % 120), top, width: w, height: (w * 677) / 1400, opacity: o }}
  />
);

/** a reading: a small caps label over a big monospaced number, in frosted glass with a coloured edge */
export const Readout: React.FC<{
  x: number;
  y: number;
  label: string;
  value: string;
  unit?: string;
  color: string;
  scale?: number;
  glow?: number;
  anchor?: "left" | "center" | "right";
  style?: React.CSSProperties;
}> = ({ x, y, label, value, unit, color, scale = 1, glow = 0.35, anchor = "left", style }) => {
  const tx = anchor === "left" ? "0%" : anchor === "center" ? "-50%" : "-100%";
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translateX(${tx}) scale(${scale})`,
        transformOrigin: anchor === "left" ? "left top" : anchor === "center" ? "center top" : "right top",
        padding: "18px 30px 20px",
        borderRadius: 30,
        background: "rgba(8,13,28,0.62)",
        backdropFilter: "blur(16px)",
        border: `2px solid ${color}`,
        boxShadow: `0 0 ${50 * glow + 10}px ${color}${Math.round(glow * 120).toString(16).padStart(2, "0")}, inset 0 0 30px rgba(255,255,255,0.04)`,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      <div style={{ fontFamily: UI, fontSize: 32, fontWeight: 700, letterSpacing: 3, color, opacity: 0.9, lineHeight: "38px" }}>{label}</div>
      <div style={{ fontFamily: MONO, fontSize: 76, fontWeight: 700, color: INK, lineHeight: "86px", letterSpacing: -1 }}>
        {value}
        {unit && <span style={{ fontSize: 44, color, marginLeft: 12, fontWeight: 400 }}>{unit}</span>}
      </div>
    </div>
  );
};

/** a long bone seen in X-ray, from joint a to joint b. `loss` 0..1 empties its spongy inside: the holes in the
 *  lattice grow and the struts thin, which is what losing density looks like on a scan. */
export const Bone: React.FC<{
  id: string;
  a: [number, number];
  b: [number, number];
  w: number;
  f: number;
  loss?: number;
  color?: string;
  o?: number;
  glow?: number;
}> = ({ id, a, b, w, f, loss = 0, color = CYAN, o = 1, glow = 1 }) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const knob = w * 0.95;
  // the outline of a long bone, along +x from 0 to len: a knob at each end, a shaft waisted in the middle
  const s = w * 0.42;
  const d = `M ${knob * 0.6} ${-knob * 0.85}
    C ${knob * 1.4} ${-knob * 0.9} ${knob * 1.5} ${-s} ${knob * 2.1} ${-s}
    L ${len - knob * 2.1} ${-s}
    C ${len - knob * 1.5} ${-s} ${len - knob * 1.4} ${-knob * 0.95} ${len - knob * 0.55} ${-knob * 0.9}
    C ${len + knob * 0.35} ${-knob * 0.8} ${len + knob * 0.35} ${knob * 0.8} ${len - knob * 0.55} ${knob * 0.9}
    C ${len - knob * 1.4} ${knob * 0.95} ${len - knob * 1.5} ${s} ${len - knob * 2.1} ${s}
    L ${knob * 2.1} ${s}
    C ${knob * 1.5} ${s} ${knob * 1.4} ${knob * 0.9} ${knob * 0.6} ${knob * 0.85}
    C ${-knob * 0.4} ${knob * 0.7} ${-knob * 0.4} ${-knob * 0.7} ${knob * 0.6} ${-knob * 0.85} Z`;
  const cells = 46;
  return (
    <g transform={`translate(${a[0]} ${a[1]}) rotate(${ang})`} opacity={o}>
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={d} />
        </clipPath>
        <linearGradient id={`${id}-fill`} x1="0" y1={-knob} x2="0" y2={knob} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={color} stopOpacity={0.95} />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0.55} />
          <stop offset="1" stopColor={color} stopOpacity={0.95} />
        </linearGradient>
        <filter id={`${id}-glow`} x="-30%" y="-80%" width="160%" height="260%">
          <feGaussianBlur stdDeviation={w * 0.35} />
        </filter>
      </defs>
      {/* the glow it gives off on the plate */}
      <path d={d} fill={color} opacity={0.55 * glow} filter={`url(#${id}-glow)`} />
      <path d={d} fill={`url(#${id}-fill)`} opacity={0.62} />
      <g clipPath={`url(#${id}-clip)`}>
        {/* the spongy lattice: a honeycomb whose holes open as density is lost */}
        {Array.from({ length: cells }, (_, i) => {
          const u = rnd(i, 3);
          const v = rnd(i, 7) * 2 - 1;
          const x = u * len;
          const end = Math.min(x, len - x) < knob * 2.2;
          const y = v * (end ? knob * 0.75 : s * 0.75);
          const r = (end ? w * 0.12 : w * 0.08) * (0.6 + rnd(i, 9) * 0.6) * (0.25 + 1.35 * loss) + Math.sin(f / 23 + i) * 0.3;
          return <circle key={i} cx={x} cy={y} r={Math.max(0.5, r)} fill="#061426" opacity={0.12 + 0.36 * loss} />;
        })}
        {/* the hard cortex along each edge of the shaft, thinning with the loss */}
        <rect x={knob * 1.8} y={-s} width={len - knob * 3.6} height={s * (0.34 - 0.2 * loss)} fill="#FFFFFF" opacity={0.75} />
        <rect x={knob * 1.8} y={s - s * (0.34 - 0.2 * loss)} width={len - knob * 3.6} height={s * (0.34 - 0.2 * loss)} fill="#FFFFFF" opacity={0.75} />
      </g>
      <path d={d} fill="none" stroke="#FFFFFF" strokeWidth={2.4} opacity={0.85} />
    </g>
  );
};

/** a clock face with a sweeping second hand. `t` is its own time in seconds, so two clocks can drift apart */
export const Clock: React.FC<{ x: number; y: number; r: number; t: number; color: string; label: string; o?: number; scale?: number }> = ({ x, y, r, t, color, label, o = 1, scale = 1 }) => {
  const sec = (t % 60) * 6;
  const min = ((t / 60) % 60) * 6;
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2 + 80, opacity: o, transform: `scale(${scale})`, transformOrigin: `${r}px ${r}px` }}>
      <svg width={r * 2} height={r * 2} viewBox={`${-r} ${-r} ${r * 2} ${r * 2}`}>
        <defs>
          <radialGradient id={`clk-${label}`} cx="0" cy="0" r={r} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#14203A" />
            <stop offset="1" stopColor="#070B16" />
          </radialGradient>
        </defs>
        <circle r={r - 3} fill={`url(#clk-${label})`} stroke={color} strokeWidth={4} />
        <circle r={r - 3} fill="none" stroke={color} strokeWidth={22} opacity={0.12} />
        {Array.from({ length: 60 }, (_, i) => {
          const big = i % 5 === 0;
          const a = (i * 6 * Math.PI) / 180;
          const r1 = r - 16;
          const r2 = r - (big ? 44 : 26);
          return <line key={i} x1={Math.sin(a) * r1} y1={-Math.cos(a) * r1} x2={Math.sin(a) * r2} y2={-Math.cos(a) * r2} stroke={big ? INK : DIM} strokeWidth={big ? 5 : 2} strokeLinecap="round" />;
        })}
        <line x1={0} y1={0} x2={Math.sin((min * Math.PI) / 180) * r * 0.55} y2={-Math.cos((min * Math.PI) / 180) * r * 0.55} stroke={INK} strokeWidth={10} strokeLinecap="round" />
        <line x1={-Math.sin((sec * Math.PI) / 180) * r * 0.18} y1={Math.cos((sec * Math.PI) / 180) * r * 0.18} x2={Math.sin((sec * Math.PI) / 180) * r * 0.8} y2={-Math.cos((sec * Math.PI) / 180) * r * 0.8} stroke={color} strokeWidth={5} strokeLinecap="round" />
        <circle r={10} fill={color} />
      </svg>
      <div style={{ position: "absolute", left: 0, width: r * 2, top: r * 2 + 18, textAlign: "center", fontFamily: UI, fontWeight: 700, fontSize: 38, letterSpacing: 2, color }}>{label}</div>
    </div>
  );
};

/** the scan line that turns a photograph into an X-ray as it passes */
export const ScanLine: React.FC<{ x: number; w: number; y: number; o?: number; color?: string }> = ({ x, w, y, o = 1, color = CYAN }) => (
  <div style={{ position: "absolute", left: x, top: y - 60, width: w, height: 120, opacity: o, pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: 60, background: `linear-gradient(180deg, rgba(127,231,255,0) 0%, ${color}55 100%)` }} />
    <div style={{ position: "absolute", left: 0, top: 58, width: w, height: 4, background: color, boxShadow: `0 0 24px 6px ${color}` }} />
  </div>
);

/** small helper: a number of frames into a word, eased */
export const k = (f: number, at: number, dur: number) => prog(f, at, dur, ease.out);
