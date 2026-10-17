// The cast of this reel, all drawn the same way so they read as one funny world: a thick violet outline, two-tone
// shading, a white shine, and a face on everything that can have one (the calendar, the stopwatch, the satellite,
// the bones). The face is one component, so every character blinks, looks and reacts the same way.
import React from "react";
import { clamp01, lerp, rnd } from "./kit";
import { P, mixHex } from "./toon";

export const OL = "#2A1F5C"; // the outline every character shares
export const LW = 7; // its width at scale 1
export const SKIN = "#FFD2B0";
export const HAIR = "#4A2C22";
export const ORANGE = "#FF7A2F";
export const ORANGE_D = "#D9531A";
export const LILAC = "#E6E1F5";
export const LILAC_D = "#B7AFD4";
export const PINK = "#FF7EB6";

export type Mood = "happy" | "wow" | "worried" | "proud" | "tired" | "calm";

/** eyes, brows, cheeks and a mouth. r is the size of one eye. Everything with a face in this reel uses it */
export const Face: React.FC<{ x: number; y: number; r: number; f: number; mood?: Mood; look?: [number, number]; gap?: number; cheeks?: boolean; seed?: number }> = ({
  x,
  y,
  r,
  f,
  mood = "happy",
  look = [0, 0],
  gap = 1.25,
  cheeks = true,
  seed = 0,
}) => {
  const blink = Math.floor(f + seed * 37) % 160 < 5 ? 0.1 : 1;
  const tired = mood === "tired" ? 0.55 : 1;
  const wide = mood === "wow" ? 1.15 : 1;
  const ex = r * gap;
  const lx = look[0] * r * 0.35;
  const ly = look[1] * r * 0.35;
  const mouthY = y + r * 1.45;
  const mouth =
    mood === "wow" ? (
      <ellipse cx={x} cy={mouthY + r * 0.15} rx={r * 0.32} ry={r * 0.42} fill="#5A1E3A" stroke={OL} strokeWidth={r * 0.12} />
    ) : mood === "worried" || mood === "tired" ? (
      <path d={`M ${x - r * 0.55} ${mouthY + r * 0.2} q ${r * 0.28} ${-r * 0.3} ${r * 0.55} 0 q ${r * 0.28} ${r * 0.3} ${r * 0.55} 0`} stroke={OL} strokeWidth={r * 0.16} fill="none" strokeLinecap="round" />
    ) : mood === "calm" ? (
      <path d={`M ${x - r * 0.35} ${mouthY} q ${r * 0.35} ${r * 0.18} ${r * 0.7} 0`} stroke={OL} strokeWidth={r * 0.16} fill="none" strokeLinecap="round" />
    ) : (
      <path d={`M ${x - r * 0.6} ${mouthY - r * 0.1} q ${r * 0.6} ${r * (mood === "proud" ? 0.55 : 0.75)} ${r * 1.2} 0 Z`} fill="#5A1E3A" stroke={OL} strokeWidth={r * 0.12} strokeLinejoin="round" />
    );
  return (
    <g>
      {cheeks && (
        <g opacity={0.55}>
          <ellipse cx={x - ex - r * 0.35} cy={y + r * 1.05} rx={r * 0.42} ry={r * 0.26} fill={PINK} />
          <ellipse cx={x + ex + r * 0.35} cy={y + r * 1.05} rx={r * 0.42} ry={r * 0.26} fill={PINK} />
        </g>
      )}
      {[-1, 1].map((sd) => {
        const cx = x + sd * ex;
        return (
          <g key={sd}>
            <ellipse cx={cx} cy={y} rx={r * 0.82 * wide} ry={r * blink * tired * wide} fill="#FFFFFF" stroke={OL} strokeWidth={r * 0.14} />
            {blink > 0.5 && (
              <g>
                <circle cx={cx + lx} cy={y + ly + (tired < 1 ? r * 0.2 : 0)} r={r * 0.5 * Math.min(1, tired + 0.2)} fill={OL} />
                <circle cx={cx + lx + r * 0.18} cy={y + ly - r * 0.2} r={r * 0.17} fill="#FFFFFF" />
              </g>
            )}
            {(mood === "worried" || mood === "tired") && (
              <path d={`M ${cx - r * 0.6} ${y - r * (mood === "tired" ? 0.55 : 1.25) - sd * r * 0.2} L ${cx + r * 0.6} ${y - r * (mood === "tired" ? 0.55 : 1.25) + sd * r * 0.2}`} stroke={OL} strokeWidth={r * 0.18} strokeLinecap="round" />
            )}
            {mood === "tired" && <ellipse cx={cx} cy={y - r * 0.3} rx={r * 0.84} ry={r * 0.42} fill={mixHex(SKIN, "#B48A7A", 0.2)} opacity={0} />}
          </g>
        );
      })}
      {mouth}
    </g>
  );
};

