// The things this reel draws, seen from above. Real shapes: a Spanish ambulance's roof (white, the yellow and green
// checks along its sides, the blue light bar), a Eurofighter Typhoon (the jet Spain flies: canards, cranked delta),
// people on a pavement. All point right, centred on (0, 0), in px.
import React from "react";

export const PAL = {
  bg: "#0B0726",
  amber: "#FFB547",
  ink: "#FFFFFF",
  dim: "#ADA2D0",
  asphalt: "#150F33",
  line: "#3A2F6B",
  blue: "#3D7BFF",
  red: "#FF4D5E",
  water: "#0E2A4A",
};

/** a Spanish ambulance from above, ~180 x 76 px, its light bar flashing */
export const Ambulance: React.FC<{ f: number }> = ({ f }) => {
  const on = Math.floor(f / 5) % 2 === 0;
  const checks = Array.from({ length: 9 }, (_, i) => i);
  return (
    <g>
      <ellipse cx={0} cy={6} rx={100} ry={44} fill="#000" opacity={0.35} />
      <rect x={-90} y={-38} width={180} height={76} rx={14} fill="#F2F2EE" />
      {checks.map((i) => (
        <g key={i}>
          <rect x={-86 + i * 13} y={-38} width={13} height={7} fill={i % 2 ? "#2FA84F" : "#F5D21A"} />
          <rect x={-86 + i * 13} y={31} width={13} height={7} fill={i % 2 ? "#F5D21A" : "#2FA84F"} />
        </g>
      ))}
      <rect x={34} y={-35} width={54} height={70} rx={12} fill="#E6E6E1" />
      <rect x={60} y={-28} width={20} height={56} rx={7} fill="#1A2236" />
      <path d="M-46 -6h14v-14h12v14h14v12h-14v14h-12v-14h-14z" fill="#D7253A" />
      <rect x={20} y={-32} width={10} height={28} rx={3} fill={on ? PAL.blue : "#1C2A57"} />
      <rect x={20} y={4} width={10} height={28} rx={3} fill={on ? "#1C2A57" : PAL.blue} />
      <circle cx={25} cy={on ? -18 : 18} r={46} fill={PAL.blue} opacity={0.22} />
    </g>
  );
};

/** a Eurofighter Typhoon from above, ~270 px nose to tail, afterburners lit */
export const Jet: React.FC<{ f: number }> = ({ f }) => {
  const flame = 0.75 + 0.25 * Math.sin(f * 1.7);
  return (
    <g>
      <ellipse cx={-150} cy={-7} rx={26 * flame} ry={6} fill="#FF8A3D" opacity={0.85} />
      <ellipse cx={-150} cy={7} rx={26 * flame} ry={6} fill="#FF8A3D" opacity={0.85} />
      <ellipse cx={-142} cy={0} rx={16 * flame} ry={11} fill="#FFD27A" opacity={0.6} />
      <path d="M40 -15 L-92 -104 L-122 -104 L-112 -15 Z" fill="#8C96A3" />
      <path d="M40 15 L-92 104 L-122 104 L-112 15 Z" fill="#8C96A3" />
      <path d="M-60 -60 L-112 -60" stroke="#6F7885" strokeWidth={3} />
      <path d="M-60 60 L-112 60" stroke="#6F7885" strokeWidth={3} />
      <path d="M86 -11 L64 -42 L52 -42 L58 -11 Z" fill="#8C96A3" />
      <path d="M86 11 L64 42 L52 42 L58 11 Z" fill="#8C96A3" />
      <path d="M140 0 L100 -11 L20 -16 L-120 -16 L-136 -9 L-136 9 L-120 16 L20 16 L100 11 Z" fill="#A3ADB9" />
      <path d="M-126 0 L-70 0" stroke="#6F7885" strokeWidth={3} />
      <ellipse cx={92} cy={0} rx={22} ry={7} fill="#1A2B4A" />
      <ellipse cx={96} cy={-2} rx={8} ry={2.5} fill="#7FA6D8" opacity={0.7} />
    </g>
  );
};

