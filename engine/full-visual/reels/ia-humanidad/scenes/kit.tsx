// What every scene of this reel shares, so it reads as one film in the flat manner the creator asked for:
// flat shapes with soft gradients and light, a night-blue ground, and the reel's continuous thing, "la IA": a
// rounded violet character with one big eye and two pixel antennae. Its eye says its state: cyan calm, gold with a
// reward, red when it is scheming. Everything is drawn here; nothing is a photo.
import React, { useId } from "react";

export const SLUG = "ia-humanidad";

/** the palette: neon on night blue */
export const C = {
  ground: "#0B1027",
  card: "#141B3D",
  cardHi: "#1C2550",
  line: "#2B3566",
  ink: "#FFFFFF",
  dim: "#8E96C4",
  grey: "#5D658F",
  red: "#FF3355",
  redDeep: "#B3123A",
  gold: "#FFC53D",
  cyan: "#3FE3FF",
  blue: "#3D7BFF",
  violet: "#7A5CFF",
  magenta: "#FF4FD8",
  green: "#3CF0A0",
};

export const EYE = { calm: C.cyan, gold: C.gold, red: C.red, blue: "#7FB2FF", off: "#59618A" };

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** deterministic noise in [0, 1) */
export const rnd = (i: number, salt = 0) => {
  const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** a smooth wobble in [-1, 1] */
export const wob = (f: number, i: number, period = 90) => Math.sin((f / period) * Math.PI * 2 + rnd(i, 9) * 6.283);

const useSafeId = () => useId().replace(/[^a-zA-Z0-9]/g, "");

/** a soft light behind the thing that matters: a radial gradient that fades to nothing */
export const Glow: React.FC<{ x: number; y: number; r: number; color: string; opacity?: number }> = ({ x, y, r, color, opacity = 1 }) => {
  const id = useSafeId();
  return (
    <g opacity={opacity}>
      <defs>
        <radialGradient id={`g${id}`}>
          <stop offset="0" stopColor={color} stopOpacity={0.55} />
          <stop offset="0.45" stopColor={color} stopOpacity={0.18} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r} fill={`url(#g${id})`} />
    </g>
  );
};

/** pixel bits and specks drifting up through the stage: the frame is never still */
export const Dust: React.FC<{ f: number; n?: number; color?: string; top?: number; bottom?: number; seed?: number; opacity?: number }> = ({ f, n = 44, color = "#A9B8FF", top = 520, bottom = 1460, seed = 1, opacity = 1 }) => {
  const h = bottom - top;
  return (
    <g opacity={opacity}>
      {Array.from({ length: n }, (_, i) => {
        const sp = 0.25 + rnd(i, seed) * 0.6;
        const y = top + ((((rnd(i, seed + 1) * h - f * sp) % h) + h) % h);
        const x = rnd(i, seed + 2) * 1080 + Math.sin(f / 70 + i) * 10;
        const sz = 3 + rnd(i, seed + 3) * 5;
        const tw = 0.12 + 0.38 * (0.5 + 0.5 * Math.sin(f / (20 + rnd(i, seed + 4) * 30) + i));
        const edge = clamp01((y - top) / 90) * clamp01((bottom - y) / 90);
        return rnd(i, seed + 5) < 0.55 ? (
          <rect key={i} x={x} y={y} width={sz} height={sz} fill={color} opacity={tw * edge} />
        ) : (
          <circle key={i} cx={x} cy={y} r={sz * 0.4} fill={color} opacity={tw * edge * 0.8} />
        );
      })}
    </g>
  );
};

export type BotProps = {
  x: number;
  y: number;
  /** 1 = 200 px wide */
  s?: number;
  f: number;
  eye?: string;
  /** -1..1 each: where the pupil looks */
  look?: [number, number];
  /** 0..1 of the eye covered from the top, and from the bottom */
  lid?: number;
  lidLow?: number;
  /** 0..1: the top lid slants down in the middle, a frown */
  angry?: number;
  /** 0..1: how strongly the eye shines */
  shine?: number;
  /** body gradient, top to bottom */
  body?: [string, string, string];
  /** hands in the bot's own units (shoulders at x ±92, y 30); fingers point down */
  hands?: { x: number; y: number }[];
  /** draw only the hands (to put them in front of something) */
  handsOnly?: boolean;
  seed?: number;
  /** the antennae's pixel bits */
  antennae?: boolean;
  /** false: never blinks on its own (for a scene where every frame of the eye counts) */
  blink?: boolean;
  opacity?: number;
};

