// More of the cast, drawn exactly like cast.tsx: the femur (the reel's second hero), the station, two alarm clocks,
// the bathroom scale, the phone and the black hole that closes the reel.
import React from "react";
import { clamp01, rnd } from "./kit";
import { Face, LILAC, LILAC_D, LW, Mood, OL, ORANGE, ORANGE_D } from "./cast";
import { P, mixHex } from "./toon";

/** the femur, standing up, about 560 tall at s = 1, with a face on its shaft.
 *  `loss` opens holes and yellows it; `fill` (0..1) is how much of it is solid, drawn from the bottom;
 *  `squash` presses it under a load; `arms` gives it two little arms (and `dumbbell` something to lift);
 *  `old` adds glasses and a walking stick. */
export const Femur: React.FC<{
  f: number;
  x: number;
  y: number;
  s?: number;
  rot?: number;
  mood?: Mood;
  look?: [number, number];
  loss?: number;
  fill?: number;
  squash?: number;
  arms?: number;
  dumbbell?: number;
  lift?: number;
  old?: boolean;
  band?: boolean;
  id: string;
  glow?: string;
}> = ({ f, x, y, s = 1, rot = 0, mood = "happy", look = [0, 0], loss = 0, fill = 1, squash = 0, arms = 0, dumbbell = 0, lift = 0, old = false, band = false, id, glow }) => {
  const col = mixHex("#FFF4DC", "#E2BC72", loss);
  const empty = "#6E5A9A";
  const sy = 1 - 0.14 * squash;
  const sx = 1 + 0.1 * squash;
  // the outline, from the ball of the hip round to the knee and back
  const d = `M -40 -250 C -40 -300 40 -300 40 -250 C 40 -228 30 -214 52 -206 C 92 -196 100 -150 66 -132 C 54 -126 48 -112 48 -96
    L 44 180 C 44 200 70 206 86 224 C 108 250 92 292 58 290 C 40 290 30 276 14 276 C -2 276 -12 290 -32 290 C -70 292 -94 256 -76 226
    C -64 206 -46 200 -46 180 L -50 -170 C -50 -190 -70 -200 -70 -220 C -70 -244 -40 -230 -40 -250 Z`;
  const armY = -40;
  const armUp = -60 * lift;
  return (
    <div style={{ position: "absolute", left: x - 200, top: y - 320, width: 400, height: 640, transform: `rotate(${rot}deg) scale(${s * sx}, ${s * sy})`, transformOrigin: "200px 610px" }}>
      <svg width={400} height={640} viewBox="-200 -320 400 640" style={{ overflow: "visible" }}>
        <defs>
          <clipPath id={`${id}-in`}>
            <path d={d} />
          </clipPath>
          {glow && (
            <filter id={`${id}-glow`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation={18} />
            </filter>
          )}
        </defs>
        {glow && <path d={d} fill={glow} opacity={0.55} filter={`url(#${id}-glow)`} />}
        {/* little arms, behind the shaft */}
        {arms > 0 && (
          <g opacity={arms}>
            <path d={`M -46 ${armY} C -110 ${armY + 10} -120 ${armY + 70 + armUp} -110 ${armY + 90 + armUp * 2}`} stroke={OL} strokeWidth={14} fill="none" strokeLinecap="round" />
            <path d={`M 46 ${armY} C 110 ${armY + 10} 120 ${armY + 70 + armUp} 110 ${armY + 90 + armUp * 2}`} stroke={OL} strokeWidth={14} fill="none" strokeLinecap="round" />
            <circle cx={-110} cy={armY + 92 + armUp * 2} r={16} fill={col} stroke={OL} strokeWidth={5} />
            <circle cx={110} cy={armY + 92 + armUp * 2} r={16} fill={col} stroke={OL} strokeWidth={5} />
            {dumbbell > 0 && (
              <g opacity={dumbbell} transform={`translate(0 ${armY + 92 + armUp * 2})`}>
                <rect x={-150} y={-6} width={300} height={12} rx={6} fill="#5A5288" stroke={OL} strokeWidth={4} />
                {[-1, 1].map((sd) => (
                  <g key={sd}>
                    <rect x={sd * 150 - 22} y={-44} width={44} height={88} rx={12} fill="#FF4F6D" stroke={OL} strokeWidth={LW} />
                    <rect x={sd * 150 - 10 + sd * 26} y={-32} width={20} height={64} rx={8} fill="#FF4F6D" stroke={OL} strokeWidth={5} />
                  </g>
                ))}
              </g>
            )}
          </g>
        )}
        {/* the bone: solid up to `fill`, the rest pale; then the holes, the shine and the outline */}
        <path d={d} fill={empty} />
        <g clipPath={`url(#${id}-in)`}>
          <rect x={-150} y={300 - 600 * clamp01(fill)} width={300} height={620} fill={col} />
          <path d="M -26 -240 C -30 -100 -34 60 -30 200" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" opacity={0.75} fill="none" />
          <path d="M 30 -120 L 26 190" stroke={mixHex(col, "#B08A4A", 0.35)} strokeWidth={16} strokeLinecap="round" opacity={0.5} />
          {Array.from({ length: 22 }, (_, i) => {
            const hx = (rnd(i, 2) - 0.5) * 70;
            const hy = -230 + rnd(i, 5) * 500;
            const r = (7 + rnd(i, 8) * 9) * clamp01(loss * 1.25) + Math.sin(f / 28 + i) * 0.6 * loss;
            return r > 0.5 ? <ellipse key={i} cx={hx} cy={hy} rx={r} ry={r * 1.25} fill={OL} opacity={0.72} /> : null;
          })}
        </g>
        <path d={d} fill="none" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
        {band && (
          <g>
            <path d="M -48 -150 L 50 -160 L 50 -132 L -48 -122 Z" fill="#FF4F6D" stroke={OL} strokeWidth={5} />
            <path d="M 50 -150 l 30 -10 l -4 26 Z" fill="#FF4F6D" stroke={OL} strokeWidth={5} />
          </g>
        )}
        <Face x={0} y={-60} r={17} f={f} mood={mood} look={look} gap={1.25} seed={id.length} />
        {old && (
          <g>
            {[-21, 21].map((dx) => <circle key={dx} cx={dx} cy={-60} r={22} fill="none" stroke={OL} strokeWidth={5} />)}
            <line x1={-1} y1={-62} x2={1} y2={-62} stroke={OL} strokeWidth={5} />
            <path d="M 110 300 L 120 30 Q 124 -10 160 0" stroke="#8B5A2B" strokeWidth={16} fill="none" strokeLinecap="round" />
            <path d="M 110 300 L 120 30 Q 124 -10 160 0" stroke={OL} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.5} />
          </g>
        )}
      </svg>
    </div>
  );
};