/** a person seen from above: shoulders and head, ~64 px across */
export const Person: React.FC<{ shirt?: string; hair?: string; lit?: number }> = ({ shirt = "#5B6CFF", hair = "#2A1D14", lit = 0 }) => (
  <g>
    {lit > 0 && <circle r={58 + 30 * lit} fill={PAL.amber} opacity={0.25 * (1 - lit * 0.5)} />}
    <ellipse cx={0} cy={4} rx={36} ry={22} fill="#000" opacity={0.3} />
    <ellipse cx={0} cy={0} rx={32} ry={19} fill={shirt} />
    <circle cx={0} cy={0} r={17} fill={hair} />
    <circle cx={-3} cy={-4} r={6} fill="#ffffff" opacity={0.12} />
  </g>
);

/** a small wave whose crests are `factor` times closer together than the siren's own: what one listener hears */
export const PitchTag: React.FC<{ x: number; y: number; factor: number; f: number; label: string; opacity: number; tone: "high" | "low" | "same" }> = ({ x, y, factor, f, label, opacity, tone }) => {
  const W = 220, H = 56, cycles = 3.2 * factor;
  const pts = Array.from({ length: 81 }, (_, i) => {
    const t = i / 80;
    return `${(t * W).toFixed(1)},${(H / 2 + Math.sin(t * cycles * Math.PI * 2 - f * 0.35 * factor) * 18).toFixed(1)}`;
  }).join(" ");
  const colour = tone === "high" ? PAL.amber : tone === "low" ? "#7FB2FF" : PAL.ink;
  return (
    <div style={{ position: "absolute", left: x - (W + 40) / 2, top: y, width: W + 40, opacity, borderRadius: 22, background: "rgba(12,18,34,0.92)", border: `2px solid ${colour}55`, padding: "12px 20px 14px", boxSizing: "border-box", fontFamily: "Inter, sans-serif" }}>
      <svg width={W} height={H} style={{ display: "block" }}>
        <polyline points={pts} fill="none" stroke={colour} strokeWidth={4} strokeLinejoin="round" />
      </svg>
      <div style={{ marginTop: 8, textAlign: "center", fontSize: 36, fontWeight: 800, color: colour }}>{label}</div>
    </div>
  );
};

/** the shape of a sonic boom at the ground: pressure jumps up, falls, jumps back (an N), drawn as it happens */
export const NWave: React.FC<{ x: number; y: number; p: number; opacity: number }> = ({ x, y, p, opacity }) => {
  const W = 300, H = 170, mid = H / 2;
  const d = `M0 ${mid} L60 ${mid} L60 ${mid - 64} L240 ${mid + 64} L240 ${mid} L${W} ${mid}`;
  return (
    <div style={{ position: "absolute", left: x - (W + 48) / 2, top: y, width: W + 48, opacity, borderRadius: 24, background: "rgba(12,18,34,0.94)", border: `2px solid ${PAL.amber}66`, padding: "18px 24px 16px", boxSizing: "border-box", fontFamily: "Inter, sans-serif" }}>
      <svg width={W} height={H} style={{ display: "block", overflow: "visible" }}>
        <line x1={0} y1={mid} x2={W} y2={mid} stroke="#3A2F6B" strokeWidth={2} strokeDasharray="6 8" />
        <path d={d} fill="none" stroke={PAL.amber} strokeWidth={6} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      </svg>
      <div style={{ marginTop: 6, textAlign: "center", fontSize: 34, fontWeight: 700, color: PAL.dim }}>el aire, de golpe</div>
    </div>
  );
};

/** a stone dropped in water: its own rings, the everyday version of the siren's */
export const Ripples: React.FC<{ age: number; size: number }> = ({ age, size }) => (
  <g>
    {[0, 12, 24, 36].map((d, i) => {
      const a = age - d;
      if (a <= 0) return null;
      const r = a * 2.1;
      return r < size ? <circle key={i} r={r} fill="none" stroke="#9FD3FF" strokeWidth={3} opacity={Math.max(0, 0.9 * (1 - r / size))} /> : null;
    })}
    {age < 8 && <circle r={10 - age} fill="#8C8577" />}
  </g>
);

