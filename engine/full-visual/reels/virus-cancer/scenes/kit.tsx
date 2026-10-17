// Virus contra el cáncer: the cast every scene draws, in a flat illustration look (this reel only). Flat shapes with glow, no black outlines, saturated colour on deep violet, depth
// from out-of-focus cells behind and floating motes of light. Everything breathes: cells pulse, viruses turn.
// Screen pixels, 1080x1920. All of it is drawn inside one <svg> per scene.
import React from "react";
import { interpolateColors } from "remotion";

export const C = {
  ground: "#1B0C3A",
  deep: "#12072A",
  far: "#2A1352",
  far2: "#3A1766",
  farRim: "#4E2384",
  membrane: "#FF5FD0",
  tissue: "#3A1670",
  // cancer cells
  rim: "#4AA8FF",
  rim2: "#6C72FF",
  body: "#24175C",
  bodyLit: "#3A2A86",
  organelle: "#5240A8",
  nuc: "#FF3FD5",
  nucLit: "#FF9BEF",
  nucDark: "#B0209E",
  // infected
  iRim: "#B4FF4D",
  iBody: "#1E4A2C",
  iBodyLit: "#2F7A34",
  iOrg: "#5FCB3A",
  // measles
  mBody: "#7DDB3A",
  mLit: "#C6FF72",
  mDark: "#3E9C2A",
  mKnob: "#E2FF8A",
  // second virus (VSV)
  vBody: "#3FB6FF",
  vLit: "#AEE8FF",
  vDark: "#1E62D0",
  // defences
  tBody: "#FF9A1F",
  tLit: "#FFC74D",
  tDark: "#D9601A",
  tNuc: "#2B3FB8",
  tLeg: "#FFD84D",
  // healthy cell
  hBody: "#FFB830",
  hLit: "#FFDB6E",
  hNuc: "#E8741E",
  alarm: "#FF3B5C",
  muscle: "#E0405A",
  muscleDark: "#A82A47",
  glove: "#7E6CF2",
  gloveLit: "#A596FF",
  gloveDark: "#5546C8",
  coat: "#F4F1FF",
  coatShade: "#C9C2EA",
  skin: "#F4B48E",
  skinShade: "#DE9670",
  hair: "#8A5A3C",
  hairLit: "#A87452",
  ink: "#FFFFFF",
  dim: "#ADA2D0",
  pillGreen: "#3DBE4A",
  pillBlue: "#3A6BF0",
  pillOrange: "#F08A1C",
  pillPink: "#D63AC0",
  pillPurple: "#7B4DE0",
  steel: "#DCE5F2",
  steelDark: "#8E9AB8",
};

export const FONT = "Figtree, sans-serif";

export const rnd = (i: number, k: number) => {
  const s = Math.sin((i + 1) * 12.9898 * (k + 1) + 78.233) * 43758.5453;
  return s - Math.floor(s);
};

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const clamp01 = (k: number) => Math.max(0, Math.min(1, k));
export const mixc = (a: string, b: string, k: number) => interpolateColors(clamp01(k), [0, 1], [a, b]);

// ------------------------------------------------------------------------------------------------------- shapes
type Pt = [number, number];