/** the space station, drawn: a long truss, four pairs of wings, the white modules in the middle with a face */
export const Station: React.FC<{ f: number; x: number; y: number; s?: number; rot?: number; mood?: Mood; look?: [number, number] }> = ({ f, x, y, s = 1, rot = 0, mood = "happy", look = [0, 0] }) => (
  <div style={{ position: "absolute", left: x - 340, top: y - 180, width: 680, height: 360, transform: `rotate(${rot}deg) scale(${s})` }}>
    <svg width={680} height={360} viewBox="-340 -180 680 360" style={{ overflow: "visible" }}>
      <rect x={-320} y={-14} width={640} height={28} rx={8} fill={LILAC_D} stroke={OL} strokeWidth={LW} />
      {[-270, -170, 170, 270].map((wx) =>
        [-1, 1].map((sd) => (
          <g key={`${wx}${sd}`}>
            <rect x={wx - 34} y={sd < 0 ? -168 : 22} width={68} height={146} rx={6} fill="#3D6BE0" stroke={OL} strokeWidth={6} />
            {Array.from({ length: 4 }, (_, i) => <line key={i} x1={wx - 34} y1={(sd < 0 ? -168 : 22) + 29 * (i + 1)} x2={wx + 34} y2={(sd < 0 ? -168 : 22) + 29 * (i + 1)} stroke="#22409C" strokeWidth={3} />)}
            <path d={`M ${wx - 24} ${sd < 0 ? -156 : 34} L ${wx - 24} ${sd < 0 ? -110 : 80}`} stroke="#9CC0FF" strokeWidth={6} strokeLinecap="round" />
          </g>
        )),
      )}
      <rect x={-120} y={-46} width={240} height={92} rx={40} fill={LILAC} stroke={OL} strokeWidth={LW} />
      <rect x={-40} y={-90} width={80} height={180} rx={34} fill="#FFFFFF" stroke={OL} strokeWidth={LW} />
      <rect x={-200} y={-30} width={90} height={60} rx={26} fill="#FFFFFF" stroke={OL} strokeWidth={LW} />
      <rect x={110} y={-30} width={90} height={60} rx={26} fill="#FFFFFF" stroke={OL} strokeWidth={LW} />
      <path d="M -100 -30 L 100 -30" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.8} />
      <circle cx={-150} cy={0} r={10} fill="#5CF2FF" stroke={OL} strokeWidth={4} opacity={0.7 + 0.3 * Math.sin(f / 9)} />
      <circle cx={150} cy={0} r={10} fill="#FFD23F" stroke={OL} strokeWidth={4} opacity={0.7 + 0.3 * Math.sin(f / 11)} />
      <Face x={0} y={-8} r={14} f={f} mood={mood} look={look} gap={1.35} seed={3} />
    </svg>
  </div>
);

