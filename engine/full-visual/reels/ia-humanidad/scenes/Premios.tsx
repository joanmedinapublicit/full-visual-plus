// "¿Y por qué haría una IA algo así? Porque no se la programa: se la entrena con premios, como a un perro. Y si hay un
// atajo para el premio, lo pilla."
// "así": the AI, calm now, tilts under a big question mark. "programa": it steps aside for a page of code, struck out in
// red. "premios": a gold star drops and it catches it, its eye turning gold. "perro": a dog beside it catches its treat
// the same way. "Y si hay": the floor becomes a maze: the AI at the bottom, the trophy above it behind one wall, the long
// way round drawn in gold ending on "atajo" (ATAJO). "premio": the wall between them breaks. "pilla": it shoots straight
// up through the gap and grabs the trophy.
import React from "react";
import { draw, ease, prog, useScene } from "../../../src/engine";
import { Bot, C, Dust, EYE, Glow, KitDefs, Label, clamp01, lerp } from "./kit";

/** a gold reward star */
const Star: React.FC<{ x: number; y: number; r: number; o?: number; rot?: number }> = ({ x, y, r, o = 1, rot = 0 }) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    return `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`;
  }).join(" ");
  return (
    <g opacity={o} transform={`rotate(${rot} ${x} ${y})`}>
      <polygon points={pts} fill={C.gold} stroke="#FFE7A1" strokeWidth={3} strokeLinejoin="round" />
      <circle cx={x - r * 0.2} cy={y - r * 0.25} r={r * 0.14} fill="#fff" opacity={0.7} />
    </g>
  );
};

/** a flat dog sitting, facing left; `snap` lifts its head as it catches the treat */
const Dog: React.FC<{ x: number; y: number; s: number; f: number; snap: number; o?: number }> = ({ x, y, s, f, snap, o = 1 }) => {
  const wag = Math.sin(f / (snap > 0 ? 3 : 7)) * (10 + 18 * snap);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <ellipse cx={0} cy={118} rx={110} ry={14} fill="#000" opacity={0.25} />
      <g transform={`rotate(${wag} 70 40)`}>
        <path d="M70 40 C110 20 120 -10 112 -30" stroke="#C98A4B" strokeWidth={18} strokeLinecap="round" fill="none" />
      </g>
      <path d="M-40 110 C-60 60 -50 10 0 0 C50 -6 80 40 70 110 Z" fill="#D99A58" />
      <path d="M-20 110 C-24 80 -10 60 10 60 C30 60 36 84 34 110 Z" fill="#F2D1A6" />
      <rect x={-34} y={86} width={22} height={30} rx={10} fill="#C98A4B" />
      <rect x={30} y={86} width={22} height={30} rx={10} fill="#C98A4B" />
      <g transform={`translate(-30 ${-40 - 10 * snap}) rotate(${-8 * snap})`}>
        <ellipse cx={0} cy={0} rx={56} ry={48} fill="#D99A58" />
        <path d="M-40 -30 C-70 -20 -76 30 -54 46 C-44 20 -40 0 -30 -18 Z" fill="#8A5A2B" />
        <path d="M34 -34 C64 -30 70 20 50 36 C44 10 40 -6 28 -20 Z" fill="#8A5A2B" />
        <ellipse cx={-34} cy={14} rx={30} ry={22} fill="#F2D1A6" />
        <ellipse cx={-56} cy={6} rx={11} ry={9} fill="#2A1A12" />
        <circle cx={-10} cy={-10} r={7} fill="#2A1A12" />
        <circle cx={-8} cy={-12} r={2.4} fill="#fff" />
        <path d={`M-44 30 Q-34 ${36 + 6 * snap} -22 30`} stroke="#2A1A12" strokeWidth={3} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};