/** a closed Catmull-Rom curve through the points: organic, never faceted */
export function smooth(p: Pt[]): string {
  const n = p.length;
  const f = (v: number) => v.toFixed(1);
  let d = `M${f(p[0][0])},${f(p[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + "Z";
}

/** radius factor of a living blob at angle a: low harmonics, drifting with time */
export const wob = (a: number, seed: number, t: number, amp: number) =>
  1 + amp * (Math.sin(a * 2 + seed * 1.7 + t * 0.9) * 0.55 + Math.sin(a * 3 + seed * 3.1 - t * 0.7) * 0.3 + Math.sin(a * 5 + seed * 5.3 + t * 1.3) * 0.15);

/** a wobbling blob, ellipse rx x ry turned by rot (radians) */
export function blobD(cx: number, cy: number, rx: number, ry: number, seed: number, t = 0, amp = 0.06, n = 28, rot = 0): string {
  const pts: Pt[] = [];
  const cr = Math.cos(rot), sr = Math.sin(rot);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = wob(a, seed, t, amp);
    const x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k;
    pts.push([cx + x * cr - y * sr, cy + x * sr + y * cr]);
  }
  return smooth(pts);
}

// --------------------------------------------------------------------------------------------------------- defs
/** gradients and filters every scene uses: put once inside each scene's <svg> */
export const KitDefs: React.FC = () => (
  <defs>
    <radialGradient id="vc-body" cx="0.36" cy="0.3" r="0.8">
      <stop offset="0" stopColor={C.bodyLit} />
      <stop offset="1" stopColor={C.body} />
    </radialGradient>
    <radialGradient id="vc-nuc" cx="0.38" cy="0.32" r="0.75">
      <stop offset="0" stopColor={C.nucLit} />
      <stop offset="0.55" stopColor={C.nuc} />
      <stop offset="1" stopColor={C.nucDark} />
    </radialGradient>
    <radialGradient id="vc-glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#fff" stopOpacity="1" />
      <stop offset="1" stopColor="#fff" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="vc-glowsoft" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
      <stop offset="0.6" stopColor="#fff" stopOpacity="0.18" />
      <stop offset="1" stopColor="#fff" stopOpacity="0" />
    </radialGradient>
    {/* lit in the middle, exactly the ground's colour at the edges: a scene sliding in shows no card edge */}
    <radialGradient id="vc-vignette" cx="0.5" cy="0.55" r="0.75">
      <stop offset="0" stopColor="#331768" stopOpacity="1" />
      <stop offset="0.42" stopColor="#25104E" stopOpacity="1" />
      <stop offset="0.6" stopColor={C.ground} stopOpacity="1" />
      <stop offset="1" stopColor={C.ground} stopOpacity="1" />
    </radialGradient>
    <linearGradient id="vc-edgefade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff" stopOpacity="0" />
      <stop offset="0.08" stopColor="#fff" stopOpacity="1" />
      <stop offset="0.9" stopColor="#fff" stopOpacity="1" />
      <stop offset="1" stopColor="#fff" stopOpacity="0" />
    </linearGradient>
    <mask id="vc-edges" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920">
      <rect x="0" y="0" width="1080" height="1920" fill="url(#vc-edgefade)" />
    </mask>
    <radialGradient id="vc-mote" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
      <stop offset="0.35" stopColor="#fff" stopOpacity="0.45" />
      <stop offset="1" stopColor="#fff" stopOpacity="0" />
    </radialGradient>
    <filter id="vc-far" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="9" />
    </filter>
    <filter id="vc-soft" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="18" />
    </filter>
    <linearGradient id="vc-captionfade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={C.ground} stopOpacity="1" />
      <stop offset="0.75" stopColor={C.ground} stopOpacity="0.85" />
      <stop offset="1" stopColor={C.ground} stopOpacity="0" />
    </linearGradient>
  </defs>
);

/** a coloured halo: a radial gradient made on the spot */
export const Halo: React.FC<{ id: string; x: number; y: number; r: number; color: string; o?: number }> = ({ id, x, y, r, color, o = 1 }) => (
  <g opacity={o}>
    <defs>
      <radialGradient id={id} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor={color} stopOpacity="0.7" />
        <stop offset="0.45" stopColor={color} stopOpacity="0.25" />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
  </g>
);

// ----------------------------------------------------------------------------------------------------- backdrop
/** the world behind: a lit violet field, out-of-focus cells drifting, a glowing membrane, motes of light.
 *  `seed` picks a layout; `drift` moves the far layer slowly so the frame is never still. */
export const Backdrop: React.FC<{ f: number; seed?: number; membrane?: boolean; cells?: number; hue?: "violet" | "magenta" }> = ({ f, seed = 1, membrane = true, cells = 11, hue = "violet" }) => {
  const t = f / 60;
  const farA = hue === "magenta" ? "#3D1460" : C.far;
  const farB = hue === "magenta" ? "#55196E" : C.far2;
  return (
    <g>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#vc-vignette)" />
      <g mask="url(#vc-edges)">
      <g filter="url(#vc-far)">
        {Array.from({ length: cells }, (_, i) => {
          const x = rnd(i, seed) * 1180 - 50 + Math.sin(t * 0.25 + i) * 14;
          const y = 520 + rnd(i, seed + 7) * 1350 + Math.cos(t * 0.2 + i * 1.3) * 12;
          const r = 110 + rnd(i, seed + 3) * 150;
          const s = i * 3.7 + seed;
          return (
            <g key={i} opacity={0.55 + rnd(i, seed + 9) * 0.35}>
              <path d={blobD(x, y, r, r * (0.8 + rnd(i, seed + 5) * 0.3), s, t * 0.6, 0.07, 22)} fill={i % 2 ? farA : farB} />
              <path d={blobD(x, y, r * 0.86, r * 0.86 * (0.8 + rnd(i, seed + 5) * 0.3), s, t * 0.6, 0.07, 22)} fill={i % 2 ? farB : farA} opacity={0.65} />
              <path d={blobD(x + r * 0.08, y - r * 0.05, r * 0.3, r * 0.27, s + 2, t * 0.6, 0.1, 16)} fill={C.farRim} opacity={0.75} />
            </g>
          );
        })}
      </g>
      {membrane && <Membrane f={f} seed={seed} />}
      <Motes f={f} seed={seed} />
      </g>
    </g>
  );
};

/** a long tissue membrane crossing the frame, glowing pink (a cell wall seen from the side) */
export const Membrane: React.FC<{ f: number; seed?: number; y0?: number; o?: number }> = ({ f, seed = 1, y0 = 640, o = 0.55 }) => {
  const t = f / 60;
  const pts: string[] = [];
  for (let i = 0; i <= 24; i++) {
    const x = -60 + i * 50;
    const y = y0 + Math.sin(i * 0.42 + seed) * 70 + Math.sin(i * 0.17 + seed * 2 + t * 0.3) * 40 + (i * 9 * (seed % 2 ? 1 : -1));
    pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  const d = pts.join(" ");
  return (
    <g opacity={o}>
      <path d={d} stroke={C.membrane} strokeWidth={34} fill="none" opacity={0.18} strokeLinecap="round" />
      <path d={d} stroke={C.membrane} strokeWidth={12} fill="none" opacity={0.55} strokeLinecap="round" />
      <path d={d} stroke="#FFC2F0" strokeWidth={3} fill="none" opacity={0.8} strokeLinecap="round" strokeDasharray="2 14" />
    </g>
  );
};

/** motes of light rising slowly: the air of every cell scene */
export const Motes: React.FC<{ f: number; seed?: number; n?: number; color?: string }> = ({ f, seed = 1, n = 34, color }) => {
  const t = f / 60;
  return (
    <g style={{ mixBlendMode: "screen" }}>
      {Array.from({ length: n }, (_, i) => {
        const sp = 14 + rnd(i, seed + 11) * 26;
        const x = (rnd(i, seed + 13) * 1080 + Math.sin(t * 0.7 + i) * 18) % 1080;
        const y = 1920 - ((rnd(i, seed + 17) * 1500 + t * sp) % 1500) - 80;
        const r = 3 + rnd(i, seed + 19) * 9;
        const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * (1.5 + rnd(i, seed) * 2) + i));
        const col = color ?? (i % 3 === 0 ? "#B4FF4D" : i % 3 === 1 ? "#FF9BEF" : "#9FD0FF");
        return (
          <g key={i} opacity={tw * (y < 520 ? 0.25 : 1)}>
            <circle cx={x} cy={y} r={r * 3} fill={col} opacity={0.12} />
            <circle cx={x} cy={y} r={r} fill={col} opacity={0.75} />
          </g>
        );
      })}
    </g>
  );
};

/** keeps the caption band readable: the ground colour fades in over anything drawn under the caption */
export const CaptionShade: React.FC<{ to?: number }> = ({ to = 560 }) => <rect x={0} y={0} width={1080} height={to} fill="url(#vc-captionfade)" />;

// --------------------------------------------------------------------------------------------------- the cells
export type CellProps = {
  x: number;
  y: number;
  r: number;
  seed: number;
  f: number;
  /** 0 healthy cancer cell, 1 fully infected (green) */
  infect?: number;
  /** scale on top of r: swelling before a burst */
  swell?: number;
  squash?: number;
  rot?: number;
  /** 0..1 how much of the nucleus is still whole */
  nucleus?: number;
  /** 0..1 receptors ("puertas") out on the membrane */
  doors?: number;
  /** 0..1 a pulse of light on the rim */
  flash?: number;
  amp?: number;
  detail?: boolean;
  o?: number;
  /** a flat face: eyes looking towards (lx, ly) (a unit vector), `wide` 0..1 for shock, `open` 0..1 */
  face?: Face;
};

export type Face = { lx: number; ly: number; wide?: number; open?: number; worry?: number };

/** two eyes with pupils, flat style, centred on (x, y), eye size e */
export const Eyes: React.FC<{ x: number; y: number; e: number; face: Face; gap?: number }> = ({ x, y, e, face, gap = 1.35 }) => {
  const w = 1 + 0.35 * (face.wide ?? 0);
  const open = face.open ?? 1;
  const worry = face.worry ?? 0;
  return (
    <g>
      {[-1, 1].map((side) => {
        const ex = x + side * e * gap;
        return (
          <g key={side}>
            <ellipse cx={ex} cy={y} rx={e * w} ry={e * 1.2 * w * Math.max(0.08, open)} fill="#FFFFFF" />
            {open > 0.3 && <circle cx={ex + face.lx * e * 0.42} cy={y + face.ly * e * 0.5} r={e * 0.55} fill="#1A1238" />}
            {open > 0.3 && <circle cx={ex + face.lx * e * 0.42 - e * 0.18} cy={y + face.ly * e * 0.5 - e * 0.2} r={e * 0.17} fill="#fff" />}
            {worry > 0 && (
              // worried brows: the inner ends raised
              <path d={`M ${ex + side * e * 0.9} ${y - e * 1.45} L ${ex - side * e * 0.9} ${y - e * 1.55 - e * 0.5 * worry}`} stroke="#1A1238" strokeWidth={e * 0.32} strokeLinecap="round" opacity={Math.min(1, worry * 2)} />
            )}
          </g>
        );
      })}
    </g>
  );
};

/** a breast cancer cell, flat style: a thick glowing blue rim, a navy body with organelles, a magenta nucleus.
 *  `infect` recolours the same cell green: the state change happens to the object already on screen. */
export const CancerCell: React.FC<CellProps> = ({ x, y, r, seed, f, infect = 0, swell = 1, squash = 1, rot = 0, nucleus = 1, doors = 0, flash = 0, amp = 0.06, detail = true, o = 1, face }) => {
  const t = f / 60;
  const pulse = 1 + Math.sin(t * 2.1 + seed * 1.9) * 0.012;
  const R = r * swell * pulse;
  const rx = R, ry = R * squash;
  const k = clamp01(infect);
  const rimA = mixc(C.rim, C.iRim, k);
  const rimB = mixc(C.rim2, "#7BE03A", k);
  const body = mixc(C.body, C.iBody, k);
  const bodyLit = mixc(C.bodyLit, C.iBodyLit, k);
  const org = mixc(C.organelle, C.iOrg, k);
  const id = `cc${seed}`.replace(/\./g, "_");
  const outer = blobD(x, y, rx, ry, seed, t, amp, 30, rot);
  const inner = blobD(x, y, rx * 0.84, ry * 0.84, seed, t, amp, 30, rot);
  // with a face the nucleus sits low and to the side, out of the eyes' way
  const nr = R * (face ? 0.26 : 0.34);
  const nx = face ? x + R * 0.26 : x + Math.cos(seed * 2.3) * R * 0.1;
  const ny = face ? y + R * 0.34 * squash : y + Math.sin(seed * 2.3) * R * 0.1 * squash;
  return (
    <g opacity={o}>
      <defs>
        <radialGradient id={`${id}-b`} cx="0.36" cy="0.3" r="0.85">
          <stop offset="0" stopColor={bodyLit} />
          <stop offset="1" stopColor={body} />
        </radialGradient>
        <linearGradient id={`${id}-r`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor={rimA} />
          <stop offset="1" stopColor={rimB} />
        </linearGradient>
      </defs>
      {/* the glow around the rim */}
      <path d={outer} fill="none" stroke={rimA} strokeWidth={R * 0.22} opacity={0.16 + 0.4 * flash + 0.12 * k} />
      <path d={outer} fill={`url(#${id}-r)`} />
      <path d={inner} fill={`url(#${id}-b)`} />
      {detail && (
        <g opacity={0.9}>
          {Array.from({ length: 6 }, (_, i) => {
            const a = seed * 1.3 + i * 1.05;
            const d = R * (0.45 + 0.22 * rnd(i, seed));
            return (
              <ellipse
                key={i}
                cx={x + Math.cos(a + t * 0.15) * d * 0.95}
                cy={y + Math.sin(a + t * 0.15) * d * 0.95 * squash}
                rx={R * (0.07 + 0.05 * rnd(i, seed + 1))}
                ry={R * (0.045 + 0.03 * rnd(i, seed + 2))}
                transform={`rotate(${(a * 57).toFixed(0)} ${(x + Math.cos(a + t * 0.15) * d * 0.95).toFixed(1)} ${(y + Math.sin(a + t * 0.15) * d * 0.95 * squash).toFixed(1)})`}
                fill={org}
              />
            );
          })}
        </g>
      )}
      {/* the nucleus: whole, then breaking into pieces as the virus takes the cell */}
      {nucleus > 0.98 ? (
        <g>
          <path d={blobD(nx, ny, nr, nr * squash, seed + 5, t, 0.08, 22)} fill={mixc(C.nucDark, "#7A2A8E", k)} />
          <path d={blobD(nx, ny, nr * 0.9, nr * 0.9 * squash, seed + 5, t, 0.08, 22)} fill="url(#vc-nuc)" opacity={1 - 0.45 * k} />
          <circle cx={nx - nr * 0.25} cy={ny - nr * 0.2} r={nr * 0.22} fill="#FFD6F6" opacity={0.85 - 0.5 * k} />
        </g>
      ) : (
        <g>
          {Array.from({ length: 7 }, (_, i) => {
            const a = i * 0.9 + seed;
            const spread = (1 - nucleus) * nr * 1.3;
            return <circle key={i} cx={nx + Math.cos(a) * spread} cy={ny + Math.sin(a) * spread} r={nr * (0.32 - 0.12 * (1 - nucleus))} fill={mixc(C.nuc, "#8A3AB0", 1 - nucleus)} opacity={0.4 + 0.6 * nucleus} />;
          })}
        </g>
      )}
      {/* light from the top left */}
      <path
        d={`M ${x - rx * 0.62} ${y - ry * 0.35} Q ${x - rx * 0.5} ${y - ry * 0.68} ${x - rx * 0.12} ${y - ry * 0.74}`}
        stroke="#FFFFFF"
        strokeWidth={R * 0.07}
        strokeLinecap="round"
        fill="none"
        opacity={0.28}
      />
      {doors > 0 && <Doors x={x} y={y} r={R} seed={seed} f={f} k={doors} squash={squash} />}
      {face && <Eyes x={x - R * 0.06} y={y - R * 0.12 * squash} e={R * 0.15} face={face} />}
    </g>
  );
};