/** a limb: outline, fill, a shade stripe, and the creases of fabric at the joint */
const Limb: React.FC<{ d: string; w: number; o: number; creases?: [number, number][] }> = ({ d, w, o, creases = [] }) => (
  <g opacity={o}>
    <path d={d} stroke={OL} strokeWidth={w + LW * 2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <path d={d} stroke={LILAC} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <path d={d} stroke={LILAC_D} strokeWidth={w * 0.32} strokeLinecap="round" strokeLinejoin="round" fill="none" transform={`translate(${w * 0.22} ${w * 0.12})`} opacity={0.75} />
    <path d={d} stroke="#FFFFFF" strokeWidth={w * 0.14} strokeLinecap="round" strokeLinejoin="round" fill="none" transform={`translate(${-w * 0.24} ${-w * 0.1})`} opacity={0.85} />
    {creases.map(([cx, cy], i) => (
      <path key={i} d={`M ${cx - w * 0.32} ${cy - 4} q ${w * 0.32} ${w * 0.16} ${w * 0.64} 0`} stroke={LILAC_D} strokeWidth={4} fill="none" strokeLinecap="round" />
    ))}
  </g>
);

const Glove: React.FC<{ x: number; y: number; r: number; rot: number; o: number }> = ({ x, y, r, rot, o }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
    <ellipse cx={r * 0.75} cy={-r * 0.35} rx={r * 0.38} ry={r * 0.3} fill={ORANGE} stroke={OL} strokeWidth={LW} />
    <circle r={r} fill={ORANGE} stroke={OL} strokeWidth={LW} />
    <path d={`M ${-r * 0.55} ${r * 0.35} a ${r * 0.7} ${r * 0.7} 0 0 0 ${r * 1.1} ${r * 0.25}`} stroke={ORANGE_D} strokeWidth={r * 0.22} fill="none" strokeLinecap="round" />
    <circle cx={-r * 0.35} cy={-r * 0.4} r={r * 0.18} fill="#FFFFFF" opacity={0.7} />
  </g>
);

const Boot: React.FC<{ x: number; y: number; rot: number; o: number }> = ({ x, y, rot, o }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
    <rect x={-60} y={-38} width={120} height={30} rx={14} fill={ORANGE} stroke={OL} strokeWidth={LW} />
    <path d="M -64 -10 L 66 -10 C 80 -10 86 20 70 34 L -60 34 C -76 34 -78 -10 -64 -10 Z" fill="#7C73A6" stroke={OL} strokeWidth={LW} />
    <rect x={-64} y={22} width={140} height={16} rx={8} fill={OL} />
    <path d="M -40 2 L 40 2" stroke="#9E96C6" strokeWidth={6} strokeLinecap="round" />
  </g>
);

/** where a point of the astronaut's own drawing lands on screen */
export const astroPt = (x: number, y: number, s: number, rot: number, lx: number, ly: number): [number, number] => {
  const r = (rot * Math.PI) / 180;
  return [x + s * (lx * Math.cos(r) - ly * Math.sin(r)), y + s * (lx * Math.sin(r) + ly * Math.cos(r))];
};
export const HAND_R: [number, number] = [262, -300];
export const HAND_L: [number, number] = [-262, 120];

/** you: a young astronaut, drawn in a 600 x 820 box around its middle.
 *  `xray` 0..1 turns the suit to glass and shows a skeleton (with the same eyes); `loss` 0..1 yellows and empties
 *  the bones; `mood` is the face; `wave` lifts the right arm; `float` lets the legs drift. */
export const Astro: React.FC<{
  f: number;
  x: number;
  y: number;
  s?: number;
  rot?: number;
  xray?: number;
  loss?: number;
  look?: [number, number];
  mood?: Mood;
  wave?: number;
  id?: string;
}> = ({ f, x, y, s = 1, rot = 0, xray = 0, loss = 0, look = [0.2, 0.1], mood = "happy", wave = 0, id = "a" }) => {
  const o = 1 - 0.8 * xray;
  const armR = Math.sin(f / 26) * 8 + wave * 30;
  const armL = Math.sin(f / 31 + 1) * 6;
  const legL = Math.sin(f / 34) * 8;
  const legR = Math.sin(f / 29 + 2) * 8;
  const boneCol = mixHex("#FFF6E3", "#D7AE5E", loss);
  const tube = Math.sin(f / 20);
  return (
    <div style={{ position: "absolute", left: x - 300, top: y - 410, width: 600, height: 820, transform: `rotate(${rot}deg) scale(${s})` }}>
      <svg width={600} height={820} viewBox="-300 -410 600 820" style={{ overflow: "visible" }}>
        <defs>
          <radialGradient id={`${id}-glass`} cx="0.3" cy="0.25" r="0.9">
            <stop offset="0" stopColor="#BFE9FF" stopOpacity={0.35} />
            <stop offset="0.6" stopColor="#7C6CF2" stopOpacity={0.22} />
            <stop offset="1" stopColor="#3B2A9A" stopOpacity={0.55} />
          </radialGradient>
          <clipPath id={`${id}-visor`}>
            <ellipse cx={0} cy={-292} rx={112} ry={100} />
          </clipPath>
          <clipPath id={`${id}-torso`}>
            <path d="M -165 -150 C -170 -235 170 -235 165 -150 L 150 120 C 140 178 -140 178 -150 120 Z" />
          </clipPath>
        </defs>

        {/* backpack, with its two tanks and the hose */}
        <g opacity={o}>
          <rect x={-162} y={-222} width={324} height={350} rx={56} fill={LILAC_D} stroke={OL} strokeWidth={LW} />
          <rect x={-140} y={-252} width={70} height={60} rx={24} fill={ORANGE} stroke={OL} strokeWidth={LW} />
          <rect x={70} y={-252} width={70} height={60} rx={24} fill={ORANGE} stroke={OL} strokeWidth={LW} />
          <path d={`M -160 40 C -230 ${60 + tube * 6} -230 ${-90 + tube * 6} -170 -120`} stroke={OL} strokeWidth={22} fill="none" strokeLinecap="round" />
          <path d={`M -160 40 C -230 ${60 + tube * 6} -230 ${-90 + tube * 6} -170 -120`} stroke="#9E96C6" strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray="6 8" />
        </g>

        {/* legs and boots */}
        <Limb d={`M -72 130 C -86 220 ${-112 + legL} 280 ${-140 + legL} 342`} w={108} o={o} creases={[[-96, 228], [-104, 252]]} />
        <Limb d={`M 72 130 C 98 214 ${142 + legR} 268 ${180 + legR} 318`} w={108} o={o} creases={[[112, 222], [124, 244]]} />
        <path d={`M -128 186 L -38 204`} stroke={ORANGE} strokeWidth={20} strokeLinecap="round" opacity={o} />
        <path d={`M 48 196 L 140 170`} stroke={ORANGE} strokeWidth={20} strokeLinecap="round" opacity={o} />
        <Boot x={-150 + legL} y={378} rot={-18} o={o} />
        <Boot x={196 + legR} y={350} rot={32} o={o} />

        {/* arms and gloves */}
        <Limb d={`M -150 -96 C -228 -46 -258 ${30 - armL} -252 ${96 - armL}`} w={92} o={o} creases={[[-232, 8]]} />
        <Limb d={`M 150 -96 C 232 -130 ${268 + armR * 0.2} ${-196 - armR} ${262 + armR * 0.4} ${-262 - armR}`} w={92} o={o} creases={[[246, -178]]} />
        <Glove x={-262} y={120 - armL} r={50} rot={20} o={o} />
        <Glove x={262 + armR * 0.4} y={-300 - armR} r={50} rot={-130} o={o} />

        {/* torso: shaded, a belt, the chest panel with its live lights, the mission patch and the flag */}
        <g opacity={o}>
          <path d="M -165 -150 C -170 -235 170 -235 165 -150 L 150 120 C 140 178 -140 178 -150 120 Z" fill={LILAC} stroke={OL} strokeWidth={LW} />
          <g clipPath={`url(#${id}-torso)`}>
            <path d="M 70 -260 C 150 -150 160 40 120 200 L 260 200 L 260 -260 Z" fill={LILAC_D} opacity={0.7} />
            <path d="M -130 -170 C -150 -100 -150 0 -130 80" stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" opacity={0.8} fill="none" />
            <rect x={-170} y={64} width={340} height={40} fill="#C9C1E6" />
          </g>
          <rect x={-34} y={58} width={68} height={52} rx={12} fill="#FFD23F" stroke={OL} strokeWidth={LW} />
          <rect x={-100} y={-118} width={200} height={128} rx={20} fill="#3A3360" stroke={OL} strokeWidth={LW} />
          {[["#FF4F6D", -64], ["#FFD23F", -14], ["#5CF2FF", 36]].map(([c, dx], i) => (
            <g key={i}>
              <circle cx={dx as number} cy={-78} r={16} fill={c as string} opacity={0.65 + 0.35 * Math.sin(f / 8 + i * 2)} />
              <circle cx={(dx as number) - 5} cy={-83} r={5} fill="#FFFFFF" opacity={0.7} />
            </g>
          ))}
          <rect x={-72} y={-42} width={144} height={24} rx={12} fill="#5A5288" />
          <rect x={-72} y={-42} width={56 + 48 * Math.sin(f / 30) ** 2} height={24} rx={12} fill="#7CFFB2" />
          <circle cx={-118} cy={-150} r={26} fill="#2E5BD8" stroke={OL} strokeWidth={5} />
          <path d="M -134 -146 q 16 -16 32 0" stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" />
          <circle cx={-118} cy={-150} r={8} fill="#FF4F6D" />
          <rect x={98} y={-140} width={46} height={32} rx={5} fill="#FFFFFF" stroke={OL} strokeWidth={4} />
          <rect x={98} y={-140} width={18} height={15} fill="#2E5BD8" />
          {[0, 1, 2].map((i) => <rect key={i} x={116} y={-138 + i * 10} width={28} height={4} fill="#E0303C" />)}
        </g>

        {/* the skeleton, under the glass: same proportions, same eyes */}
        {xray > 0.01 && (
          <g opacity={xray}>
            {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-17} y={-182 + i * 36} width={34} height={26} rx={10} fill={boneCol} stroke={OL} strokeWidth={4} />)}
            {Array.from({ length: 4 }, (_, i) => (
              <path key={i} d={`M 0 ${-150 + i * 38} C -100 ${-168 + i * 38} -130 ${-112 + i * 38} -112 ${-88 + i * 38} M 0 ${-150 + i * 38} C 100 ${-168 + i * 38} 130 ${-112 + i * 38} 112 ${-88 + i * 38}`} stroke={OL} strokeWidth={22} fill="none" strokeLinecap="round" />
            ))}
            {Array.from({ length: 4 }, (_, i) => (
              <path key={i} d={`M 0 ${-150 + i * 38} C -100 ${-168 + i * 38} -130 ${-112 + i * 38} -112 ${-88 + i * 38} M 0 ${-150 + i * 38} C 100 ${-168 + i * 38} 130 ${-112 + i * 38} 112 ${-88 + i * 38}`} stroke={boneCol} strokeWidth={12} fill="none" strokeLinecap="round" />
            ))}
            <path d="M -96 118 C -66 72 66 72 96 118 C 76 172 -76 172 -96 118 Z" fill={boneCol} stroke={OL} strokeWidth={5} />
            <CuteBone a={[-70, 150]} b={[-96, 236]} w={34} f={f} loss={loss} col={boneCol} id={`${id}fl`} />
            <CuteBone a={[-96, 236]} b={[-140 + legL, 342]} w={30} f={f} loss={loss} col={boneCol} id={`${id}tl`} />
            <CuteBone a={[70, 150]} b={[116, 226]} w={34} f={f} loss={loss} col={boneCol} id={`${id}fr`} />
            <CuteBone a={[116, 226]} b={[180 + legR, 318]} w={30} f={f} loss={loss} col={boneCol} id={`${id}tr`} />
            <CuteBone a={[-150, -96]} b={[-246, 20 - armL]} w={26} f={f} loss={loss} col={boneCol} id={`${id}hl`} />
            <CuteBone a={[150, -96]} b={[250 + armR * 0.3, -210 - armR]} w={26} f={f} loss={loss} col={boneCol} id={`${id}hr`} />
          </g>
        )}

        {/* helmet: shell, neck ring, the glass with your face inside, reflections, antenna */}
        <rect x={-92} y={-176} width={184} height={40} rx={18} fill={ORANGE} stroke={OL} strokeWidth={LW} opacity={lerp(1, 0.4, xray)} />
        <line x1={118} y1={-410} x2={104} y2={-360} stroke={OL} strokeWidth={8} strokeLinecap="round" opacity={lerp(1, 0.4, xray)} />
        <circle cx={120} cy={-416} r={13} fill="#FF4F6D" stroke={OL} strokeWidth={5} opacity={(0.6 + 0.4 * Math.sin(f / 7)) * lerp(1, 0.4, xray)} />
        <circle cx={0} cy={-296} r={156} fill={LILAC} stroke={OL} strokeWidth={LW} opacity={lerp(1, 0.3, xray)} />
        <path d="M 96 -400 C 170 -340 170 -230 100 -172 C 130 -250 130 -330 96 -400 Z" fill={LILAC_D} opacity={0.8 * lerp(1, 0.3, xray)} />
        <g clipPath={`url(#${id}-visor)`}>
          <rect x={-130} y={-400} width={260} height={220} fill="#2B1F6E" />
          {xray < 0.98 ? (
            <g opacity={1 - xray}>
              {/* your face */}
              <ellipse cx={0} cy={-268} rx={92} ry={98} fill={SKIN} stroke={OL} strokeWidth={6} />
              <path d="M -96 -300 C -100 -400 100 -410 98 -296 C 70 -330 30 -340 0 -322 C -30 -350 -70 -340 -96 -300 Z" fill={HAIR} stroke={OL} strokeWidth={6} />
              <Face x={0} y={-262} r={22} f={f} mood={mood} look={look} gap={1.55} seed={1} />
            </g>
          ) : null}
          {xray > 0 && (
            <g opacity={xray}>
              <path d="M -84 -300 C -84 -400 84 -400 84 -300 C 84 -250 60 -230 50 -205 L -50 -205 C -60 -230 -84 -250 -84 -300 Z" fill={boneCol} stroke={OL} strokeWidth={6} />
              <Face x={0} y={-292} r={22} f={f} mood={loss > 0.5 ? "tired" : "wow"} look={look} gap={1.5} cheeks={false} seed={1} />
            </g>
          )}
          <rect x={-130} y={-400} width={260} height={220} fill={`url(#${id}-glass)`} />
          <path d="M -86 -344 C -60 -380 -16 -390 22 -386" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" fill="none" opacity={0.7} />
          <circle cx={-92} cy={-312} r={8} fill="#FFFFFF" opacity={0.6} />
        </g>
        <ellipse cx={0} cy={-292} rx={112} ry={100} fill="none" stroke={OL} strokeWidth={LW} />
      </svg>
    </div>
  );
};