/** an alarm clock with legs, bells and a face; `t` its own time in seconds */
export const AlarmClock: React.FC<{ f: number; x: number; y: number; r: number; t: number; color: string; mood?: Mood; rot?: number; ring?: number }> = ({ f, x, y, r, t, color, mood = "happy", rot = 0, ring = 0 }) => {
  const sec = ((t % 60) * 6 * Math.PI) / 180;
  const min = (((t / 60) % 60) * 6 * Math.PI) / 180;
  const shake = ring * Math.sin(f * 1.7) * 6;
  return (
    <div style={{ position: "absolute", left: x - r * 1.5, top: y - r * 1.6, width: r * 3, height: r * 3.2, transform: `rotate(${rot + shake}deg)` }}>
      <svg width={r * 3} height={r * 3.2} viewBox={`${-r * 1.5} ${-r * 1.6} ${r * 3} ${r * 3.2}`} style={{ overflow: "visible" }}>
        {[-1, 1].map((sd) => (
          <g key={sd}>
            <line x1={sd * r * 0.55} y1={r * 0.8} x2={sd * r * 0.8} y2={r * 1.25} stroke={OL} strokeWidth={LW * 1.6} strokeLinecap="round" />
            <path d={`M ${sd * r * 0.3} ${-r * 1.18} A ${r * 0.42} ${r * 0.42} 0 0 1 ${sd * r * 1.05} ${-r * 0.55} Z`} fill={color} stroke={OL} strokeWidth={LW} transform={`rotate(${sd * -8} ${sd * r * 0.7} ${-r * 0.85})`} />
          </g>
        ))}
        <circle r={r} fill={color} stroke={OL} strokeWidth={LW} />
        <path d={`M ${-r * 0.7} ${-r * 0.6} A ${r * 0.95} ${r * 0.95} 0 0 1 ${r * 0.2} ${-r * 0.95}`} stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.7} />
        <circle r={r * 0.8} fill="#FFFDF3" stroke={OL} strokeWidth={5} />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * 30 * Math.PI) / 180;
          return <circle key={i} cx={Math.sin(a) * r * 0.68} cy={-Math.cos(a) * r * 0.68} r={i % 3 === 0 ? 6 : 3} fill={OL} />;
        })}
        <Face x={0} y={r * 0.28} r={r * 0.12} f={f} mood={mood} gap={1.7} seed={Math.round(r)} />
        <line x1={0} y1={0} x2={Math.sin(min) * r * 0.42} y2={-Math.cos(min) * r * 0.42} stroke={OL} strokeWidth={9} strokeLinecap="round" />
        <line x1={0} y1={0} x2={Math.sin(sec) * r * 0.62} y2={-Math.cos(sec) * r * 0.62} stroke={ORANGE_D} strokeWidth={5} strokeLinecap="round" />
        <circle r={9} fill={OL} />
      </svg>
    </div>
  );
};