/** the receptors on a cell's membrane, drawn as little doorways standing out of it (CD46 pink, nectin-4 gold) */
export const Doors: React.FC<{ x: number; y: number; r: number; seed: number; f: number; k: number; squash?: number; n?: number }> = ({ x, y, r, seed, f, k, squash = 1, n = 16 }) => {
  const t = f / 60;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + seed * 0.3;
        const kk = clamp01(k * n * 1.15 - ((i * 7) % n)); // they arrive one after another around the rim
        if (kk <= 0) return null;
        const rr = r * wob(a, seed, t, 0.06) * 0.97;
        const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * squash;
        const h = r * 0.15 * (0.6 + 0.4 * kk);
        const w = r * 0.085;
        const ang = (a * 180) / Math.PI + 90;
        const gold = i % 3 === 1;
        return (
          <g key={i} transform={`translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${(0.4 + 0.6 * kk).toFixed(3)})`} opacity={Math.min(1, kk * 2)}>
            <path d={`M ${-w} 4 L ${-w} ${-h + w} A ${w} ${w} 0 0 1 ${w} ${-h + w} L ${w} 4 Z`} fill={gold ? "#FFC94A" : "#FF6FD8"} />
            <path d={`M ${-w * 0.5} 4 L ${-w * 0.5} ${-h + w * 1.1} A ${w * 0.5} ${w * 0.5} 0 0 1 ${w * 0.5} ${-h + w * 1.1} L ${w * 0.5} 4 Z`} fill={gold ? "#8A5A12" : "#7A1A6E"} />
          </g>
        );
      })}
    </g>
  );
};

/** a healthy cell: warm yellow, the colour of "fine" in the reference */
export const HealthyCell: React.FC<{ x: number; y: number; r: number; seed: number; f: number; o?: number }> = ({ x, y, r, seed, f, o = 1 }) => {
  const t = f / 60;
  return (
    <g opacity={o}>
      <path d={blobD(x, y, r, r * 0.92, seed, t, 0.05, 26)} fill="none" stroke={C.hLit} strokeWidth={r * 0.2} opacity={0.2} />
      <path d={blobD(x, y, r, r * 0.92, seed, t, 0.05, 26)} fill={C.hLit} />
      <path d={blobD(x, y, r * 0.85, r * 0.78, seed, t, 0.05, 26)} fill={C.hBody} />
      <path d={blobD(x + r * 0.05, y, r * 0.32, r * 0.3, seed + 3, t, 0.08, 18)} fill={C.hNuc} />
      <circle cx={x - r * 0.04} cy={y - r * 0.06} r={r * 0.08} fill="#FFE2B0" opacity={0.8} />
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------- the virus
/** the measles virus: a green ball studded with knobbed spikes, turning slowly. */
export const Measles: React.FC<{ x: number; y: number; r: number; f: number; seed?: number; rot?: number; glow?: number; o?: number; spikes?: number; face?: "none" | "grumpy" | "eager"; look?: [number, number] }> = ({ x, y, r, f, seed = 0, rot, glow = 1, o = 1, spikes = 18, face = "none", look = [0, 1] }) => {
  const t = f / 60;
  const ang = rot ?? t * 0.6 + seed;
  return (
    <g opacity={o}>
      {glow > 0 && <circle cx={x} cy={y} r={r * 1.9} fill="#9BFF5A" opacity={0.1 * glow} />}
      {glow > 0 && <circle cx={x} cy={y} r={r * 1.45} fill="#9BFF5A" opacity={0.12 * glow} />}
      {Array.from({ length: spikes }, (_, i) => {
        const a = ang + (i / spikes) * Math.PI * 2;
        const len = r * (0.36 + 0.06 * Math.sin(i * 2.7 + seed));
        const x1 = x + Math.cos(a) * r * 0.9, y1 = y + Math.sin(a) * r * 0.9;
        const x2 = x + Math.cos(a) * (r + len), y2 = y + Math.sin(a) * (r + len);
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.mDark} strokeWidth={r * 0.13} strokeLinecap="round" />
            <circle cx={x2} cy={y2} r={r * 0.13} fill={C.mKnob} />
          </g>
        );
      })}
      <circle cx={x} cy={y} r={r} fill={C.mDark} />
      <circle cx={x - r * 0.06} cy={y - r * 0.06} r={r * 0.9} fill={C.mBody} />
      {/* spike bases seen face on */}
      {Array.from({ length: 9 }, (_, i) => {
        const a = ang * 0.7 + i * 2.4;
        const d = r * (0.25 + 0.45 * rnd(i, seed + 3));
        return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d} r={r * 0.1} fill={C.mDark} opacity={0.55} />;
      })}
      <path d={`M ${x - r * 0.62} ${y - r * 0.2} A ${r * 0.66} ${r * 0.66} 0 0 1 ${x - r * 0.1} ${y - r * 0.66}`} stroke={C.mLit} strokeWidth={r * 0.13} strokeLinecap="round" fill="none" opacity={0.9} />
      {face === "eager" && (
        <g>
          {[-1, 1].map((side) => (
            <g key={side}>
              <ellipse cx={x + side * r * 0.3} cy={y} rx={r * 0.22} ry={r * 0.26} fill="#fff" />
              <circle cx={x + side * r * 0.3 + look[0] * r * 0.08} cy={y + look[1] * r * 0.09} r={r * 0.13} fill="#14301A" />
              <path d={`M ${x + side * r * 0.52} ${y - r * 0.36} L ${x + side * r * 0.1} ${y - r * 0.24}`} stroke="#14301A" strokeWidth={r * 0.09} strokeLinecap="round" />
            </g>
          ))}
          <path d={`M ${x - r * 0.18} ${y + r * 0.36} Q ${x} ${y + r * 0.5} ${x + r * 0.18} ${y + r * 0.36}`} stroke="#14301A" strokeWidth={r * 0.08} strokeLinecap="round" fill="none" />
        </g>
      )}
      {face === "grumpy" && (
        <g>
          <ellipse cx={x - r * 0.28} cy={y - r * 0.02} rx={r * 0.11} ry={r * 0.14} fill="#14301A" />
          <ellipse cx={x + r * 0.28} cy={y - r * 0.02} rx={r * 0.11} ry={r * 0.14} fill="#14301A" />
          <path d={`M ${x - r * 0.45} ${y - r * 0.28} L ${x - r * 0.12} ${y - r * 0.16}`} stroke="#14301A" strokeWidth={r * 0.08} strokeLinecap="round" />
          <path d={`M ${x + r * 0.45} ${y - r * 0.28} L ${x + r * 0.12} ${y - r * 0.16}`} stroke="#14301A" strokeWidth={r * 0.08} strokeLinecap="round" />
          <path d={`M ${x - r * 0.22} ${y + r * 0.38} Q ${x} ${y + r * 0.24} ${x + r * 0.22} ${y + r * 0.38}`} stroke="#14301A" strokeWidth={r * 0.07} strokeLinecap="round" fill="none" />
        </g>
      )}
    </g>
  );
};