export const VIOLET: [string, string, string] = ["#9C84FF", "#5B37D9", "#2A1572"];
export const BLUEBOT: [string, string, string] = ["#8FC2FF", "#2F6BE0", "#14307A"];

const BODY = "M-100 58 C-100 -42 -66 -96 0 -96 C66 -96 100 -42 100 58 C100 84 82 96 56 96 L-56 96 C-82 96 -100 84 -100 58 Z";
const EY = -10; // the eye's centre
const ERX = 60;
const ERY = 54;

/** blinks every few seconds on its own, by seed */
export const blinkLid = (f: number, seed: number) => {
  const period = 170 + Math.floor(rnd(seed, 4) * 120);
  const t = (f + Math.floor(rnd(seed, 5) * period)) % period;
  return t < 4 ? t / 4 : t < 8 ? (8 - t) / 4 : 0;
};

/** la IA. Everything in its own units, 200 wide, centred on its body */
export const Bot: React.FC<BotProps> = (p) => {
  const id = useSafeId();
  const s = p.s ?? 1;
  const f = p.f;
  const seed = p.seed ?? 1;
  const eye = p.eye ?? EYE.calm;
  const body = p.body ?? VIOLET;
  const [lx, ly] = p.look ?? [0, 0];
  const lid = clamp01(Math.max(p.lid ?? 0, p.blink === false ? 0 : blinkLid(f, seed)));
  const lidLow = clamp01(p.lidLow ?? 0);
  const angry = clamp01(p.angry ?? 0);
  const shine = p.shine ?? 0.6;
  const bob = Math.sin(f / 38 + seed) * 4;
  const ix = lx * 18;
  const iy = EY + ly * 14;
  const top = EY - ERY;
  const lidY = top + ERY * 2 * lid;
  const lowY = EY + ERY - ERY * 2 * lidLow;
  const hands = p.hands ?? [];
  const arm = (h: { x: number; y: number }, i: number) => {
    const sx = h.x < 0 ? -90 : 90;
    const sy = 26;
    const mx = (sx + h.x) / 2 + (h.x < 0 ? -26 : 26);
    const my = Math.min(sy, h.y) - 26;
    return (
      <g key={i}>
        <path d={`M${sx} ${sy} Q${mx} ${my} ${h.x} ${h.y - 8}`} stroke={body[1]} strokeWidth={17} strokeLinecap="round" fill="none" />
        <path d={`M${sx} ${sy} Q${mx} ${my} ${h.x} ${h.y - 8}`} stroke={body[0]} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.45} transform="translate(-3 -3)" />
        <ellipse cx={h.x} cy={h.y} rx={19} ry={16} fill={`url(#b${id})`} />
        {[-11, 0, 11].map((dx, k) => (
          <ellipse key={k} cx={h.x + dx} cy={h.y + 14} rx={6.2} ry={8.5} fill={body[1]} />
        ))}
        <ellipse cx={h.x - 6} cy={h.y - 6} rx={7} ry={4} fill="#fff" opacity={0.22} />
      </g>
    );
  };
  const defs = (
    <defs>
      <linearGradient id={`b${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={body[0]} />
        <stop offset="0.55" stopColor={body[1]} />
        <stop offset="1" stopColor={body[2]} />
      </linearGradient>
      <radialGradient id={`i${id}`} cx="0.45" cy="0.4" r="0.6">
        <stop offset="0" stopColor="#fff" stopOpacity={0.9} />
        <stop offset="0.25" stopColor={eye} />
        <stop offset="1" stopColor={eye} stopOpacity={0.75} />
      </radialGradient>
      <radialGradient id={`a${id}`}>
        <stop offset="0" stopColor={eye} stopOpacity={0.7} />
        <stop offset="1" stopColor={eye} stopOpacity={0} />
      </radialGradient>
      <clipPath id={`c${id}`}>
        <ellipse cx={0} cy={EY} rx={ERX} ry={ERY} />
      </clipPath>
    </defs>
  );
  if (p.handsOnly) {
    return (
      <g transform={`translate(${p.x.toFixed(2)} ${(p.y + bob * s).toFixed(2)}) scale(${s.toFixed(4)})`} opacity={p.opacity ?? 1}>
        {defs}
        {hands.map(arm)}
      </g>
    );
  }
  return (
    <g transform={`translate(${p.x.toFixed(2)} ${(p.y + bob * s).toFixed(2)}) scale(${s.toFixed(4)})`} opacity={p.opacity ?? 1}>
      {defs}
      {/* its light on the floor */}
      <ellipse cx={0} cy={104} rx={92} ry={14} fill={eye} opacity={0.18 + 0.12 * shine} />
      {/* antennae: pixel bits that flicker and drift up */}
      {(p.antennae ?? true) &&
        [-34, 34].map((ax, a) =>
          [0, 1, 2].map((k) => {
            const cyc = ((f + a * 23 + k * 17 + seed * 11) % 54) / 54;
            const sz = [12, 9, 6][k];
            const yy = -104 - k * 17 - cyc * 6;
            const on = rnd(Math.floor((f + k * 5) / 6) + a * 31 + seed, 7) > 0.18;
            return <rect key={`${a}${k}`} x={ax - sz / 2 + (k === 2 ? (a ? 4 : -4) : 0)} y={yy} width={sz} height={sz} fill={k === 0 ? body[0] : eye} opacity={(on ? 1 : 0.35) * (1 - k * 0.22)} />;
          }),
        )}
      {hands.map(arm)}
      <path d={BODY} fill={`url(#b${id})`} />
      {/* rim light and a soft highlight: the light comes from above left */}
      <path d="M-88 34 C-90 -36 -60 -84 -2 -88" stroke="#E4DCFF" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.5} />
      <ellipse cx={-48} cy={-58} rx={26} ry={12} transform="rotate(-32 -48 -58)" fill="#fff" opacity={0.16} />
      <path d="M-70 92 C-30 100 30 100 70 92" stroke="#000" strokeOpacity={0.25} strokeWidth={8} fill="none" />
      {/* the eye's light around it */}
      <ellipse cx={0} cy={EY} rx={ERX * 1.6} ry={ERY * 1.6} fill={`url(#a${id})`} opacity={shine} />
      {/* the eye */}
      <ellipse cx={0} cy={EY} rx={ERX + 5} ry={ERY + 5} fill="#000" opacity={0.28} />
      <g clipPath={`url(#c${id})`}>
        <ellipse cx={0} cy={EY} rx={ERX} ry={ERY} fill="#F3F5FF" />
        <ellipse cx={0} cy={EY + 22} rx={ERX} ry={ERY * 0.5} fill="#C9CEEA" opacity={0.5} />
        <circle cx={ix} cy={iy} r={33} fill={`url(#i${id})`} />
        <circle cx={ix} cy={iy} r={33} fill="none" stroke="#000" strokeOpacity={0.25} strokeWidth={3} />
        <circle cx={ix + lx * 3} cy={iy + ly * 3} r={14} fill="#0A0A1C" />
        <circle cx={ix - 11} cy={iy - 12} r={7} fill="#fff" opacity={0.95} />
        <circle cx={ix + 9} cy={iy + 9} r={3} fill="#fff" opacity={0.7} />
        {/* lids, the body's own colour */}
        <path
          d={`M-80 ${top - 20} L80 ${top - 20} L80 ${lidY - angry * 6} Q0 ${lidY + angry * 30} -80 ${lidY - angry * 6} Z`}
          fill={body[1]}
        />
        <path d={`M80 ${lidY - angry * 6} Q0 ${lidY + angry * 30} -80 ${lidY - angry * 6}`} stroke="#1A0B4A" strokeWidth={4} fill="none" opacity={lid > 0.02 || angry > 0.02 ? 0.8 : 0} />
        <rect x={-80} y={lowY} width={160} height={ERY * 2 + 20} fill={body[1]} />
      </g>
    </g>
  );
};

