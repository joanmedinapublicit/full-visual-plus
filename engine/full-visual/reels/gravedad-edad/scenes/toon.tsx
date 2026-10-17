// The illustrated world of this reel, in the house's manner (virus-cancer, metro): a colourful sky with depth, a
// drawn astronaut with a face, the real Earth (NASA's Blue Marble) as a lit globe, and numbers written into the
// picture itself, never in a card.
import React from "react";
import { Img } from "remotion";
import { asset, clamp01, lerp, rnd } from "./kit";

export const P = {
  sky0: "#0B0726",
  sky1: "#1D0E4F",
  neb1: "#7B2CBF",
  neb2: "#00B4D8",
  neb3: "#FF4FA3",
  suit: "#F4F1FA",
  suitShade: "#C9C3DD",
  suitLine: "#8E86AE",
  accent: "#FF7A2F",
  accent2: "#FFD23F",
  visor0: "#2B1A6B",
  visor1: "#5B3FD0",
  cyan: "#5CF2FF",
  amber: "#FFB547",
  bone: "#FFF6E3",
  boneShade: "#F2D9A8",
  marrow: "#FF6B8B",
  xray: "#3FA9FF",
};

/** a nebula sky: deep violet with drifting clouds of magenta and teal, and stars of three sizes */
export const Sky: React.FC<{ f: number; seed?: number; speed?: number; streak?: number }> = ({ f, seed = 1, speed = 1, streak = 0 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
    <defs>
      <linearGradient id={`sky-${seed}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={P.sky0} />
        <stop offset="0.55" stopColor={P.sky1} />
        <stop offset="1" stopColor="#120A38" />
      </linearGradient>
      {[P.neb1, P.neb2, P.neb3].map((c, i) => (
        <radialGradient key={i} id={`neb-${seed}-${i}`}>
          <stop offset="0" stopColor={c} stopOpacity={0.55} />
          <stop offset="0.5" stopColor={c} stopOpacity={0.18} />
          <stop offset="1" stopColor={c} stopOpacity={0} />
        </radialGradient>
      ))}
    </defs>
    <rect width={1080} height={1920} fill={`url(#sky-${seed})`} />
    <ellipse cx={180 + 30 * Math.sin(f / 200)} cy={700} rx={620} ry={420} fill={`url(#neb-${seed}-0)`} />
    <ellipse cx={980 - 20 * Math.sin(f / 240)} cy={420} rx={520} ry={360} fill={`url(#neb-${seed}-2)`} opacity={0.7} />
    <ellipse cx={760} cy={1200 + 20 * Math.sin(f / 180)} rx={600} ry={380} fill={`url(#neb-${seed}-1)`} opacity={0.55} />
    {Array.from({ length: 190 }, (_, i) => {
      const depth = rnd(i, seed) < 0.62 ? 0.25 : rnd(i, seed) < 0.9 ? 0.6 : 1;
      const x0 = rnd(i, seed + 1) * 1180 - 50;
      const y = rnd(i, seed + 2) * 1920;
      const x = ((x0 - f * 0.4 * speed * depth) % 1180 + 1180) % 1180 - 50;
      const r = 0.8 + depth * 2 * rnd(i, seed + 3);
      const tw = 0.55 + 0.45 * Math.sin(f / (10 + 9 * rnd(i, seed + 4)) + i);
      const hue = rnd(i, seed + 5);
      const c = hue < 0.15 ? "#FFE3A3" : hue < 0.3 ? "#A9E9FF" : hue < 0.4 ? "#FFB3DE" : "#FFFFFF";
      const len = streak * depth * 110;
      if (len > 2) return <line key={i} x1={x} y1={y} x2={x + len} y2={y} stroke={c} strokeWidth={r} strokeLinecap="round" opacity={0.6 * tw} />;
      return depth === 1 && hue > 0.8 ? (
        <g key={i} opacity={tw}>
          <path d={`M ${x} ${y - r * 4} L ${x + r * 0.8} ${y} L ${x} ${y + r * 4} L ${x - r * 0.8} ${y} Z M ${x - r * 4} ${y} L ${x} ${y + r * 0.8} L ${x + r * 4} ${y} L ${x} ${y - r * 0.8} Z`} fill={c} />
        </g>
      ) : (
        <circle key={i} cx={x} cy={y} r={r} fill={c} opacity={(0.3 + 0.6 * depth) * tw} />
      );
    })}
  </svg>
);

/** the real Earth (Apollo 17's Blue Marble, NASA), as a turning lit globe with its blue air around it */
export const Globe: React.FC<{ f: number; cx: number; cy: number; r: number; o?: number; spin?: number }> = ({ f, cx, cy, r, o = 1, spin = 0.03 }) => {
  // the photo's disc fills 0.77 of its 1920 frame, centred: scale it so its disc is our r
  const disc = 1920 * 0.322;
  const s = r / disc;
  return (
    <div style={{ position: "absolute", left: cx - r * 1.3, top: cy - r * 1.3, width: r * 2.6, height: r * 2.6, opacity: o }}>
      {/* the atmosphere's halo */}
      <div style={{ position: "absolute", inset: 0, borderRadius: 9999, background: `radial-gradient(circle closest-side, rgba(120,200,255,0) 0%, rgba(120,200,255,0) 74%, rgba(110,200,255,0.75) 77%, rgba(90,140,255,0.28) 83%, rgba(80,120,255,0) 100%)` }} />
      <div style={{ position: "absolute", left: r * 0.3, top: r * 0.3, width: r * 2, height: r * 2, borderRadius: 9999, overflow: "hidden" }}>
        <Img
          src={asset("blue-marble.jpg")}
          style={{ position: "absolute", left: r - 960 * s, top: r - 960 * s, width: 1920 * s, height: 1920 * s, transform: `rotate(${f * spin}deg)`, filter: "saturate(1.35) contrast(1.08)" }}
        />
        {/* night side and a rim of light */}
        <div style={{ position: "absolute", inset: 0, borderRadius: 9999, background: "radial-gradient(circle at 34% 30%, rgba(255,255,255,0.12) 0%, rgba(0,0,0,0) 40%, rgba(10,4,40,0.55) 78%, rgba(10,4,40,0.85) 100%)" }} />
        <div style={{ position: "absolute", inset: 0, borderRadius: 9999, boxShadow: "inset 0 0 40px 8px rgba(120,210,255,0.55)" }} />
      </div>
    </div>
  );
};

/** a drawn astronaut, in a 600 x 820 box around its middle. `xray` 0..1 turns the suit to glass and shows the
 *  skeleton; `loss` 0..1 empties the bones and yellows them; `look` points the eyes. */
/** where a point of the astronaut's own drawing lands on screen */
export const astroPt = (x: number, y: number, s: number, rot: number, lx: number, ly: number): [number, number] => {
  const r = (rot * Math.PI) / 180;
  return [x + s * (lx * Math.cos(r) - ly * Math.sin(r)), y + s * (lx * Math.sin(r) + ly * Math.cos(r))];
};
/** his raised right hand and his lower left hand, in his own units */
export const HAND_R: [number, number] = [272, -292];
export const HAND_L: [number, number] = [-250, 110];

export const Astro: React.FC<{
  f: number;
  x: number;
  y: number;
  s?: number;
  rot?: number;
  xray?: number;
  loss?: number;
  look?: [number, number];
  blink?: boolean;
  wave?: number;
  id?: string;
}> = ({ f, x, y, s = 1, rot = 0, xray = 0, loss = 0, look = [0.2, 0.1], blink = true, wave = 0, id = "a" }) => {
  const suitO = 1 - 0.78 * xray;
  const line = P.suitLine;
  const open = blink && Math.floor(f + 23) % 150 < 5 ? 0.12 : 1;
  const arm = Math.sin(f / 28) * 6 + wave * 40;
  // limbs as thick rounded strokes; joints as orange rings
  const limb = (d: string, w: number, key: string) => (
    <g key={key}>
      <path d={d} stroke={line} strokeWidth={w + 8} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={suitO} />
      <path d={d} stroke={P.suit} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={suitO} />
      <path d={d} stroke={P.suitShade} strokeWidth={w * 0.35} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.6 * suitO} transform="translate(10 6)" />
    </g>
  );
  const boneCol = mixHex(P.bone, "#D9B36A", loss);
  const bone = (a: [number, number], b: [number, number], w: number, key: string) => <XBone key={key} id={`${id}-${key}`} a={a} b={b} w={w} f={f} loss={loss} col={boneCol} o={xray} />;
  return (
    <div style={{ position: "absolute", left: x - 300, top: y - 410, width: 600, height: 820, transform: `rotate(${rot}deg) scale(${s})` }}>
      <svg width={600} height={820} viewBox="-300 -410 600 820" style={{ overflow: "visible" }}>
        <defs>
          <radialGradient id={`${id}-visor`} cx="-0.2" cy="-0.3" r="1.1">
            <stop offset="0" stopColor={P.visor1} />
            <stop offset="0.7" stopColor={P.visor0} />
            <stop offset="1" stopColor="#120840" />
          </radialGradient>
          <linearGradient id={`${id}-pack`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#E9E5F5" />
            <stop offset="1" stopColor="#A49DC2" />
          </linearGradient>
        </defs>
        {/* backpack */}
        <rect x={-150} y={-200} width={300} height={330} rx={50} fill={`url(#${id}-pack)`} stroke={line} strokeWidth={6} opacity={suitO} />
        <rect x={-120} y={-170} width={36} height={90} rx={14} fill={P.accent} opacity={suitO} />
        {/* legs */}
        {limb("M -70 140 C -90 230 -120 290 -150 360", 104, "legL")}
        {limb("M 70 140 C 100 220 150 280 190 330", 104, "legR")}
        <ellipse cx={-160} cy={385} rx={66} ry={44} fill="#6E6890" opacity={suitO} transform="rotate(-20 -160 385)" />
        <ellipse cx={205} cy={352} rx={66} ry={44} fill="#6E6890" opacity={suitO} transform="rotate(35 205 352)" />
        {/* the orange bands on the thighs, like the real suits' */}
        <path d="M -128 190 L -40 206" stroke={P.accent} strokeWidth={18} strokeLinecap="round" opacity={suitO} />
        <path d="M 52 196 L 140 172" stroke={P.accent} strokeWidth={18} strokeLinecap="round" opacity={suitO} />
        {/* arms */}
        {limb(`M -150 -90 C -230 -40 -260 ${20 - arm} -250 ${90 - arm}`, 88, "armL")}
        {limb(`M 150 -90 C 240 -130 ${280 + arm * 0.3} ${-200 - arm} ${270 + arm * 0.5} ${-270 - arm}`, 88, "armR")}
        <circle cx={-250} cy={110 - arm} r={46} fill={P.accent} stroke="#C2531A" strokeWidth={6} opacity={suitO} />
        <circle cx={272 + arm * 0.5} cy={-292 - arm} r={46} fill={P.accent} stroke="#C2531A" strokeWidth={6} opacity={suitO} />
        {/* torso */}
        <path d="M -165 -150 C -170 -230 170 -230 165 -150 L 150 120 C 140 175 -140 175 -150 120 Z" fill={P.suit} stroke={line} strokeWidth={8} opacity={suitO} />
        <path d="M -150 60 C -60 110 60 110 150 60" stroke={P.suitShade} strokeWidth={14} fill="none" opacity={suitO} />
        {/* chest panel: real-looking switches and lights */}
        <rect x={-95} y={-110} width={190} height={120} rx={18} fill="#3A3360" opacity={suitO} />
        {[["#FF4F6D", -60], ["#FFD23F", -10], ["#5CF2FF", 40]].map(([c, dx], i) => (
          <circle key={i} cx={dx as number} cy={-70} r={15} fill={c as string} opacity={suitO * (0.75 + 0.25 * Math.sin(f / 9 + i * 2))} />
        ))}
        <rect x={-70} y={-35} width={140} height={22} rx={11} fill="#5A5288" opacity={suitO} />
        <rect x={-70} y={-35} width={60 + 40 * Math.sin(f / 30) ** 2} height={22} rx={11} fill="#7CFFB2" opacity={suitO} />
        {/* the flag patch */}
        <g opacity={suitO}>
          <rect x={100} y={-120} width={44} height={30} rx={4} fill="#fff" stroke={line} strokeWidth={2} />
          <rect x={100} y={-120} width={18} height={14} fill="#2E5BD8" />
          {[0, 1, 2].map((i) => <rect key={i} x={118} y={-118 + i * 9} width={26} height={4} fill="#E0303C" />)}
        </g>

        {/* the skeleton, under the glass */}
        {xray > 0 && (
          <g>
            <circle cx={0} cy={-300} r={92} fill={boneCol} opacity={0.9 * xray} />
            <circle cx={-32} cy={-300} r={20} fill="#1A1050" opacity={xray} />
            <circle cx={32} cy={-300} r={20} fill="#1A1050" opacity={xray} />
            {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-16} y={-200 + i * 36} width={32} height={26} rx={8} fill={boneCol} opacity={xray} />)}
            {Array.from({ length: 5 }, (_, i) => (
              <path key={i} d={`M 0 ${-150 + i * 34} C -90 ${-160 + i * 34} -120 ${-110 + i * 34} -110 ${-90 + i * 34} M 0 ${-150 + i * 34} C 90 ${-160 + i * 34} 120 ${-110 + i * 34} 110 ${-90 + i * 34}`} stroke={boneCol} strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.9 * xray} />
            ))}
            <path d="M -90 120 C -60 80 60 80 90 120 C 70 170 -70 170 -90 120 Z" fill={boneCol} opacity={0.85 * xray} />
            {bone([-70, 150], [-95, 240], 30, "fl")}
            {bone([-95, 240], [-150, 360], 26, "tl")}
            {bone([70, 150], [118, 232], 30, "fr")}
            {bone([118, 232], [190, 330], 26, "tr")}
            {bone([-150, -90], [-240, 10 - arm], 22, "hl")}
            {bone([150, -90], [262, -210 - arm], 22, "hr")}
          </g>
        )}

        {/* helmet */}
        <circle cx={0} cy={-300} r={150} fill={P.suit} stroke={line} strokeWidth={8} opacity={lerp(1, 0.35, xray)} />
        <ellipse cx={0} cy={-292} rx={118} ry={102} fill={`url(#${id}-visor)`} opacity={lerp(1, 0.25, xray)} />
        {/* the Earth and a window reflected in the visor */}
        <path d="M -95 -330 C -70 -372 -20 -385 20 -380" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" fill="none" opacity={0.55 * (1 - xray)} />
        <circle cx={70} cy={-240} r={20} fill="#6FD8FF" opacity={0.45 * (1 - xray)} />
        {/* the eyes */}
        {xray < 0.6 && (
          <g opacity={1 - xray / 0.6}>
            {[-40, 40].map((dx) => (
              <g key={dx}>
                <ellipse cx={dx} cy={-296} rx={30} ry={34 * open} fill="#FFFFFF" />
                <circle cx={dx + look[0] * 12} cy={-296 + look[1] * 12} r={15 * open} fill="#160C3D" />
                <circle cx={dx + look[0] * 12 + 6} cy={-302 + look[1] * 12} r={5 * open} fill="#FFFFFF" />
              </g>
            ))}
          </g>
        )}
        <circle cx={0} cy={-300} r={150} fill="none" stroke={P.accent} strokeWidth={10} strokeDasharray="20 16" opacity={0.0} />
      </svg>
    </div>
  );
};