/** a bathroom scale with a face, its needle on `kg` */
export const Scale: React.FC<{ f: number; x: number; y: number; s?: number; kg: number; mood?: Mood }> = ({ f, x, y, s = 1, kg, mood = "happy" }) => {
  const a = (-60 + (kg / 100) * 120) * (Math.PI / 180);
  return (
    <div style={{ position: "absolute", left: x - 200, top: y - 120, width: 400, height: 240, transform: `scale(${s})` }}>
      <svg width={400} height={240} viewBox="-200 -120 400 240" style={{ overflow: "visible" }}>
        <rect x={-180} y={-86} width={360} height={190} rx={50} fill="#5CC8FF" stroke={OL} strokeWidth={LW} transform="translate(0 12)" />
        <rect x={-180} y={-96} width={360} height={190} rx={50} fill="#9BE3FF" stroke={OL} strokeWidth={LW} />
        <path d="M -150 -70 L -60 -76" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.8} />
        <rect x={-90} y={-70} width={180} height={86} rx={20} fill="#FFFDF3" stroke={OL} strokeWidth={5} />
        {Array.from({ length: 7 }, (_, i) => {
          const t = ((-60 + i * 20) * Math.PI) / 180;
          return <line key={i} x1={Math.sin(t) * 60} y1={10 - Math.cos(t) * 60} x2={Math.sin(t) * 70} y2={10 - Math.cos(t) * 70} stroke={OL} strokeWidth={4} strokeLinecap="round" />;
        })}
        <line x1={0} y1={10} x2={Math.sin(a) * 66} y2={10 - Math.cos(a) * 66} stroke="#FF4F6D" strokeWidth={6} strokeLinecap="round" />
        <Face x={0} y={44} r={10} f={f} mood={mood} gap={2.2} seed={6} />
      </svg>
    </div>
  );
};

/** a black hole with a face: a dark ball inside a swirling, glowing disk */
export const BlackHole: React.FC<{ f: number; x: number; y: number; r: number; o?: number }> = ({ f, x, y, r, o = 1 }) => (
  <div style={{ position: "absolute", left: x - r * 2.2, top: y - r * 1.6, width: r * 4.4, height: r * 3.2, opacity: o }}>
    <svg width={r * 4.4} height={r * 3.2} viewBox={`${-r * 2.2} ${-r * 1.6} ${r * 4.4} ${r * 3.2}`} style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id="bh-glow">
          <stop offset="0.3" stopColor="#FF8A3D" stopOpacity={0.9} />
          <stop offset="0.6" stopColor="#FF3FA4" stopOpacity={0.4} />
          <stop offset="1" stopColor="#7B2CBF" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse rx={r * 2.2} ry={r * 1.5} fill="url(#bh-glow)" />
      <ellipse rx={r * 1.9} ry={r * 0.55} fill="none" stroke="#FFB547" strokeWidth={r * 0.22} transform={`rotate(-12)`} strokeDasharray={`${r * 0.6} ${r * 0.18}`} strokeDashoffset={-f * 4} />
      <circle r={r} fill="#0A0418" stroke={OL} strokeWidth={LW} />
      <path d={`M ${-r * 1.9} 0 A ${r * 1.9} ${r * 0.55} 0 0 0 ${r * 1.9} 0`} fill="none" stroke="#FFD27A" strokeWidth={r * 0.2} transform="rotate(-12)" strokeDasharray={`${r * 0.5} ${r * 0.15}`} strokeDashoffset={f * 5} />
      <circle cx={-r * 0.36} cy={-r * 0.12} r={r * 0.2} fill="#FFFFFF" />
      <circle cx={r * 0.36} cy={-r * 0.12} r={r * 0.2} fill="#FFFFFF" />
      <circle cx={-r * 0.3 + Math.sin(f / 20) * 4} cy={-r * 0.1} r={r * 0.09} fill="#0A0418" />
      <circle cx={r * 0.42 + Math.sin(f / 20) * 4} cy={-r * 0.1} r={r * 0.09} fill="#0A0418" />
      <path d={`M ${-r * 0.3} ${r * 0.25} q ${r * 0.3} ${r * 0.22} ${r * 0.6} 0`} stroke="#FFFFFF" strokeWidth={r * 0.07} fill="none" strokeLinecap="round" />
    </svg>
  </div>
);