/** one of many copies: the same character at a few pixels, cheap to draw by the hundred */
export const MiniBot: React.FC<{ x: number; y: number; s: number; eye: string; f: number; i: number; opacity?: number }> = ({ x, y, s, eye, f, i, opacity = 1 }) => {
  const blink = blinkLid(f, i) > 0.5;
  const bob = Math.sin(f / 22 + i) * 1.5;
  return (
    <g transform={`translate(${x.toFixed(1)} ${(y + bob).toFixed(1)}) scale(${(s / 200).toFixed(4)})`} opacity={opacity}>
      <path d={BODY} fill="url(#mini-body)" />
      <path d="M-88 34 C-90 -36 -60 -84 -2 -88" stroke="#E4DCFF" strokeWidth={10} fill="none" opacity={0.4} />
      {blink ? (
        <rect x={-50} y={EY - 6} width={100} height={12} rx={6} fill="#1A0B4A" />
      ) : (
        <>
          <ellipse cx={0} cy={EY} rx={ERX} ry={ERY} fill="#F3F5FF" />
          <circle cx={Math.sin(i + f / 40) * 12} cy={EY} r={30} fill={eye} />
          <circle cx={Math.sin(i + f / 40) * 12} cy={EY} r={12} fill="#0A0A1C" />
        </>
      )}
      <rect x={-40} y={-128} width={14} height={14} fill={eye} opacity={0.8} />
      <rect x={26} y={-128} width={14} height={14} fill={eye} opacity={0.8} />
    </g>
  );
};