/** a long bone in the X-ray: cream with a pink marrow line; as `loss` grows its inside fills with holes */
const XBone: React.FC<{ id: string; a: [number, number]; b: [number, number]; w: number; f: number; loss: number; col: string; o: number }> = ({ id, a, b, w, f, loss, col, o }) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  return (
    <g transform={`translate(${a[0]} ${a[1]}) rotate(${ang})`} opacity={o}>
      <rect x={0} y={-w * 0.32} width={len} height={w * 0.64} rx={w * 0.3} fill={col} />
      <circle cx={0} cy={-w * 0.32} r={w * 0.45} fill={col} />
      <circle cx={0} cy={w * 0.32} r={w * 0.45} fill={col} />
      <circle cx={len} cy={-w * 0.32} r={w * 0.45} fill={col} />
      <circle cx={len} cy={w * 0.32} r={w * 0.45} fill={col} />
      <rect x={w * 0.6} y={-w * 0.08} width={len - w * 1.2} height={w * 0.16} rx={w * 0.08} fill={P.marrow} opacity={0.7 * (1 - loss * 0.6)} />
      {Array.from({ length: 10 }, (_, i) => (
        <circle key={i} cx={(0.08 + 0.84 * rnd(i, w)) * len} cy={(rnd(i, w + 1) - 0.5) * w * 0.5} r={Math.max(0, (w * 0.12 + 1.5 * Math.sin(f / 30 + i)) * loss)} fill="#3A2A60" />
      ))}
    </g>
  );
};