/** a speedboat from above with its V-shaped wake, at the cone's own angle `mu` */
export const Boat: React.FC<{ f: number; mu: number; len: number }> = ({ f, mu, len }) => {
  const dx = -Math.cos(mu) * len, dy = Math.sin(mu) * len;
  const foam = Array.from({ length: 6 }, (_, i) => i);
  return (
    <g>
      {foam.map((i) => {
        const k = (i + ((f * 0.05) % 1)) / 6;
        return <circle key={i} cx={dx * k} cy={0} r={6 + 10 * k} fill="#CFE8FF" opacity={0.35 * (1 - k)} />;
      })}
      <path d={`M0 0 L${dx} ${dy}`} stroke="#E6F3FF" strokeWidth={5} opacity={0.85} />
      <path d={`M0 0 L${dx} ${-dy}`} stroke="#E6F3FF" strokeWidth={5} opacity={0.85} />
      <path d="M46 0 L20 -16 L-34 -16 L-34 16 L20 16 Z" fill="#F4F4F2" />
      <rect x={-14} y={-10} width={22} height={20} rx={4} fill="#20304D" />
    </g>
  );
};

/** a rounded label, the one shape every caption-free word in this reel takes */
export const Pill: React.FC<{ x: number; y: number; text: string; tone?: "amber" | "dark" | "red" | "orange"; size?: number; style?: React.CSSProperties; strike?: number }> = ({ x, y, text, tone = "dark", size = 42, style, strike = 0 }) => {
  const bg = tone === "amber" ? PAL.amber : tone === "red" ? PAL.red : tone === "orange" ? "#FF7A59" : "rgba(12,18,34,0.95)";
  const fg = tone === "amber" ? "#1A1206" : "#FFFFFF";
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)", whiteSpace: "nowrap", ...style }}>
      <span style={{ position: "relative", display: "inline-block", padding: `${size * 0.26}px ${size * 0.6}px`, borderRadius: 999, background: bg, border: tone === "dark" ? "3px solid #6E62A8" : "none", color: fg, fontFamily: "Inter, sans-serif", fontWeight: 800, fontSize: size }}>
        {text}
        {strike > 0 && <span style={{ position: "absolute", left: -10, right: -10, top: "50%", height: 8, marginTop: -4, borderRadius: 4, background: PAL.red, transformOrigin: "left", transform: `rotate(-6deg) scaleX(${strike})` }} />}
      </span>
    </div>
  );
};

/** Paris from above, simplified from the real map: the Seine's bend west to east, the Ile de la Cite, the ring road */
export const ParisMap: React.FC<{ glow?: { x: number; y: number; k: number } }> = ({ glow }) => {
  const seine = "M-300 1010 C-120 980 40 1120 220 1110 C380 1100 420 980 560 960 C700 940 760 1040 900 1050 C1040 1060 1120 980 1300 960 C1500 940 1700 1010 1900 1000";
  const blocks = Array.from({ length: 18 }, (_, i) => Array.from({ length: 11 }, (_, j) => ({ x: -260 + i * 120 + (j % 2) * 40, y: 600 + j * 85 })));
  return (
    <g>
      <ellipse cx={780} cy={1010} rx={1050} ry={430} fill="#120C30" stroke="#2C2463" strokeWidth={10} />
      {blocks.flat().map((b, i) => (
        <rect key={i} x={b.x} y={b.y} width={86} height={58} rx={8} fill="#1A1342" opacity={Math.abs(b.y - 1010) < 70 ? 0 : 0.9} />
      ))}
      <path d={seine} fill="none" stroke="#1F4C86" strokeWidth={46} strokeLinecap="round" />
      <path d={seine} fill="none" stroke="#2E66AD" strokeWidth={8} opacity={0.5} />
      <ellipse cx={610} cy={968} rx={58} ry={16} fill="#1A1342" transform="rotate(-10 610 968)" />
      {glow && glow.k > 0 && <circle cx={glow.x} cy={glow.y} r={60 + 260 * glow.k} fill={PAL.amber} opacity={0.35 * (1 - glow.k)} />}
    </g>
  );
};