/** the shared defs the mini copies use; put once in the scene's svg */
export const KitDefs: React.FC = () => (
  <defs>
    <linearGradient id="mini-body" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={VIOLET[0]} />
      <stop offset="0.55" stopColor={VIOLET[1]} />
      <stop offset="1" stopColor={VIOLET[2]} />
    </linearGradient>
    <filter id="soft8" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation={8} />
    </filter>
    <filter id="soft20" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation={20} />
    </filter>
  </defs>
);

/** a person, drawn: a round portrait with a face, for a name that needs one */
export const Face: React.FC<{ size: number; bg?: string; skin?: string; hair?: string; worry?: number; style?: React.CSSProperties }> = ({ size, bg = "#3D7BFF", skin = "#F2C6A0", hair = "#3B2417", worry = 0, style }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: "block", flex: "none", ...style }}>
    <defs>
      <clipPath id="face-clip">
        <circle cx={50} cy={50} r={50} />
      </clipPath>
    </defs>
    <g clipPath="url(#face-clip)">
      <rect width={100} height={100} fill={bg} />
      <path d="M14 104 C16 80 30 72 50 72 C70 72 84 80 86 104 Z" fill="#22284A" />
      <rect x={42} y={58} width={16} height={16} rx={6} fill={skin} />
      <ellipse cx={50} cy={46} rx={22} ry={25} fill={skin} />
      <path d="M27 44 C26 24 38 16 52 17 C66 18 76 28 73 44 C68 34 60 30 50 31 C40 31 32 36 27 44 Z" fill={hair} />
      <circle cx={41} cy={48} r={3} fill="#1B1B2B" />
      <circle cx={59} cy={48} r={3} fill="#1B1B2B" />
      <path d={`M42 ${41 - worry * 3} L${47} ${42 - worry * 1}`} stroke="#1B1B2B" strokeWidth={2.2} strokeLinecap="round" opacity={worry} />
      <path d={`M53 ${42 - worry * 1} L58 ${41 - worry * 3}`} stroke="#1B1B2B" strokeWidth={2.2} strokeLinecap="round" opacity={worry} />
      <path d={worry > 0.5 ? "M43 61 Q50 57 57 61" : "M43 59 Q50 64 57 59"} stroke="#8A3B2E" strokeWidth={2.6} fill="none" strokeLinecap="round" />
    </g>
  </svg>
);

/** a person in the same flat style, in page space: (x, y) is the centre of the head, s = 1 a head 92 px wide.
 *  worry raises the brows and opens the mouth; sweat draws a drop; look moves the pupils */
