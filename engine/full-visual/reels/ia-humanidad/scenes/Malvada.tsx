// "Porque no hace falta una IA malvada: basta con una que quiera ganar a cualquier precio."
// "malvada": the AI grows horns and a villain's grin, and a red stroke crosses it out. "basta": the horns drop away: an
// ordinary AI. "ganar": the gold trophy appears in front of it and its eye locks on, turning red. Up to "precio":
// behind it the things it already broke fall away one by one: the phone with ENVIAR A TODOS, Hugging Face's scared
// face, the open padlock.
import React from "react";
import { ease, prog, useScene } from "../../../src/engine";
import { Bot, C, Dust, EYE, Glow, KitDefs, clamp01, lerp } from "./kit";
import { HFLogo } from "./logos";

export const Malvada: React.FC = () => {
  const { f, cue, scene } = useScene();
  const k = { malvada: cue("malvada"), basta: cue("basta"), ganar: cue("ganar"), precio: cue("precio") };
  const horns = prog(f, k.malvada - 8, 10, ease.back) * (1 - prog(f, k.basta - 2, 6));
  const hornFall = prog(f, k.basta - 2, 18, ease.in);
  const strike = prog(f, k.malvada + 8, 10, ease.out) * (1 - prog(f, k.basta - 4, 8));
  const trophy = prog(f, k.ganar - 8, 12, ease.back);
  const lock = prog(f, k.ganar, 8);
  const behindIn = prog(f, scene.from - 10, 12, ease.out);
  // the three things behind it fall, ending on "precio"
  const fallAt = [k.precio - 34, k.precio - 22, k.precio - 10];
  const fall = fallAt.map((t) => prog(f, t, 16, ease.in));

  const things = [
    { x: 190, y: 760, rot: -10 },
    { x: 890, y: 740, rot: 8 },
    { x: 860, y: 1060, rot: 12 },
  ];

  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <KitDefs />
      <Glow x={540} y={1000} r={640} color={lock > 0 ? C.red : C.violet} opacity={0.35 + 0.25 * lock} />
      <Dust f={f} seed={81} color={lock > 0 ? "#FF9FB4" : "#B9A8FF"} />

      {/* what it already broke, behind it */}
      <g opacity={behindIn * 0.85}>
        {things.map((t, i) => {
          const p = fall[i];
          const y = t.y + p * p * 900;
          const r = t.rot + p * (i % 2 ? 70 : -70);
          return (
            <g key={i} transform={`translate(${t.x} ${y}) rotate(${r})`} opacity={1 - p}>
              {i === 0 && (
                <g>
                  <rect x={-70} y={-120} width={140} height={240} rx={24} fill="#0A0B14" stroke="#4A5280" strokeWidth={4} />
                  <rect x={-56} y={60} width={112} height={40} rx={20} fill={C.red} />
                  <text x={0} y={87} textAnchor="middle" fill="#fff" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={15}>
                    ENVIAR A TODOS
                  </text>
                  <path d="M0 -30 C-22 -50 -34 -62 -20 -74 C-10 -82 0 -74 0 -66 C0 -74 10 -82 20 -74 C34 -62 22 -50 0 -30 Z" fill="#FF3D6E" />
                </g>
              )}
              {i === 1 && <HFLogo x={0} y={0} size={170} worry={1} />}
              {i === 2 && (
                <g>
                  <path d="M-26 -10 L-26 -40 C-26 -72 26 -72 26 -40 L26 -60" stroke={C.gold} strokeWidth={12} fill="none" strokeLinecap="round" />
                  <rect x={-44} y={-12} width={88} height={72} rx={12} fill={C.gold} />
                </g>
              )}
            </g>
          );
        })}
      </g>

      {/* la IA: a villain? no. Just one that wants to win */}
      <Bot x={540} y={1000} s={1.9} f={f} eye={lock > 0.5 ? EYE.red : EYE.calm} look={lock > 0 ? [0, 0.9] : [0, 0]} lid={lerp(horns > 0.3 ? 0.3 : 0.05, 0.3, lock)} angry={Math.max(horns, 0.8 * lock)} shine={0.7 + 0.3 * lock} seed={7} blink={false} />
      {/* the villain's horns and grin */}
      {(horns > 0 || (hornFall > 0 && hornFall < 1)) && (
        <g>
          {[-1, 1].map((side) => (
            <path
              key={side}
              d={`M${540 + side * 90} 845 C${540 + side * 120} 790 ${540 + side * 150} 760 ${540 + side * 170} 730 C${540 + side * 130} 790 ${540 + side * 130} 830 ${540 + side * 120} 870 Z`}
              fill="#D7253A"
              transform={`translate(0 ${hornFall * hornFall * 700}) rotate(${hornFall * side * 60} ${540 + side * 130} 800)`}
              opacity={Math.max(horns, 1 - hornFall)}
            />
          ))}
          <path d="M478 1120 Q540 1160 602 1120" stroke="#1A0B4A" strokeWidth={10} fill="none" strokeLinecap="round" opacity={horns} />
        </g>
      )}
      {strike > 0 && <line x1={300} y1={760} x2={lerp(300, 780, strike)} y2={lerp(760, 1240, strike)} stroke={C.red} strokeWidth={26} strokeLinecap="round" />}

      {/* the prize */}
      {trophy > 0 && (
        <g transform={`translate(540 ${lerp(1500, 1330, trophy)}) scale(${lerp(0.5, 1.15, trophy)})`} opacity={clamp01(trophy * 1.5)}>
          <Glow x={0} y={0} r={150} color={C.gold} opacity={0.8} />
          <path d="M-46 -56 L46 -56 L40 0 C36 26 16 36 0 36 C-16 36 -36 26 -40 0 Z" fill={C.gold} />
          <path d="M-46 -44 C-80 -44 -80 4 -40 8 M46 -44 C80 -44 80 4 40 8" stroke={C.gold} strokeWidth={9} fill="none" />
          <rect x={-9} y={36} width={18} height={20} fill={C.gold} />
          <rect x={-34} y={56} width={68} height={16} rx={4} fill="#C8962A" />
        </g>
      )}
    </svg>
  );
};
