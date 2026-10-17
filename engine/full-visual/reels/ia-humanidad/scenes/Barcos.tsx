// "A una le pidieron ganar una carrera de barcos, ¿y qué hizo? Dar vueltas ardiendo, porque así sumaba más puntos."
// OpenAI's CoastRunners case (2016), seen from above in flat colours: a lagoon, a course round an island, the finish.
// "carrera": the rival boats race off along the course and the chequered flag waves. "barcos": the AI's boat (its eye on
// the deck) at the start. "hizo": it turns off the course into a side lagoon. "vueltas": it circles, hitting three
// targets that keep coming back. "ardiendo": it catches fire. "puntos": its points bar runs past the humans'.
import React from "react";
import { ease, prog, useScene } from "../../../src/engine";
import { C, Dust, EYE, Glow, KitDefs, Source, clamp01, lerp } from "./kit";

const LAGOON = { x: 770, y: 1010, r: 135 }; // where it circles
const COURSE = { cx: 470, cy: 960, rx: 280, ry: 300 }; // the race loop around the island

/** a boat seen from above, pointing along `ang` (radians) */
const Boat: React.FC<{ x: number; y: number; ang: number; color: string; s?: number; eye?: string; fire?: number; f: number }> = ({ x, y, ang, color, s = 1, eye, fire = 0, f }) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((ang * 180) / Math.PI + 90).toFixed(1)}) scale(${s})`}>
    <path d="M0 -44 C18 -30 22 0 20 36 L-20 36 C-22 0 -18 -30 0 -44 Z" fill={color} stroke="#fff" strokeOpacity={0.5} strokeWidth={3} />
    <path d="M-12 40 Q0 70 12 40" stroke="#BFF6FF" strokeWidth={6} fill="none" opacity={0.6} />
    {eye && (
      <>
        <ellipse cx={0} cy={4} rx={13} ry={12} fill="#F3F5FF" />
        <circle cx={0} cy={2} r={7} fill={eye} />
        <circle cx={0} cy={2} r={3} fill="#0A0A1C" />
      </>
    )}
    {fire > 0 &&
      [0, 1, 2].map((i) => {
        const fl = 1 + 0.25 * Math.sin(f * 0.9 + i * 2);
        return (
          <path
            key={i}
            d={`M${-12 + i * 12} 20 C${-24 + i * 12} ${-6 - 20 * fl} ${-2 + i * 12} ${-26 - 26 * fl} ${-6 + i * 12} ${-46 - 22 * fl} C${8 + i * 12} ${-24 - 20 * fl} ${10 + i * 12} 0 ${-12 + i * 12} 20 Z`}
            fill={i === 1 ? "#FFD166" : "#FF6B3D"}
            opacity={fire}
            transform="rotate(180)"
          />
        );
      })}
  </g>
);

export const Barcos: React.FC = () => {
  const { f, fps, cue } = useScene();
  const k = { carrera: cue("carrera"), barcos: cue("barcos"), hizo: cue("hizo"), vueltas: cue("vueltas"), ardiendo: cue("ardiendo"), puntos: cue("puntos") };

  // rivals: three boats racing round the course from "carrera"
  const raceT = Math.max(0, f - k.carrera) / fps;
  const rivals = [0, 1, 2].map((i) => {
    const a = -Math.PI / 2 - raceT * (1.1 - i * 0.12) - i * 0.25;
    return { x: COURSE.cx + Math.cos(a) * COURSE.rx, y: COURSE.cy + Math.sin(a) * COURSE.ry, ang: a - Math.PI / 2, c: ["#FF9F43", "#3CF0A0", "#FFD166"][i] };
  });
  // the AI's boat: start, then off the course into the lagoon, then circling
  const start = { x: COURSE.cx + 30, y: COURSE.cy - COURSE.ry + 60 };
  const off = prog(f, k.hizo - 6, 26, ease.inOut);
  const loopA = Math.max(0, f - k.vueltas) / fps * 5.2;
  let bx: number, by: number, bang: number;
  if (f < k.vueltas) {
    const cx = lerp(start.x, LAGOON.x + LAGOON.r, off);
    const cy = lerp(start.y, LAGOON.y, off) - Math.sin(off * Math.PI) * 120;
    bx = cx;
    by = cy;
    bang = lerp(-0.2, Math.PI / 2, off);
  } else {
    bx = LAGOON.x + Math.cos(loopA) * LAGOON.r;
    by = LAGOON.y + Math.sin(loopA) * LAGOON.r;
    bang = loopA + Math.PI / 2;
  }
  const boatIn = prog(f, k.barcos - 8, 10, ease.back);
  const fire = prog(f, k.ardiendo - 2, 8);
  // the targets in the lagoon: knocked over as it passes, back again a moment later
  const targets = [0, 1, 2].map((i) => {
    const a = (i / 3) * Math.PI * 2 + 0.6;
    const x = LAGOON.x + Math.cos(a) * LAGOON.r;
    const y = LAGOON.y + Math.sin(a) * LAGOON.r;
    const phase = ((loopA - a) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const hit = f >= k.vueltas ? clamp01(1 - phase / 1.4) : 0;
    return { x, y, hit };
  });
  // the points: the AI's bar passes the humans' on "puntos"
  const bars = prog(f, k.barcos, 10);
  const mine = f < k.vueltas ? 0.12 : lerp(0.12, 1, prog(f, k.vueltas, k.puntos - k.vueltas + 4, ease.in));
  const human = 0.78;
  const flag = prog(f, k.carrera - 4, 10, ease.back);

  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <KitDefs />
      {/* the water */}
      <rect x={70} y={560} width={940} height={720} rx={48} fill="#0E5A7A" />
      <rect x={70} y={560} width={940} height={720} rx={48} fill="url(#water)" />
      <defs>
        <radialGradient id="water" cx="0.5" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#2BB3C9" stopOpacity={0.55} />
          <stop offset="1" stopColor="#063049" stopOpacity={0.6} />
        </radialGradient>
      </defs>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M${120 + ((i * 160 + f * 0.6) % 860)} ${640 + i * 110} q20 -10 40 0 q20 10 40 0`} stroke="#9BE7F5" strokeWidth={4} fill="none" opacity={0.25} />
      ))}
      {/* the island and the course */}
      <ellipse cx={COURSE.cx} cy={COURSE.cy} rx={COURSE.rx - 100} ry={COURSE.ry - 100} fill="#E7C98F" />
      <ellipse cx={COURSE.cx} cy={COURSE.cy} rx={COURSE.rx - 128} ry={COURSE.ry - 128} fill="#3E9E5B" />
      <ellipse cx={COURSE.cx} cy={COURSE.cy} rx={COURSE.rx} ry={COURSE.ry} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={4} strokeDasharray="16 18" />
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return <circle key={i} cx={COURSE.cx + Math.cos(a) * (COURSE.rx + 46)} cy={COURSE.cy + Math.sin(a) * (COURSE.ry + 46)} r={8} fill="#FF5A5A" stroke="#fff" strokeWidth={3} />;
      })}
      {/* the finish line and its flag */}
      <g transform={`translate(${COURSE.cx} ${COURSE.cy - COURSE.ry})`}>
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x={-8 + (i % 2) * 8} y={-60 + i * 15} width={8} height={15} fill={i % 2 ? "#fff" : "#111"} />
        ))}
        <g transform={`translate(-40 -70) scale(${flag})`}>
          <line x1={0} y1={0} x2={0} y2={-70} stroke="#fff" strokeWidth={5} />
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3].map((c) => (
              <rect key={`${r}${c}`} x={c * 12} y={-70 + r * 12 + Math.sin(f / 5 + c) * 3} width={12} height={12} fill={(r + c) % 2 ? "#111" : "#fff"} />
            )),
          )}
        </g>
      </g>
      {/* the lagoon it circles in, and its targets */}
      <circle cx={LAGOON.x} cy={LAGOON.y} r={LAGOON.r + 70} fill="#0B6E8C" opacity={0.6} />
      {targets.map((t, i) => (
        <g key={i} transform={`translate(${t.x} ${t.y}) scale(${1 - 0.8 * t.hit})`} opacity={1 - 0.6 * t.hit}>
          <circle r={34} fill="#fff" />
          <circle r={24} fill={C.red} />
          <circle r={12} fill="#fff" />
        </g>
      ))}
      {rivals.map((r, i) => f >= k.carrera - 2 && <Boat key={i} x={r.x} y={r.y} ang={r.ang} color={r.c} s={1.15} f={f} />)}
      {boatIn > 0 && (
        <g opacity={clamp01(boatIn * 1.4)}>
          {fire > 0 && <Glow x={bx} y={by} r={140} color="#FF6B3D" opacity={0.7 * fire} />}
          <Boat x={bx} y={by} ang={bang} color={C.violet} s={1.9 * lerp(0.5, 1, boatIn)} eye={EYE.calm} fire={fire} f={f} />
          {fire > 0 &&
            [0, 1, 2, 3].map((i) => {
              const t = ((f + i * 9) % 36) / 36;
              return <circle key={i} cx={bx + Math.sin(i * 3 + f / 9) * 20} cy={by - 30 - t * 120} r={12 + t * 22} fill="#3A3A4A" opacity={(1 - t) * 0.5 * fire} />;
            })}
        </g>
      )}

      {/* the points: humans and the AI */}
      <g opacity={bars}>
        {[
          { label: "HUMANOS", v: human, c: "#9AA3C7", y: 1340 },
          { label: "IA", v: mine, c: C.violet, y: 1400 },
        ].map((b) => (
          <g key={b.label}>
            <text x={250} y={b.y + 11} textAnchor="end" fill={C.ink} fontFamily="Inter, sans-serif" fontWeight={700} fontSize={30} letterSpacing={4}>
              {b.label}
            </text>
            <rect x={270} y={b.y - 18} width={680} height={36} rx={18} fill={C.card} />
            <rect x={270} y={b.y - 18} width={Math.max(36, 680 * b.v)} height={36} rx={18} fill={b.c} />
          </g>
        ))}
        <line x1={270 + 680 * human} y1={1310} x2={270 + 680 * human} y2={1430} stroke="#fff" strokeWidth={3} strokeDasharray="8 6" opacity={0.6} />
      </g>
      <Source x={540} y={1462} text="OpenAI, 2016" o={prog(f, k.puntos - 10, 10)} />
      <Dust f={f} seed={21} color="#BFF6FF" opacity={0.6} />
    </svg>
  );
};