/** a bone with knobs at both ends; as `loss` grows, holes open in it */
export const CuteBone: React.FC<{ id: string; a: [number, number]; b: [number, number]; w: number; f: number; loss: number; col: string; o?: number }> = ({ id, a, b, w, f, loss, col, o = 1 }) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  const k = w * 0.42;
  const d = `M ${k} ${-w * 0.3} L ${len - k} ${-w * 0.3} A ${k} ${k} 0 1 1 ${len - k * 0.2} ${0} A ${k} ${k} 0 1 1 ${len - k} ${w * 0.3} L ${k} ${w * 0.3} A ${k} ${k} 0 1 1 ${k * 0.2} 0 A ${k} ${k} 0 1 1 ${k} ${-w * 0.3} Z`;
  return (
    <g transform={`translate(${a[0]} ${a[1]}) rotate(${ang})`} opacity={o}>
      <path d={d} fill={col} stroke={OL} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M ${k} ${-w * 0.12} L ${len - k} ${-w * 0.12}`} stroke="#FFFFFF" strokeWidth={w * 0.12} strokeLinecap="round" opacity={0.7} />
      {Array.from({ length: 6 }, (_, i) => (
        <circle key={`${id}${i}`} cx={(0.15 + 0.7 * rnd(i, w)) * len} cy={(rnd(i, w + 1) - 0.5) * w * 0.35} r={Math.max(0, (w * 0.13 + Math.sin(f / 30 + i)) * clamp01(loss * 1.2))} fill={OL} opacity={0.75} />
      ))}
    </g>
  );
};

/** a desk calendar with a face, its page showing `n` */
export const Calendar: React.FC<{ x: number; y: number; n: number; flip: number; f: number; rot?: number; s?: number; mood?: Mood }> = ({ x, y, n, flip, f, rot = 0, s = 1, mood = "wow" }) => (
  <div style={{ position: "absolute", left: x - 110, top: y - 130, width: 220, height: 260, transform: `rotate(${rot}deg) scale(${s})` }}>
    <svg width={220} height={260} viewBox="-110 -130 220 260" style={{ overflow: "visible" }}>
      <rect x={-96} y={-96} width={192} height={214} rx={30} fill="#E6E1F5" stroke={OL} strokeWidth={LW} transform="translate(8 8)" />
      <rect x={-96} y={-96} width={192} height={214} rx={30} fill="#FFFFFF" stroke={OL} strokeWidth={LW} />
      <path d="M -96 -66 Q -96 -96 -66 -96 L 66 -96 Q 96 -96 96 -66 L 96 -36 L -96 -36 Z" fill="#FF4F6D" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
      <rect x={-56} y={-118} width={16} height={40} rx={8} fill={LILAC_D} stroke={OL} strokeWidth={5} />
      <rect x={40} y={-118} width={16} height={40} rx={8} fill={LILAC_D} stroke={OL} strokeWidth={5} />
      <text x={0} y={-54} textAnchor="middle" fontFamily="Figtree, sans-serif" fontWeight={800} fontSize={28} fill="#FFFFFF" letterSpacing={3}>MESES</text>
      <g transform={`translate(0 18) scale(1 ${1 - 0.85 * Math.sin(flip * Math.PI)})`}>
        <text x={0} y={32} textAnchor="middle" fontFamily="Figtree, sans-serif" fontWeight={800} fontSize={96} fill={OL}>{n}</text>
      </g>
      <Face x={0} y={86} r={9} f={f} mood={mood} gap={2.4} seed={4} />
    </svg>
  </div>
);

/** a stopwatch with a face, its hand at angle `a` (degrees), a cyan wedge showing the time it ran back */
export const Stopwatch: React.FC<{ x: number; y: number; r: number; a: number; f: number; glow?: number; mood?: Mood; rot?: number }> = ({ x, y, r, a, f, glow = 0, mood = "proud", rot = 0 }) => {
  const sweep = ((-a % 360) + 360) % 360;
  const ex = Math.sin((a * Math.PI) / 180) * r * 0.62;
  const ey = -Math.cos((a * Math.PI) / 180) * r * 0.62;
  return (
    <div style={{ position: "absolute", left: x - r * 1.2, top: y - r * 1.45, width: r * 2.4, height: r * 2.7, transform: `rotate(${rot}deg)` }}>
      <svg width={r * 2.4} height={r * 2.7} viewBox={`${-r * 1.2} ${-r * 1.45} ${r * 2.4} ${r * 2.7}`} style={{ overflow: "visible" }}>
        <circle r={r * 1.15} fill={P.cyan} opacity={0.3 * glow} />
        <rect x={-r * 0.18} y={-r * 1.34} width={r * 0.36} height={r * 0.34} rx={8} fill={ORANGE} stroke={OL} strokeWidth={LW} />
        <rect x={r * 0.58} y={-r * 1.04} width={r * 0.24} height={r * 0.22} rx={6} fill={ORANGE} stroke={OL} strokeWidth={LW} transform={`rotate(40 ${r * 0.7} ${-r * 0.93})`} />
        <circle r={r} fill="#FFD23F" stroke={OL} strokeWidth={LW} />
        <path d={`M ${r * 0.2} ${-r * 0.96} A ${r} ${r} 0 0 1 ${r * 0.96} ${r * 0.2}`} stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.7} />
        <circle r={r * 0.8} fill="#FFFDF3" stroke={OL} strokeWidth={5} />
        {Array.from({ length: 12 }, (_, i) => {
          const tt = (i * 30 * Math.PI) / 180;
          return <line key={i} x1={Math.sin(tt) * r * 0.64} y1={-Math.cos(tt) * r * 0.64} x2={Math.sin(tt) * r * 0.74} y2={-Math.cos(tt) * r * 0.74} stroke={OL} strokeWidth={i % 3 === 0 ? 6 : 3} strokeLinecap="round" />;
        })}
        {sweep > 1 && <path d={`M 0 0 L 0 ${-r * 0.62} A ${r * 0.62} ${r * 0.62} 0 ${sweep > 180 ? 1 : 0} 0 ${ex} ${ey} Z`} fill={P.cyan} opacity={0.5} />}
        <Face x={0} y={r * 0.12} r={r * 0.14} f={f} mood={mood} gap={1.6} seed={7} />
        <line x1={0} y1={0} x2={ex * 1.05} y2={ey * 1.05} stroke={OL} strokeWidth={8} strokeLinecap="round" />
        <circle r={10} fill={OL} />
      </svg>
    </div>
  );
};

/** a GPS satellite with a face: gold foil body, two blue wings, the antenna array under it */
export const Satellite: React.FC<{ x: number; y: number; s?: number; f: number; rot?: number; mood?: Mood; look?: [number, number] }> = ({ x, y, s = 1, f, rot = 0, mood = "happy", look = [0, 0.5] }) => (
  <div style={{ position: "absolute", left: x - 320, top: y - 150, width: 640, height: 300, transform: `rotate(${rot}deg) scale(${s})` }}>
    <svg width={640} height={300} viewBox="-320 -150 640 300" style={{ overflow: "visible" }}>
      {[-1, 1].map((sd) => {
        const x0 = sd < 0 ? -306 : 96;
        return (
          <g key={sd}>
            <rect x={sd < 0 ? -100 : 70} y={-8} width={30} height={16} fill={LILAC_D} stroke={OL} strokeWidth={5} />
            <rect x={x0} y={-48} width={210} height={96} rx={10} fill="#3D6BE0" stroke={OL} strokeWidth={LW} />
            {Array.from({ length: 6 }, (_, i) => <line key={i} x1={x0 + 30 * (i + 1)} y1={-48} x2={x0 + 30 * (i + 1)} y2={48} stroke="#22409C" strokeWidth={3} />)}
            <line x1={x0} y1={0} x2={x0 + 210} y2={0} stroke="#22409C" strokeWidth={3} />
            <path d={`M ${x0 + 12} -36 L ${x0 + 70} -36`} stroke="#9CC0FF" strokeWidth={6} strokeLinecap="round" />
          </g>
        );
      })}
      <rect x={-74} y={-80} width={148} height={160} rx={20} fill="#F2B640" stroke={OL} strokeWidth={LW} />
      <path d="M 30 -80 L 74 -80 L 74 80 L 10 80 Z" fill="#D18E22" opacity={0.6} />
      <path d="M -60 -60 L -20 -66" stroke="#FFF1B8" strokeWidth={7} strokeLinecap="round" />
      <rect x={-50} y={80} width={100} height={24} rx={8} fill={LILAC} stroke={OL} strokeWidth={5} />
      {Array.from({ length: 4 }, (_, i) => <rect key={i} x={-44 + i * 24} y={104} width={16} height={22} rx={5} fill={LILAC_D} stroke={OL} strokeWidth={4} />)}
      <Face x={0} y={-12} r={15} f={f} mood={mood} look={look} gap={1.7} seed={9} />
    </svg>
  </div>
);
