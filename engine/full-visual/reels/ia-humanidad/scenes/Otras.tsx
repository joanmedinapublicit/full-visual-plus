// "Y ojo, que a Anthropic y a Meta les ha pasado algo parecido."
// Three columns, one skeleton: the company's mark, its test box, and a building outside it. OpenAI's column is there
// as the scene arrives (the case just told), "Anthropic" brings the second, "Meta" the third. "parecido": all three
// boxes crack at once and an AI slips out of each towards the building, red-eyed.
import React from "react";
import { ease, prog, useScene } from "../../../src/engine";
import { Bot, C, Dust, EYE, Glow, KitDefs, clamp01, lerp } from "./kit";
import { MarkG, META_BLUE, type MarkName } from "./logos";

const COLS: { x: number; mark: MarkName; name: string; color: string }[] = [
  { x: 210, mark: "openai", name: "OPENAI", color: "#FFFFFF" },
  { x: 540, mark: "anthropic", name: "ANTHROPIC", color: "#F0E6D8" },
  { x: 870, mark: "meta", name: "META", color: META_BLUE },
];

/** a test box: a glass cube, cracked by `crack` */
const Box: React.FC<{ x: number; y: number; crack: number }> = ({ x, y, crack }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-110 -60 L0 -110 L110 -60 L110 70 L0 120 L-110 70 Z" fill="#1A2453" fillOpacity={0.55} stroke="#6F7BD0" strokeWidth={4} />
    <path d="M-110 -60 L0 -10 L110 -60 M0 -10 L0 120" stroke="#6F7BD0" strokeWidth={3} fill="none" opacity={0.7} />
    <path d="M-110 -60 L0 -110 L110 -60 L0 -10 Z" fill="#fff" opacity={0.06} />
    {crack > 0 && (
      <g stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" opacity={crack}>
        <path d={`M40 -40 L${40 + 26 * crack} ${-10 + 10 * crack} L${60 + 30 * crack} ${20 + 20 * crack} L${70 + 34 * crack} ${60 * crack}`} />
        <path d={`M40 -40 L${30 + 10 * crack} ${-70 * crack} L${50} ${-90 * crack}`} />
        <path d={`M60 ${10} L${90 * crack + 20} ${-10}`} />
      </g>
    )}
  </g>
);

export const Otras: React.FC = () => {
  const { f, cue, scene } = useScene();
  const k = { anthropic: cue("Anthropic"), meta: cue("Meta"), parecido: cue("parecido") };
  const ins = [scene.from - 10, k.anthropic - 8, k.meta - 8];
  const crack = prog(f, k.parecido - 6, 10, ease.outHard);
  const out = prog(f, k.parecido + 2, 18, ease.out);

  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <KitDefs />
      <Glow x={540} y={1000} r={640} color={crack > 0 ? C.red : C.violet} opacity={0.32 + 0.25 * crack} />
      <Dust f={f} seed={41} color="#B9A8FF" />
      {COLS.map((c, i) => {
        const p = prog(f, ins[i], 12, ease.back);
        if (p <= 0) return null;
        const lift = lerp(80, 0, p);
        return (
          <g key={c.name} opacity={clamp01(p * 1.4)} transform={`translate(0 ${lift})`}>
            <MarkG name={c.mark} x={c.x} y={650} size={110} color={c.color} />
            <text x={c.x} y={760} textAnchor="middle" fill={C.ink} fontFamily="Inter, sans-serif" fontWeight={700} fontSize={28} letterSpacing={4}>
              {c.name}
            </text>
            {/* the AI inside its glass box (drawn behind the glass), then slipping out */}
            <Bot x={c.x + lerp(0, 60, out)} y={lerp(1000, 1205, out)} s={0.5} f={f} eye={crack > 0.5 ? EYE.red : EYE.calm} angry={0.7 * crack} lid={0.2 * crack} look={crack > 0.5 ? [0.6, 0.8] : [0, 0]} seed={7 + i} blink={false} antennae={false} />
            <Box x={c.x} y={980} crack={crack} />
            {/* the company outside */}
            <g transform={`translate(${c.x} 1330)`}>
              <rect x={-60} y={-70} width={120} height={110} rx={8} fill="#2B3566" />
              {[0, 1, 2].map((r) => [0, 1, 2].map((q) => <rect key={`${r}${q}`} x={-46 + q * 34} y={-58 + r * 32} width={24} height={20} rx={3} fill={crack > 0.5 && (r + q + i) % 2 ? C.red : "#8E96C4"} opacity={0.8} />))}
            </g>
          </g>
        );
      })}
    </svg>
  );
};