/** vesicular stomatitis virus: a blue bullet with spikes (how the reference draws VSV) */
export const VSV: React.FC<{ x: number; y: number; len: number; f: number; rot?: number; o?: number; glow?: number }> = ({ x, y, len, f, rot = 0, o = 1, glow = 1 }) => {
  const w = len * 0.42;
  const t = f / 60;
  const spikes = 12;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) rotate(${rot + Math.sin(t * 1.3) * 3})`}>
      {glow > 0 && <ellipse cx={0} cy={0} rx={len * 0.9} ry={w * 1.4} fill="#7FD0FF" opacity={0.12 * glow} />}
      {Array.from({ length: spikes }, (_, i) => {
        const side = i % 2 ? 1 : -1;
        const px = -len / 2 + (len * 0.85 * Math.floor(i / 2)) / (spikes / 2 - 1) + len * 0.04;
        return (
          <g key={i}>
            <line x1={px} y1={(side * w) / 2} x2={px} y2={side * (w / 2 + w * 0.3)} stroke={C.vDark} strokeWidth={w * 0.12} strokeLinecap="round" />
            <circle cx={px} cy={side * (w / 2 + w * 0.3)} r={w * 0.1} fill={C.vLit} />
          </g>
        );
      })}
      <path d={`M ${-len / 2} ${-w / 2} L ${len * 0.18} ${-w / 2} A ${w / 2} ${w / 2} 0 0 1 ${len * 0.18} ${w / 2} L ${-len / 2} ${w / 2} Z`} fill={C.vDark} />
      <path d={`M ${-len / 2 + 4} ${-w / 2 + 6} L ${len * 0.17} ${-w / 2 + 6} A ${w / 2 - 6} ${w / 2 - 6} 0 0 1 ${len * 0.17} ${w / 2 - 6} L ${-len / 2 + 4} ${w / 2 - 6} Z`} fill={C.vBody} />
      <path d={`M ${-len / 2 + 14} ${-w * 0.22} L ${len * 0.12} ${-w * 0.22}`} stroke={C.vLit} strokeWidth={w * 0.12} strokeLinecap="round" opacity={0.85} />
    </g>
  );
};

/** a defence cell (lymphocyte): orange, a blue nucleus, short yellow legs it crawls with */
export const TCell: React.FC<{ x: number; y: number; r: number; seed: number; f: number; rot?: number; o?: number; reach?: number }> = ({ x, y, r, seed, f, rot = 0, o = 1, reach = 0 }) => {
  const t = f / 60;
  const legs = 9;
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r={r * 1.7} fill={C.tLit} opacity={0.08} />
      {Array.from({ length: legs }, (_, i) => {
        const a = rot + (i / legs) * Math.PI * 2 + Math.sin(t * 3 + i) * 0.12;
        const L = r * (0.55 + 0.25 * Math.sin(t * 4 + i * 1.7 + seed) + (i < 3 ? reach : 0));
        const x1 = x + Math.cos(a) * r * 0.8, y1 = y + Math.sin(a) * r * 0.8;
        const cx = x + Math.cos(a + 0.25) * (r + L * 0.6), cy = y + Math.sin(a + 0.25) * (r + L * 0.6);
        const x2 = x + Math.cos(a) * (r + L), y2 = y + Math.sin(a) * (r + L);
        return <path key={i} d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`} stroke={C.tLeg} strokeWidth={r * 0.14} strokeLinecap="round" fill="none" />;
      })}
      <path d={blobD(x, y, r, r, seed, t * 1.4, 0.08, 22)} fill={C.tDark} />
      <path d={blobD(x - r * 0.05, y - r * 0.05, r * 0.88, r * 0.88, seed, t * 1.4, 0.08, 22)} fill={C.tBody} />
      <path d={blobD(x + r * 0.08, y + r * 0.04, r * 0.5, r * 0.46, seed + 4, t, 0.1, 18)} fill={C.tNuc} />
      <circle cx={x - r * 0.02} cy={y - r * 0.06} r={r * 0.16} fill="#6E8BFF" opacity={0.9} />
      <path d={`M ${x - r * 0.6} ${y - r * 0.2} A ${r * 0.62} ${r * 0.62} 0 0 1 ${x - r * 0.15} ${y - r * 0.62}`} stroke={C.tLit} strokeWidth={r * 0.12} strokeLinecap="round" fill="none" />
    </g>
  );
};

/** an antibody: a little white Y */
export const Antibody: React.FC<{ x: number; y: number; s: number; rot?: number; o?: number }> = ({ x, y, s, rot = 0, o = 1 }) => (
  <g opacity={o} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M 0 22 L 0 0 M 0 0 L -14 -16 M 0 0 L 14 -16" stroke="#F2EEFF" strokeWidth={7} strokeLinecap="round" fill="none" />
    <circle cx={-14} cy={-16} r={4.5} fill="#FFD84D" />
    <circle cx={14} cy={-16} r={4.5} fill="#FFD84D" />
  </g>
);

// --------------------------------------------------------------------------------------------------------- labels
/** the label: a rounded pill of colour with white bold type. (x, y) is its centre. */
export const Pill: React.FC<{ x: number; y: number; text: string; color: string; size?: number; o?: number; scale?: number }> = ({ x, y, text, color, size = 40, o = 1, scale = 1 }) => {
  const w = text.length * size * 0.56 + size * 1.3;
  const h = size * 1.62;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={-w / 2} y={-h / 2 + 5} width={w} height={h} rx={h * 0.32} fill="#000" opacity={0.25} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.32} fill={color} />
      <rect x={-w / 2 + 4} y={-h / 2 + 4} width={w - 8} height={h * 0.38} rx={h * 0.2} fill="#fff" opacity={0.12} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={size} fill="#fff">
        {text}
      </text>
    </g>
  );
};