/** mix two #rrggbb colours */
export function mixHex(a: string, b: string, k: number) {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  const kk = clamp01(k);
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * kk).toString(16).padStart(2, "0")).join("")}`;
}

/** a number written into the picture: big, white, with a small coloured line under it. No box. */
export const BigNumber: React.FC<{ x: number; y: number; value: string; unit?: string; note?: string; color: string; size?: number; anchor?: "left" | "center" | "right"; style?: React.CSSProperties }> = ({ x, y, value, unit, note, color, size = 120, anchor = "center", style }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translateX(${anchor === "left" ? "0" : anchor === "center" ? "-50%" : "-100%"})`, textAlign: anchor, fontFamily: "Figtree, sans-serif", whiteSpace: "nowrap", ...style }}>
    <div style={{ fontSize: size, fontWeight: 800, color: "#FFFFFF", lineHeight: 1, letterSpacing: -2, textShadow: `0 0 34px rgba(12,6,44,0.95), 0 0 70px rgba(12,6,44,0.8), 0 0 40px ${color}66` }}>
      {value}
      {unit && <span style={{ fontSize: size * 0.42, color, marginLeft: 10, fontWeight: 800, letterSpacing: 0 }}>{unit}</span>}
    </div>
    {note && <div style={{ fontSize: 40, fontWeight: 800, color, marginTop: 10, textShadow: "0 0 18px rgba(12,6,44,1), 0 0 40px rgba(12,6,44,0.9)" }}>{note}</div>}
  </div>
);