/** a friend back on Earth: hoodie, hair, a face. Drawn from the chest up */
export const Friend: React.FC<{ f: number; x: number; y: number; s?: number; hoodie: string; hair: string; skin: string; style?: "short" | "long" | "curly"; mood?: Mood; look?: [number, number]; seed: number }> = ({
  f,
  x,
  y,
  s = 1,
  hoodie,
  hair,
  skin,
  style = "short",
  mood = "happy",
  look = [0, 0],
  seed,
}) => {
  const bob = Math.sin(f / 22 + seed) * 4;
  return (
    <div style={{ position: "absolute", left: x - 160, top: y - 220 + bob, width: 320, height: 400, transform: `scale(${s})` }}>
      <svg width={320} height={400} viewBox="-160 -220 320 400" style={{ overflow: "visible" }}>
        {style === "long" && <path d="M -88 -60 C -110 40 -96 110 -70 120 L 70 120 C 96 110 110 40 88 -60 Z" fill={hair} stroke={OL} strokeWidth={LW} />}
        <path d="M -150 180 C -150 60 -100 30 0 30 C 100 30 150 60 150 180 Z" fill={hoodie} stroke={OL} strokeWidth={LW} />
        <path d="M -60 40 C -40 80 40 80 60 40" stroke={OL} strokeWidth={6} fill="none" opacity={0.5} />
        <path d="M -110 90 C -100 70 -90 66 -80 60" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.5} />
        <rect x={-26} y={0} width={52} height={44} rx={16} fill={skin} stroke={OL} strokeWidth={LW} />
        <ellipse cx={0} cy={-70} rx={88} ry={96} fill={skin} stroke={OL} strokeWidth={LW} />
        {style === "short" && <path d="M -90 -80 C -100 -190 100 -200 92 -84 C 70 -130 30 -140 0 -122 C -30 -146 -70 -130 -90 -80 Z" fill={hair} stroke={OL} strokeWidth={LW} />}
        {style === "long" && <path d="M -92 -60 C -110 -200 110 -200 92 -60 C 80 -120 40 -150 0 -130 C -40 -150 -80 -120 -92 -60 Z" fill={hair} stroke={OL} strokeWidth={LW} />}
        {style === "curly" &&
          Array.from({ length: 9 }, (_, i) => {
            const a = Math.PI * (1.05 + (i / 8) * 0.9);
            return <circle key={i} cx={Math.cos(a) * 82} cy={-80 + Math.sin(a) * 82} r={30} fill={hair} stroke={OL} strokeWidth={LW} />;
          })}
        <Face x={0} y={-62} r={15} f={f} mood={mood} look={look} gap={1.6} seed={seed} />
      </svg>
    </div>
  );
};

/** Newton's apple, with a face, for the word gravity */
export const Apple: React.FC<{ f: number; x: number; y: number; s?: number; rot?: number; mood?: Mood }> = ({ f, x, y, s = 1, rot = 0, mood = "wow" }) => (
  <div style={{ position: "absolute", left: x - 90, top: y - 100, width: 180, height: 200, transform: `rotate(${rot}deg) scale(${s})` }}>
    <svg width={180} height={200} viewBox="-90 -100 180 200" style={{ overflow: "visible" }}>
      <path d="M 0 -60 C 2 -80 10 -92 22 -98" stroke={OL} strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d="M 6 -74 C 30 -100 66 -90 70 -70 C 46 -56 20 -58 6 -74 Z" fill="#6BD46B" stroke={OL} strokeWidth={6} />
      <path d="M 0 -52 C -40 -80 -86 -50 -80 4 C -74 60 -36 90 0 76 C 36 90 74 60 80 4 C 86 -50 40 -80 0 -52 Z" fill="#FF4F6D" stroke={OL} strokeWidth={LW} />
      <path d="M -54 -30 C -64 -10 -64 10 -56 26" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.7} />
      <Face x={0} y={6} r={12} f={f} mood={mood} gap={1.6} seed={11} />
    </svg>
  </div>
);

export { LILAC, ORANGE, P };