/** the grey source line under a real number */
export const Source: React.FC<{ x: number; y: number; text: string; o?: number; anchor?: "start" | "middle" | "end" }> = ({ x, y, text, o = 1, anchor = "middle" }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={FONT} fontWeight={400} fontSize={32} fill={C.dim} opacity={o}>
    {text}
  </text>
);

// ------------------------------------------------------------------------------------------------- tumour layout
export type TumourCell = { x: number; y: number; r: number; seed: number; i: number; d: number };

/** a packed mass of cells inside a blob outline: a hexagonal grid, jittered, kept where the outline is */
export function tumourLayout(cx: number, cy: number, R: number, s: number, seed: number, squashY = 1): TumourCell[] {
  const out: TumourCell[] = [];
  const rows = Math.ceil((R * 2) / (s * 0.866)) + 2;
  const cols = Math.ceil((R * 2) / s) + 2;
  let i = 0;
  for (let rI = -rows / 2; rI <= rows / 2; rI++) {
    for (let cI = -cols / 2; cI <= cols / 2; cI++) {
      const x0 = cx + (cI + (Math.abs(Math.round(rI)) % 2 ? 0.5 : 0)) * s + (rnd(i, seed) - 0.5) * s * 0.18;
      const y0 = cy + rI * s * 0.866 * squashY + (rnd(i, seed + 1) - 0.5) * s * 0.18;
      const a = Math.atan2(y0 - cy, x0 - cx);
      const lim = R * wob(a, seed, 0, 0.12);
      const d = Math.hypot((x0 - cx), (y0 - cy) / squashY);
      if (d < lim - s * 0.25) out.push({ x: x0, y: y0, r: s * (0.5 + rnd(i, seed + 2) * 0.08), seed: seed * 10 + i, i, d: d / lim });
      i++;
    }
  }
  return out.sort((a, b) => a.y - b.y);
}

/** the tumour's skin: the glowing pink outline the reference draws around a mass of cancer cells */
export const TumourSkin: React.FC<{ cx: number; cy: number; R: number; seed: number; f: number; squashY?: number; o?: number }> = ({ cx, cy, R, seed, f, squashY = 1, o = 1 }) => {
  const t = f / 60;
  const d = blobD(cx, cy, R * 1.04, R * 1.04 * squashY, seed, t * 0.5, 0.12, 40);
  return (
    <g opacity={o}>
      <path d={d} fill="none" stroke={C.membrane} strokeWidth={60} opacity={0.12} />
      <path d={d} fill={C.tissue} />
      <path d={d} fill="none" stroke={C.membrane} strokeWidth={10} opacity={0.85} />
      <path d={d} fill="none" stroke="#FFC2F0" strokeWidth={3} opacity={0.9} />
    </g>
  );
};

// ------------------------------------------------------------------------------------------------- the syringe
/** a syringe, flat style, drawn along +y from its needle tip at (0,0) upwards: rotate the group to aim it.
 *  `fill` 0..1 the green liquid left, `plunger` follows it. Viruses swirl in the liquid. */
export const Syringe: React.FC<{ f: number; fill?: number; needle?: number; barrel?: number; w?: number; liquid?: string; flow?: number }> = ({ f, fill = 1, needle = 380, barrel = 760, w = 190, liquid = "#8CFF5A", flow = 0 }) => {
  const t = f / 60;
  const top = needle + 70; // where the barrel starts
  const lq = barrel * 0.92 * clamp01(fill);
  const plY = top + 20 + lq; // plunger face
  return (
    <g>
      {/* needle */}
      <path d={`M -11 ${needle + 4} L -11 24 L 0 0 L 11 24 L 11 ${needle + 4} Z`} fill={C.steel} />
      <path d={`M 4 ${needle} L 4 30`} stroke={C.steelDark} strokeWidth={5} opacity={0.6} />
      <path d={`M -4 ${needle} L -4 30`} stroke="#fff" strokeWidth={4} opacity={0.9} />
      {flow > 0 && <path d={`M 0 ${needle} L 0 ${needle * (1 - flow)}`} stroke={liquid} strokeWidth={9} strokeLinecap="round" opacity={0.95} />}
      {/* hub */}
      <rect x={-34} y={needle} width={68} height={74} rx={10} fill="#3A6BF0" />
      <rect x={-34} y={needle} width={20} height={74} rx={8} fill="#6E95FF" opacity={0.9} />
      {/* barrel glass, liquid, viruses */}
      <rect x={-w / 2 - 10} y={top} width={w + 20} height={26} rx={12} fill="#3A6BF0" />
      <rect x={-w / 2} y={top + 10} width={w} height={barrel} rx={26} fill="#BFE6FF" opacity={0.22} />
      <rect x={-w / 2 + 8} y={top + 20} width={w - 16} height={lq} rx={18} fill={liquid} opacity={0.88} />
      <rect x={-w / 2 + 8} y={top + 20} width={w - 16} height={lq} rx={18} fill="#E8FFB0" opacity={0.18} />
      {Array.from({ length: 14 }, (_, i) => {
        const vy = top + 40 + ((rnd(i, 3) * barrel * 0.9 + t * (20 + rnd(i, 4) * 30)) % Math.max(1, lq - 30));
        const vx = Math.sin(t * 1.5 + i * 2) * (w * 0.3);
        if (vy > top + 20 + lq - 16) return null;
        return <Measles key={i} x={vx} y={vy} r={9 + rnd(i, 5) * 5} f={f} seed={i} glow={0} spikes={10} />;
      })}
      {/* graduations */}
      {Array.from({ length: 11 }, (_, i) => (
        <line key={i} x1={w / 2 - 6} x2={w / 2 - (i % 5 === 0 ? 46 : 26)} y1={top + 60 + i * 64} y2={top + 60 + i * 64} stroke="#fff" strokeWidth={5} opacity={0.75} strokeLinecap="round" />
      ))}
      <rect x={-w / 2 + 14} y={top + 30} width={16} height={barrel - 60} rx={8} fill="#fff" opacity={0.35} />
      {/* plunger */}
      <rect x={-w / 2 + 8} y={plY} width={w - 16} height={46} rx={12} fill="#2B2F6B" />
      <rect x={-w * 0.13} y={plY + 46} width={w * 0.26} height={barrel + 200} fill="#E6E1FF" />
      <rect x={-w * 0.13} y={plY + 46} width={w * 0.08} height={barrel + 200} fill="#fff" opacity={0.6} />
    </g>
  );
};

/** a hand in a purple lab glove gripping something that runs along +y through (0, 0): fingers wrap across it,
 *  the palm and the white coat cuff on the -x side. Drawn in the held thing's frame: rotate it with that thing. */
export const GloveGrip: React.FC<{ w?: number }> = ({ w = 190 }) => (
  <g>
    {/* coat cuff and sleeve, going off on the palm side */}
    <path d={`M ${-w * 0.95} -60 L ${-w * 2.8} -40 L ${-w * 2.8} 420 L ${-w * 0.95} 400 Z`} fill={C.coat} />
    <path d={`M ${-w * 0.95} -60 L ${-w * 1.25} -58 L ${-w * 1.25} 402 L ${-w * 0.95} 400 Z`} fill={C.coatShade} />
    {/* palm */}
    <path d={`M ${-w * 1.0} -20 C ${-w * 0.7} -10, ${-w * 0.55} 50, ${-w * 0.55} 120 L ${-w * 0.55} 300 C ${-w * 0.55} 350, ${-w * 0.75} 380, ${-w * 1.0} 380 Z`} fill={C.gloveDark} />
    {/* four fingers across the barrel */}
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <rect x={-w * 0.62} y={30 + i * 80} width={w * 1.24} height={70} rx={35} fill={i % 2 ? C.glove : C.gloveLit} />
        <rect x={w * 0.05} y={38 + i * 80} width={w * 0.4} height={18} rx={9} fill="#fff" opacity={0.22} />
      </g>
    ))}
    {/* thumb along the barrel */}
    <rect x={-w * 0.75} y={-90} width={w * 0.42} height={150} rx={w * 0.21} fill={C.gloveLit} />
  </g>
);