/** a trophy, centred on its cup */
const Trophy: React.FC<{ x: number; y: number; s: number; glow: number }> = ({ x, y, s, glow }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Glow x={0} y={0} r={120} color={C.gold} opacity={0.4 + 0.6 * glow} />
    <path d="M-40 -46 L40 -46 L34 0 C30 22 14 30 0 30 C-14 30 -30 22 -34 0 Z" fill={C.gold} />
    <path d="M-40 -36 C-70 -36 -70 4 -34 6 M40 -36 C70 -36 70 4 34 6" stroke={C.gold} strokeWidth={8} fill="none" />
    <rect x={-8} y={30} width={16} height={18} fill={C.gold} />
    <rect x={-30} y={48} width={60} height={14} rx={4} fill="#C8962A" />
  </g>
);

// the maze: one wall across, the gap at the right end; the AI below it, the trophy above it
const M = { x0: 110, x1: 970, y0: 600, y1: 1430, wall: 1010, gapX: 830 };
const START = { x: 270, y: 1250 };
const GOAL = { x: 270, y: 790 };
const BREAK = { x0: 160, x1: 380 }; // the part of the wall that breaks

export const Premios: React.FC = () => {
  const { f, cue } = useScene();
  const k = { asi: cue("así"), prog: cue("programa"), premios: cue("premios"), perro: cue("perro"), si: cue("si"), atajo: cue("atajo"), premio: cue("premio"), pilla: cue("pilla") };

  // phase 1: the AI and the dog, rewarded
  const q = prog(f, k.asi - 4, 10, ease.back) * (1 - prog(f, k.prog - 4, 8));
  const aside = prog(f, k.prog - 8, 12, ease.inOut);
  const code = prog(f, k.prog - 6, 10, ease.out);
  const strike = prog(f, k.prog + 4, 10, ease.out);
  const codeOut = prog(f, k.premios - 16, 8);
  const starY = lerp(420, 700, prog(f, k.premios - 14, 14, ease.in));
  const caught = f >= k.premios;
  const hop = caught ? Math.sin(clamp01((f - k.premios) / 14) * Math.PI) * 30 : 0;
  const dogIn = prog(f, k.perro - 16, 12, ease.out);
  const treatY = lerp(420, 760, prog(f, k.perro - 12, 12, ease.in));
  const dogSnap = f >= k.perro ? Math.exp(-(f - k.perro) / 16) : 0;
  // phase 2: the maze
  const maze = prog(f, k.si - 12, 16, ease.inOut);
  const routeDraw = draw(f, k.atajo - 22, 22);
  const brk = prog(f, k.premio - 4, 12, ease.outHard);
  const dash = prog(f, k.pilla - 10, 12, ease.inOut);
  const won = prog(f, k.pilla + 2, 10, ease.back);

  // the AI: centre, then aside for the code, then into the maze at START, then up through the gap
  const p1x = lerp(540, 330, aside);
  const ax = lerp(p1x, START.x, maze);
  const ay = lerp(980 - hop, lerp(START.y, GOAL.y + 70, dash), maze);
  const as = lerp(2.0, 0.95, maze);
  const eye = (caught && maze < 0.5) || won > 0 ? EYE.gold : EYE.calm;
  const look: [number, number] = maze > 0.5 ? [0, -0.9] : f >= k.perro ? [0.9, 0.1] : aside > 0.5 ? [0.9, 0] : [0, -0.4];

  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <KitDefs />
      <Glow x={540} y={980} r={660} color={caught ? C.gold : C.violet} opacity={0.3 + 0.1 * Math.sin(f / 11)} />
      <Dust f={f} seed={14} color={caught ? "#FFE19A" : "#B9A8FF"} />

      {/* phase 1 */}
      {maze < 1 && (
        <g opacity={1 - maze} transform={`translate(0 ${-140 * maze})`}>
          {q > 0 && (
            <text x={540} y={700 + Math.sin(f / 8) * 8} textAnchor="middle" fill="#fff" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={170} opacity={clamp01(q)}>
              ?
            </text>
          )}
          {code > 0 && codeOut < 1 && (
            <g opacity={code * (1 - codeOut)} transform={`translate(${lerp(860, 770, code)} 960) scale(1.15)`}>
              <rect x={-170} y={-150} width={340} height={300} rx={24} fill={C.card} stroke={C.line} strokeWidth={3} />
              {[0, 1, 2, 3, 4].map((i) => (
                <rect key={i} x={-130 + (i % 2) * 36} y={-104 + i * 50} width={[200, 150, 220, 120, 180][i]} height={18} rx={9} fill={[C.cyan, C.magenta, C.gold, C.green, C.cyan][i]} opacity={0.75} />
              ))}
              {strike > 0 && <line x1={-190} y1={-170} x2={lerp(-190, 190, strike)} y2={lerp(-170, 170, strike)} stroke={C.red} strokeWidth={20} strokeLinecap="round" />}
              {strike > 0 && <line x1={190} y1={-170} x2={lerp(190, -190, strike)} y2={lerp(-170, 170, strike)} stroke={C.red} strokeWidth={20} strokeLinecap="round" />}
            </g>
          )}
          {f >= k.premios - 14 && !caught && <Star x={p1x} y={starY} r={56} rot={f * 4} />}
          {caught && <Star x={p1x} y={760 - hop} r={56 * (1 - prog(f, k.premios + 10, 10))} o={1 - prog(f, k.premios + 12, 8)} />}
          {dogIn > 0 && (
            <>
              <Dog x={lerp(1000, 780, dogIn)} y={960} s={1.75} f={f} snap={dogSnap} o={clamp01(dogIn * 1.5)} />
              {f >= k.perro - 12 && f < k.perro && <ellipse cx={712} cy={treatY} rx={34} ry={18} fill="#E9C38B" stroke="#B4834A" strokeWidth={5} />}
            </>
          )}
        </g>
      )}

      {/* phase 2: the maze */}
      {maze > 0 && (
        <g opacity={maze} transform={`translate(0 ${lerp(120, 0, maze)})`}>
          <rect x={M.x0} y={M.y0} width={M.x1 - M.x0} height={M.y1 - M.y0} rx={36} fill={C.card} stroke={C.line} strokeWidth={8} />
          {/* the long way round */}
          <path d={`M${START.x + 90} ${START.y} L ${(M.gapX + M.x1) / 2} ${START.y} L ${(M.gapX + M.x1) / 2} ${GOAL.y} L ${GOAL.x + 110} ${GOAL.y}`} stroke={C.gold} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.9 * (1 - 0.65 * brk)} {...routeDraw} />
          {/* the wall: whole, except the piece over the AI, which breaks */}
          <rect x={BREAK.x1} y={M.wall - 18} width={M.gapX - BREAK.x1} height={36} rx={10} fill="#6C78D0" />
          <rect x={M.x0} y={M.wall - 18} width={BREAK.x0 - M.x0} height={36} rx={10} fill="#6C78D0" />
          <g transform={`translate(${-60 * brk} ${-90 * brk * brk}) rotate(${-25 * brk} ${BREAK.x0} ${M.wall})`} opacity={1 - brk * 0.9}>
            <rect x={BREAK.x0} y={M.wall - 18} width={(BREAK.x1 - BREAK.x0) / 2} height={36} rx={8} fill="#6C78D0" />
          </g>
          <g transform={`translate(${60 * brk} ${-90 * brk * brk}) rotate(${25 * brk} ${BREAK.x1} ${M.wall})`} opacity={1 - brk * 0.9}>
            <rect x={(BREAK.x0 + BREAK.x1) / 2} y={M.wall - 18} width={(BREAK.x1 - BREAK.x0) / 2} height={36} rx={8} fill="#6C78D0" />
          </g>
          {brk > 0 && brk < 1 && <circle cx={(BREAK.x0 + BREAK.x1) / 2} cy={M.wall} r={40 + 120 * brk} fill="none" stroke="#fff" strokeWidth={8} opacity={1 - brk} />}
          {f >= k.atajo - 2 && <Label x={BREAK.x1 + 30} y={M.wall + 74} text="ATAJO" size={36} color={C.gold} o={clamp01(prog(f, k.atajo - 2, 8))} anchor="start" />}
          <Trophy x={GOAL.x} y={GOAL.y} s={1.6 + 0.3 * won} glow={won} />
        </g>
      )}

      {/* la IA, the same one throughout */}
      <Bot x={ax} y={ay} s={as} f={f} eye={eye} look={look} lid={0.05} shine={0.8} seed={7} blink={false} />
    </svg>
  );
};
