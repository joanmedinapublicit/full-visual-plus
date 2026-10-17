// "Tiene gracia, pero las de ahora saben que hacen trampa, y la hacen igual."
// on arrival ("gracia"): the little burning boat, small, in a pixel tile marked 2016. "ahora": today's AI arrives big, 2026.
// "saben": a thought bubble over it, with the rules in it (NORMAS). "trampa": the rules get a red cross: it knows.
// "igual": it flicks the bubble away, its eye turns red, and it goes ahead.
import React from "react";
import { ease, prog, Travel, useScene } from "../../../src/engine";
import { Bot, C, Dust, EYE, Glow, KitDefs, clamp01, lerp } from "./kit";

export const Trampa: React.FC = () => {
  const { f, cue, scene } = useScene();
  const k = { gracia: cue("gracia"), ahora: cue("ahora"), saben: cue("saben"), trampa: cue("trampa"), igual: cue("igual") };

  // the 2016 tile is there as the scene arrives, so the ground is never bare
  const tile = prog(f, scene.from - 10, 10, ease.back);
  const tileAway = prog(f, k.ahora - 4, 12, ease.inOut);
  const bubble = prog(f, k.saben - 4, 10, ease.back);
  const cross = prog(f, k.trampa - 2, 8, ease.outHard);
  const flick = prog(f, k.igual - 2, 12, ease.in);
  const red = prog(f, k.igual, 6);
  const push = prog(f, k.igual + 4, 20, ease.out);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <KitDefs />
      <Glow x={540} y={1000} r={640} color={red > 0 ? C.red : C.violet} opacity={0.35 + 0.3 * red} />
      <Dust f={f} seed={31} color={red > 0 ? "#FF9FB4" : "#B9A8FF"} />

      {/* 2016: the burning boat, small and pixelated */}
      {tile > 0 && (
        <g transform={`translate(${lerp(540, 220, tileAway)} ${lerp(900, 640, tileAway)}) scale(${lerp(0.5, 1, tile) * lerp(2.3, 0.8, tileAway)})`} opacity={clamp01(tile * 1.5)}>
          <rect x={-120} y={-100} width={240} height={200} rx={20} fill="#0E5A7A" stroke={C.line} strokeWidth={4} />
          {Array.from({ length: 6 }, (_, i) =>
            Array.from({ length: 5 }, (_, j) => <rect key={`${i}${j}`} x={-110 + i * 38} y={-90 + j * 38} width={34} height={34} fill="#1E7FA0" opacity={(i + j) % 2 ? 0.5 : 0.25} />),
          )}
          {/* the boat in big pixels, on fire */}
          <rect x={-14} y={-30} width={28} height={56} fill={C.violet} />
          <rect x={-8} y={-44} width={16} height={14} fill={C.violet} />
          <rect x={-6} y={-12} width={12} height={12} fill="#fff" />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={-20 + i * 14} y={-62 - ((f / 4 + i) % 3) * 8} width={12} height={16} fill={i === 1 ? "#FFD166" : "#FF6B3D"} />
          ))}
          <text x={0} y={140} textAnchor="middle" fill={C.dim} fontFamily="'JetBrains Mono', monospace" fontWeight={700} fontSize={34}>
            2016
          </text>
        </g>
      )}

    </svg>
      {/* 2026: today's AI */}
      <Travel at={k.ahora - 10} from="bottom" dist={260} dur={12} style={{ position: "absolute", inset: 0 }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Bot x={lerp(580, 620, push)} y={lerp(1130, 1110, push)} s={2.25} f={f} eye={red > 0.5 ? EYE.red : EYE.calm} look={red > 0 ? [0.8, 0.1] : [-0.4, -0.7]} lid={lerp(0.05, 0.3, red)} angry={0.8 * red} shine={0.6 + 0.4 * red} seed={7} blink={false} />
          <text x={600} y={1420} textAnchor="middle" fill={C.dim} fontFamily="'JetBrains Mono', monospace" fontWeight={700} fontSize={34} opacity={clamp01(prog(f, k.ahora, 8))}>
            2026
          </text>
        </svg>
      </Travel>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>

      {/* what it thinks: the rules, crossed out */}
      {bubble > 0 && flick < 1 && (
        <g transform={`translate(${lerp(730, 1200, flick)} ${lerp(700, 560, flick)}) rotate(${30 * flick}) scale(${lerp(0.4, 1, bubble)})`} opacity={clamp01(bubble * 1.4) * (1 - flick)}>
          <circle cx={-110} cy={215} r={16} fill="#fff" opacity={0.9} />
          <circle cx={-80} cy={165} r={24} fill="#fff" opacity={0.9} />
          <ellipse cx={0} cy={0} rx={210} ry={150} fill="#fff" />
          {/* the rulebook */}
          <rect x={-90} y={-104} width={180} height={208} rx={14} fill="#F4F1E8" stroke="#C9C2AE" strokeWidth={4} />
          <text x={0} y={-56} textAnchor="middle" fill="#2A2440" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={34} letterSpacing={3}>
            NORMAS
          </text>
          {[0, 1, 2].map((i) => (
            <rect key={i} x={-64} y={-26 + i * 34} width={128 - (i % 2) * 30} height={12} rx={6} fill="#BDB6CC" />
          ))}
          <line x1={-120} y1={-130} x2={lerp(-120, 120, cross)} y2={lerp(-130, 130, cross)} stroke={C.red} strokeWidth={22} strokeLinecap="round" opacity={cross > 0.01 ? 1 : 0} />
          <line x1={120} y1={-130} x2={lerp(120, -120, cross)} y2={lerp(-130, 130, cross)} stroke={C.red} strokeWidth={22} strokeLinecap="round" opacity={cross > 0.01 ? 1 : 0} />
        </g>
      )}
    </svg>
    </div>
  );
};