/** the syringe as the hooks hold it: aimed at (tipX, tipY) from the top right, the gloved hand sliding in with `hand` */
export const SyringeRig: React.FC<{ f: number; tipX: number; tipY: number; ang?: number; fill?: number; flow?: number; hand?: number; o?: number }> = ({ f, tipX, tipY, ang = -145, fill = 1, flow = 0, hand = 1, o = 1 }) => (
  <g transform={`translate(${tipX.toFixed(1)} ${tipY.toFixed(1)}) rotate(${ang})`} opacity={o}>
    <Syringe f={f} fill={fill} flow={flow} />
    {hand > 0 && (
      <g transform={`translate(0 ${(700 + (1 - hand) * 520).toFixed(1)})`}>
        <GloveGrip />
      </g>
    )}
  </g>
);

/** a heart, soft pink, centred on (x, y) */
export const Heart: React.FC<{ x: number; y: number; s: number; o?: number }> = ({ x, y, s, o = 1 }) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`} opacity={o}>
    <path d="M 0 14 C -26 -4, -22 -26, -8 -26 C -2 -26, 0 -20, 0 -16 C 0 -20, 2 -26, 8 -26 C 22 -26, 26 -4, 0 14 Z" fill="#FF5FA8" />
    <path d="M -14 -16 C -12 -21, -8 -22, -5 -21" stroke="#FFD0E6" strokeWidth={4} strokeLinecap="round" fill="none" />
  </g>
);

/** a vaccine vial: glass, a little liquid, an aluminium cap with a coloured top */
export const Vial: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-70} y={-120} width={140} height={250} rx={34} fill="#CFE9FF" opacity={0.3} />
    <rect x={-58} y={-10} width={116} height={128} rx={26} fill="#FFB3D9" opacity={0.85} />
    <rect x={-70} y={-40} width={140} height={74} fill="#FFFFFF" />
    <text x={0} y={10} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={32} fill={C.pillBlue}>VACUNA</text>
    <rect x={-52} y={-160} width={104} height={48} rx={10} fill="#B9C3D6" />
    <rect x={-60} y={-190} width={120} height={36} rx={12} fill="#FF8A1F" />
    <rect x={-54} y={-110} width={14} height={210} rx={7} fill="#fff" opacity={0.6} />
  </g>
);


// --------------------------------------------------------------------------------------------------- the people
/** a hanging drop of virus suspension at (x, y) (its top), r its size, tiny eager viruses inside */
export const Drop: React.FC<{ x: number; y: number; r: number; f: number; o?: number; stretch?: number }> = ({ x, y, r, f, o = 1, stretch = 0 }) => {
  const t = f / 60;
  const wb = 1 + Math.sin(t * 9) * 0.04;
  const h = r * (2.1 + stretch);
  const d = `M ${x} ${y} C ${x + r * 0.5} ${y + h * 0.35}, ${x + r * wb} ${y + h * 0.55}, ${x + r * wb} ${y + h * 0.72} A ${r * wb} ${r} 0 0 1 ${x - r * wb} ${y + h * 0.72} C ${x - r * wb} ${y + h * 0.55}, ${x - r * 0.5} ${y + h * 0.35}, ${x} ${y} Z`;
  return (
    <g opacity={o}>
      <circle cx={x} cy={y + h * 0.7} r={r * 2} fill="#9BFF5A" opacity={0.14} />
      <path d={d} fill="#8CFF5A" opacity={0.82} />
      <path d={d} fill="#E8FFB0" opacity={0.18} />
      {Array.from({ length: 5 }, (_, i) => (
        <Measles key={i} x={x + Math.sin(t * 2.2 + i * 1.3) * r * 0.45} y={y + h * 0.72 + Math.cos(t * 1.9 + i * 2.1) * r * 0.45} r={r * 0.2} f={f} seed={i + 90} glow={0} spikes={9} face="eager" look={[0, 1]} />
      ))}
      <path d={`M ${x - r * 0.55} ${y + h * 0.62} Q ${x - r * 0.6} ${y + h * 0.85} ${x - r * 0.25} ${y + h * 0.95}`} stroke="#fff" strokeWidth={r * 0.12} strokeLinecap="round" fill="none" opacity={0.6} />
    </g>
  );
};

/** a conical lab flask, its foot at (x, y), green with viruses and bubbles */
export const Flask: React.FC<{ x: number; y: number; s?: number; f: number; o?: number; level?: number; id: string }> = ({ x, y, s = 1, f, o = 1, level = 0.55, id }) => {
  const t = f / 60;
  const body = "M -26 -210 L -26 -130 L -100 -18 Q -108 0 -88 0 L 88 0 Q 108 0 100 -18 L 26 -130 L 26 -210 Z";
  const ly = -130 * level * 1.15;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <defs>
        <clipPath id={`flask-${id}`}>
          <path d={body} />
        </clipPath>
      </defs>
      <circle cx={0} cy={-50} r={150} fill="#9BFF5A" opacity={0.1} />
      <path d={body} fill="#CFE9FF" opacity={0.22} />
      <g clipPath={`url(#flask-${id})`}>
        <rect x={-120} y={ly + Math.sin(t * 3) * 3} width={240} height={200} fill="#8CFF5A" opacity={0.85} />
        {Array.from({ length: 7 }, (_, i) => {
          const by = -((t * (40 + i * 9) + i * 37) % Math.max(10, -ly));
          return <circle key={i} cx={-60 + ((i * 37) % 120)} cy={by} r={4 + (i % 3) * 3} fill="#E8FFB0" opacity={0.8} />;
        })}
        {Array.from({ length: 4 }, (_, i) => (
          <Measles key={`v${i}`} x={-50 + i * 34} y={-30 - (i % 2) * 26 + Math.sin(t * 2 + i) * 6} r={11} f={f} seed={i + 120} glow={0} spikes={9} />
        ))}
      </g>
      <path d={body} fill="none" stroke="#E6F4FF" strokeWidth={6} opacity={0.7} />
      <rect x={-34} y={-222} width={68} height={16} rx={6} fill="#E6F4FF" opacity={0.8} />
      <path d="M -14 -190 L -14 -140 L -70 -40" stroke="#fff" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.55} />
    </g>
  );
};

/** Beata Halassy, drawn flat: lab coat, glasses, shoulder-length hair. Local units: (0, 0) is the base
 *  of her neck; she is about 1100 units from hair to the bottom of the frame. The arm she injects with is drawn by
 *  the scene (it holds the syringe); `rightHand` places her other hand (her right, our left) and `flask` puts a
 *  flask in it. `look` is where her eyes point (a unit vector). */