export const Person: React.FC<{
  x: number;
  y: number;
  s?: number;
  skin?: string;
  hair?: string;
  long?: boolean;
  shirt?: string;
  worry?: number;
  sweat?: number;
  look?: [number, number];
  tilt?: number;
  body?: boolean;
  f?: number;
}> = ({ x, y, s = 1, skin = "#F2C6A0", hair = "#3B2417", long, shirt = "#2E7AEA", worry = 0, sweat = 0, look = [0, 0], tilt = 0, body = true, f = 0 }) => {
  const w = clamp01(worry);
  const lx = look[0] * 5;
  const ly = look[1] * 4;
  const shake = w > 0.6 ? Math.sin(f * 2.1) * 1.2 * w : 0;
  return (
    <g transform={`translate(${(x + shake).toFixed(2)} ${y.toFixed(2)}) scale(${s}) rotate(${tilt})`}>
      {body && (
        <>
          <path d="M-86 210 L-86 118 Q-86 66 -34 62 L34 62 Q86 66 86 118 L86 210 Z" fill={shirt} />
          <path d="M-86 210 L-86 118 Q-86 66 -34 62 L-20 62 Q-60 80 -62 130 L-62 210 Z" fill="#fff" opacity={0.12} />
          <path d="M-18 62 L0 92 L18 62 Z" fill="#fff" opacity={0.85} />
          <rect x={-15} y={36} width={30} height={30} rx={10} fill={skin} />
        </>
      )}
      {long && <path d="M-52 -6 C-60 50 -50 86 -30 96 L30 96 C50 86 60 50 52 -6 Z" fill={hair} />}
      <ellipse cx={-46} cy={4} rx={9} ry={13} fill={skin} />
      <ellipse cx={46} cy={4} rx={9} ry={13} fill={skin} />
      <ellipse cx={0} cy={0} rx={46} ry={52} fill={skin} />
      <ellipse cx={-18} cy={-26} rx={16} ry={9} fill="#fff" opacity={0.18} />
      {long ? (
        <path d="M-48 -4 C-52 -46 -24 -60 0 -60 C30 -60 54 -42 48 -4 C40 -26 20 -36 -6 -34 C-26 -32 -40 -22 -48 -4 Z" fill={hair} />
      ) : (
        <path d="M-48 -6 C-52 -44 -26 -62 2 -60 C32 -58 52 -40 48 -8 C42 -24 26 -32 4 -32 C-18 -32 -36 -24 -48 -6 Z" fill={hair} />
      )}
      {/* eyes */}
      <ellipse cx={-17} cy={2} rx={9} ry={lerp(10, 13, w)} fill="#fff" />
      <ellipse cx={17} cy={2} rx={9} ry={lerp(10, 13, w)} fill="#fff" />
      <circle cx={-17 + lx} cy={3 + ly} r={5.5} fill="#16162A" />
      <circle cx={17 + lx} cy={3 + ly} r={5.5} fill="#16162A" />
      {/* brows: up in the middle when scared */}
      <path d={`M-28 ${lerp(-14, -20, w)} L-8 ${lerp(-14, -24, w)}`} stroke={hair} strokeWidth={5} strokeLinecap="round" />
      <path d={`M8 ${lerp(-14, -24, w)} L28 ${lerp(-14, -20, w)}`} stroke={hair} strokeWidth={5} strokeLinecap="round" />
      {/* mouth */}
      {w < 0.5 ? (
        <path d="M-12 26 Q0 34 12 26" stroke="#8A3B2E" strokeWidth={4} fill="none" strokeLinecap="round" />
      ) : (
        <ellipse cx={0} cy={30} rx={lerp(6, 10, w)} ry={lerp(4, 9, w)} fill="#6A2620" />
      )}
      {sweat > 0 && <path d={`M40 ${-30 + sweat * 14} q6 10 0 16 q-6 -6 0 -16 Z`} transform={`translate(0 ${sweat * 6})`} fill="#7FD3FF" opacity={clamp01(sweat * 2)} />}
    </g>
  );
};

/** the creator's labels: bold capitals, wide spacing, a hairline down to the thing */
export const Label: React.FC<{ x: number; y: number; text: string; to?: [number, number]; color?: string; o?: number; size?: number; anchor?: "start" | "middle" | "end" }> = ({ x, y, text, to, color = C.ink, o = 1, size = 32, anchor = "middle" }) => (
  <g opacity={o}>
    {to && <line x1={x} y1={y + 14} x2={to[0]} y2={to[1]} stroke={color} strokeOpacity={0.55} strokeWidth={2} />}
    {to && <circle cx={to[0]} cy={to[1]} r={5} fill={color} />}
    <text x={x} y={y} fill={color} fontFamily="Inter, sans-serif" fontWeight={700} fontSize={size} letterSpacing={size * 0.18} textAnchor={anchor}>
      {text}
    </text>
  </g>
);

/** a source line under a real number: grey, small, never more */
export const Source: React.FC<{ x: number; y: number; text: string; o?: number; anchor?: "start" | "middle" | "end" }> = ({ x, y, text, o = 1, anchor = "middle" }) => (
  <text x={x} y={y} fill={C.dim} fontFamily="Inter, sans-serif" fontWeight={500} fontSize={30} textAnchor={anchor} opacity={o}>
    {text}
  </text>
);