export const Beata: React.FC<{ x: number; y: number; s: number; f: number; look?: [number, number]; rightHand?: [number, number]; flask?: number; breathe?: boolean; glow?: { x: number; y: number; r: number; color: string; o: number }; leftHand?: [number, number]; finger?: number; worry?: number }> = ({ x, y, s, f, look = [0.3, 0.6], rightHand = [-250, 680], flask = 0, breathe = true, glow, leftHand, finger = 0, worry = 0 }) => {
  const t = f / 60;
  const br = breathe ? 1 + Math.sin(t * 2.2) * 0.006 : 1;
  const blink = Math.floor(t * 60) % 230 < 6 ? 0.1 : 1;
  const [hx, hy] = rightHand;
  const elbow: [number, number] = [-300, (40 + hy) / 2 + 60];
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${s * br})`}>
      {/* hair behind */}
      <path d="M -150 -250 Q -190 -120 -168 -20 Q 0 20 168 -20 Q 190 -120 150 -250 Z" fill="#6E4630" />
      {/* coat */}
      <path d="M -232 34 Q -250 -2 -196 -12 L -60 -24 L 60 -24 L 196 -12 Q 250 -2 232 34 L 286 980 L -286 980 Z" fill={C.coat} />
      <path d="M 40 -22 L 196 -12 Q 250 -2 232 34 L 286 980 L 60 980 Z" fill={C.coatShade} opacity={0.45} />
      {/* shirt in the V, lapels */}
      <path d="M -66 -22 L 66 -22 L 0 340 Z" fill="#2D9C9E" />
      <path d="M -66 -22 L 0 340 L -20 345 L -118 40 Z" fill={C.coatShade} />
      <path d="M 66 -22 L 0 340 L 20 345 L 118 40 Z" fill="#B8AEDD" />
      {/* breast pocket with pens, badge */}
      <rect x={-205} y={260} width={110} height={18} rx={6} fill={C.coatShade} />
      <rect x={-188} y={226} width={12} height={46} rx={6} fill="#3A6BF0" />
      <rect x={-166} y={232} width={12} height={40} rx={6} fill="#FF5F8A" />
      <rect x={-200} y={120} width={96} height={58} rx={10} fill="#FFFFFF" />
      <rect x={-200} y={120} width={96} height={16} rx={6} fill="#3A6BF0" />
      {/* what glows under her skin */}
      {glow && glow.o > 0 && (
        <g opacity={glow.o} style={{ mixBlendMode: "screen" }}>
          <circle cx={glow.x} cy={glow.y} r={glow.r * 2.2} fill={glow.color} opacity={0.18} />
          <circle cx={glow.x} cy={glow.y} r={glow.r * 1.3} fill={glow.color} opacity={0.35} />
          <circle cx={glow.x} cy={glow.y} r={glow.r * 0.7} fill={glow.color} opacity={0.9} />
        </g>
      )}
      {/* neck and head */}
      <rect x={-44} y={-86} width={88} height={80} rx={20} fill={C.skin} />
      <path d="M -44 -40 Q 0 -10 44 -40 L 44 -20 Q 0 6 -44 -20 Z" fill={C.skinShade} />
      <circle cx={-118} cy={-205} r={24} fill={C.skin} />
      <circle cx={118} cy={-205} r={24} fill={C.skin} />
      <ellipse cx={0} cy={-212} rx={120} ry={138} fill={C.skin} />
      <ellipse cx={-78} cy={-158} rx={22} ry={13} fill="#FF7FA0" opacity={0.35} />
      <ellipse cx={78} cy={-158} rx={22} ry={13} fill="#FF7FA0" opacity={0.35} />
      <path d="M -8 -192 Q -18 -168 -2 -164 Q 8 -164 10 -170" stroke={C.skinShade} strokeWidth={7} strokeLinecap="round" fill="none" />
      <path d="M -24 -132 Q 0 -118 24 -132" stroke="#B0505A" strokeWidth={7} strokeLinecap="round" fill="none" />
      {/* eyes behind the glasses */}
      {[-50, 50].map((ex) => (
        <g key={ex}>
          <ellipse cx={ex + look[0] * 9} cy={-204 + look[1] * 7} rx={10} ry={13 * blink} fill="#2B2350" />
          <circle cx={ex + look[0] * 9 - 3} cy={-208 + look[1] * 7} r={3.5} fill="#fff" opacity={blink} />
        </g>
      ))}
      <path d={`M -82 ${-250 + 6 * worry} Q -52 -262 -24 ${-250 - 10 * worry}`} stroke="#5A3826" strokeWidth={8} strokeLinecap="round" fill="none" />
      <path d={`M 82 ${-250 + 6 * worry} Q 52 -262 24 ${-250 - 10 * worry}`} stroke="#5A3826" strokeWidth={8} strokeLinecap="round" fill="none" />
      {/* glasses */}
      <circle cx={-50} cy={-205} r={40} fill="#FFFFFF" opacity={0.14} stroke="#2B2350" strokeWidth={8} />
      <circle cx={50} cy={-205} r={40} fill="#FFFFFF" opacity={0.14} stroke="#2B2350" strokeWidth={8} />
      <path d="M -10 -208 Q 0 -216 10 -208" stroke="#2B2350" strokeWidth={7} fill="none" />
      <path d="M -66 -228 L -40 -238" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.6} />
      {/* hair in front: fringe and side locks */}
      <path d="M -130 -226 Q -142 -364 0 -368 Q 142 -364 130 -226 Q 110 -300 30 -296 Q -50 -306 -130 -226 Z" fill="#8A5A3C" />
      <path d="M -130 -232 Q -168 -150 -150 -64 L -112 -84 Q -124 -170 -114 -224 Z" fill="#8A5A3C" />
      <path d="M 130 -232 Q 168 -150 150 -64 L 112 -84 Q 124 -170 114 -224 Z" fill="#7A4E33" />
      <path d="M -60 -350 Q 0 -362 60 -350" stroke="#B07E5A" strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.7} />
      {leftHand && (
        <g>
          <path d={`M 214 50 Q 300 ${(40 + leftHand[1]) / 2 + 60} ${leftHand[0]} ${leftHand[1]}`} stroke={C.coat} strokeWidth={98} strokeLinecap="round" fill="none" />
          <path d={`M 214 50 Q 300 ${(40 + leftHand[1]) / 2 + 60} ${leftHand[0]} ${leftHand[1]}`} stroke={C.coatShade} strokeWidth={30} strokeLinecap="round" fill="none" opacity={0.6} transform="translate(22 0)" />
          <circle cx={leftHand[0]} cy={leftHand[1]} r={46} fill={C.glove} />
        </g>
      )}
      {/* her right arm (our left): down by her side, or up with a flask */}
      <path d={`M -214 50 Q ${elbow[0]} ${elbow[1]} ${hx} ${hy}`} stroke={C.coat} strokeWidth={98} strokeLinecap="round" fill="none" />
      <path d={`M -214 50 Q ${elbow[0]} ${elbow[1]} ${hx} ${hy}`} stroke={C.coatShade} strokeWidth={30} strokeLinecap="round" fill="none" opacity={0.5} transform="translate(-22 0)" />
      {flask > 0 && <Flask id="beata" x={hx} y={hy - 20} s={1.1} f={f} o={Math.min(1, flask * 2)} />}
      {finger > 0 && <rect x={hx - 13} y={hy - 46 - 64 * finger} width={26} height={70 * finger + 10} rx={13} fill={C.glove} />}
      <circle cx={hx} cy={hy} r={46} fill={C.glove} />
      <path d={`M ${hx - 30} ${hy - 30} Q ${hx} ${hy - 50} ${hx + 30} ${hy - 30}`} stroke={C.gloveLit} strokeWidth={14} strokeLinecap="round" fill="none" />
    </g>
  );
};

/** her lab behind her, flat: shelves of glowing jars, a microscope. k 0..1 builds it in */
export const Lab: React.FC<{ f: number; k: number }> = ({ f, k }) => {
  const item = (i: number) => clamp01(k * 6 - i);
  const t = f / 60;
  const shelf = (y: number, i: number) => (
    <g opacity={item(i)} transform={`translate(0 ${(1 - item(i)) * 40})`}>
      <rect x={-20} y={y} width={1120} height={22} rx={8} fill="#2E1760" />
      <rect x={-20} y={y + 22} width={1120} height={10} fill="#1E0D44" />
    </g>
  );
  const jar = (x: number, y: number, w: number, h: number, c: string, i: number) => (
    <g key={`${x}-${y}`} opacity={item(i) * 0.95} transform={`translate(0 ${(1 - item(i)) * 40})`}>
      <circle cx={x} cy={y - h * 0.45} r={w * 1.1} fill={c} opacity={0.12 + 0.04 * Math.sin(t * 2 + x)} />
      <rect x={x - w / 2} y={y - h} width={w} height={h} rx={w * 0.25} fill="#9DB7FF" opacity={0.18} />
      <rect x={x - w / 2 + 6} y={y - h * 0.6} width={w - 12} height={h * 0.6 - 6} rx={w * 0.2} fill={c} opacity={0.75} />
      <rect x={x - w * 0.32} y={y - h - 14} width={w * 0.64} height={16} rx={5} fill="#3A2A86" />
    </g>
  );
  return (
    <g>
      {shelf(760, 0)}
      {jar(90, 760, 90, 150, "#8CFF5A", 1)}
      {jar(200, 760, 70, 110, "#FF6FD8", 1.4)}
      {jar(890, 760, 80, 130, "#8CFF5A", 1.8)}
      {jar(1000, 760, 96, 170, "#6EC8FF", 2.2)}
      {shelf(1080, 2)}
      {jar(120, 1080, 110, 120, "#8CFF5A", 2.6)}
      {jar(960, 1080, 120, 150, "#8CFF5A", 3)}
      <g opacity={item(3.6)} transform={`translate(110 ${1500 + (1 - item(3.6)) * 40})`}>
        <rect x={-90} y={-14} width={180} height={28} rx={10} fill="#3A2A86" />
        <path d="M 30 -14 L 30 -170 Q 30 -230 -30 -250 L -60 -220 Q -10 -200 -10 -160 L -10 -14 Z" fill="#4B3AA8" />
        <rect x={-64} y={-300} width={44} height={110} rx={14} fill="#5B4AC8" transform="rotate(24 -42 -245)" />
        <rect x={-50} y={-110} width={120} height={16} rx={6} fill="#6E5CE0" />
        <circle cx={10} cy={-118} r={10} fill="#8CFF5A" />
      </g>
    </g>
  );
};


/** a doctor, head and shoulders, flat: scrubs, a stethoscope. (x, y) the base of the neck */
export const Doctor: React.FC<{ x: number; y: number; s: number; f: number; skin?: string; hair?: string; scrubs?: string; look?: [number, number]; long?: boolean }> = ({ x, y, s, f, skin = "#C98E6A", hair = "#2B1E1A", scrubs = "#2EA6A0", look = [0, 0.4], long = false }) => {
  const blink = Math.floor(f + x) % 200 < 5 ? 0.1 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {long && <path d="M -140 -240 Q -175 -100 -150 -10 L 150 -10 Q 175 -100 140 -240 Z" fill={hair} />}
      <path d="M -230 40 Q -240 -6 -170 -16 L 170 -16 Q 240 -6 230 40 L 260 420 L -260 420 Z" fill={scrubs} />
      <path d="M -60 -16 L 0 90 L 60 -16 Z" fill="#1F7E7A" />
      <path d="M -70 -10 Q -110 150 -40 200 Q 0 220 30 170" stroke="#5C6478" strokeWidth={12} fill="none" strokeLinecap="round" />
      <circle cx={34} cy={170} r={20} fill="#C9D2E0" />
      <rect x={-40} y={-80} width={80} height={72} rx={18} fill={skin} />
      <ellipse cx={0} cy={-200} rx={112} ry={128} fill={skin} />
      {[-42, 42].map((ex) => (
        <ellipse key={ex} cx={ex + look[0] * 8} cy={-196 + look[1] * 6} rx={10} ry={12 * blink} fill="#1A1238" />
      ))}
      <path d="M -20 -134 Q 0 -126 20 -134" stroke="#7A3A3A" strokeWidth={6} strokeLinecap="round" fill="none" />
      <path d="M -116 -210 Q -130 -340 0 -340 Q 130 -340 116 -210 Q 90 -280 0 -276 Q -90 -280 -116 -210 Z" fill={hair} />
    </g>
  );
};

/** a pointing hand, flat, the fingertip at (0, 0), pointing up; `press` 0..1 pushes it in a little */
export const PointHand: React.FC<{ x: number; y: number; s?: number; press?: number; o?: number }> = ({ x, y, s = 1, press = 0, o = 1 }) => (
  <g transform={`translate(${x} ${y + press * 10}) scale(${s})`} opacity={o}>
    <rect x={-60} y={150} width={150} height={420} rx={40} fill={C.pillPurple} />
    <path d="M -58 120 Q -70 250 -40 300 L 80 300 Q 110 250 92 130 Q 70 90 30 100 Z" fill="#F2B48C" />
    <rect x={-24} y={0} width={46} height={190} rx={23} fill="#F2B48C" />
    <rect x={-14} y={8} width={26} height={30} rx={10} fill="#FFD9C2" opacity={0.8} />
    {[0, 1, 2].map((i) => (
      <rect key={i} x={24 + i * 22} y={106 + i * 8} width={40} height={96} rx={20} fill="#E8A27C" />
    ))}
    <path d="M -58 160 Q -100 140 -96 100 Q -90 76 -60 100 Z" fill="#E8A27C" />
  </g>
);

/** a little tumour: five cancer cells with faces, for timelines */
export const MiniTumour: React.FC<{ x: number; y: number; s: number; f: number; infect?: number; o?: number; worry?: number }> = ({ x, y, s, f, infect = 0, o = 1, worry = 0.4 }) => (
  <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
    {[
      [-30, 14],
      [30, 14],
      [0, -22],
      [-14, 44],
      [18, 46],
    ].map(([dx, dy], i) => (
      <CancerCell key={i} x={dx} y={dy} r={26} seed={200 + i} f={f} infect={infect} amp={0.08} detail={false} face={{ lx: 0, ly: 0.3, worry }} />
    ))}
  </g>
);

/** surgical forceps, flat, tips at (0, 0) pointing down; `open` 0..1 */
export const Forceps: React.FC<{ x: number; y: number; s?: number; open?: number }> = ({ x, y, s = 1, open = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-1, 1].map((side) => (
      <g key={side} transform={`rotate(${side * (4 + 10 * open)} 0 -520)`}>
        <path d={`M ${side * 6} 0 L ${side * 26} -500 L ${side * 46} -500 L ${side * 22} 0 Z`} fill={C.steel} />
        <path d={`M ${side * 14} -40 L ${side * 34} -480`} stroke="#fff" strokeWidth={5} opacity={0.6} />
        <circle cx={side * 70} cy={-560} r={44} fill="none" stroke={C.steelDark} strokeWidth={16} />
      </g>
    ))}
  </g>
);

/** an IV drip on its stand: the bag at (x, y), the drip chamber below, drops falling while `drip` > 0 */
export const IVDrip: React.FC<{ x: number; y: number; f: number; drip?: number; tubeTo?: [number, number] }> = ({ x, y, f, drip = 0, tubeTo }) => {
  const t = f / 60;
  return (
    <g>
      <rect x={x - 8} y={y - 160} width={16} height={1000} rx={8} fill="#8E9AB8" />
      <path d={`M ${x - 70} ${y - 150} L ${x + 70} ${y - 150}`} stroke="#8E9AB8" strokeWidth={12} strokeLinecap="round" />
      <rect x={x - 90} y={y - 120} width={180} height={240} rx={40} fill="#D8F0FF" opacity={0.35} />
      <rect x={x - 76} y={y - 40} width={152} height={146} rx={30} fill="#FFE27A" opacity={0.85} />
      <rect x={x - 70} y={y - 104} width={20} height={190} rx={10} fill="#fff" opacity={0.5} />
      <rect x={x - 16} y={y + 120} width={32} height={70} rx={10} fill="#D8F0FF" opacity={0.6} />
      {drip > 0 && <circle cx={x} cy={y + 132 + ((t * 60) % 30) * 1.6} r={6} fill="#FFE27A" opacity={drip} />}
      {tubeTo && <path d={`M ${x} ${y + 190} Q ${x} ${tubeTo[1]} ${tubeTo[0]} ${tubeTo[1]}`} stroke="#D8F0FF" strokeWidth={10} fill="none" opacity={0.7} />}
      <rect x={x - 100} y={y + 820} width={200} height={20} rx={10} fill="#8E9AB8" />
    </g>
  );
};
