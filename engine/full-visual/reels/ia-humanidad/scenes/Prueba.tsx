// "Era una prueba, sí, pero lo hizo 84 de cada 100 veces." (opening 2: "Pues eso hizo una IA en una prueba, 84 de
// cada 100 veces.") Both say "prueba", "84" and "100", so one scene serves both.
// The AI arrives alone, big. "prueba": Anthropic's mark and PRUEBA above it, and it becomes one of 100 copies of the
// same test, a 10 x 10 grid built from its own place. Up to "84": the copies turn red one by one while the counter
// runs, landing on 84 as the word is said. "100": "de 100" beside it; the 16 that did not stay calm. Source in grey.
import React, { useMemo } from "react";
import { countTo, ease, prog, useScene } from "../../../src/engine";
import { Bot, C, Dust, EYE, Glow, KitDefs, MiniBot, Source, clamp01, lerp, rnd } from "./kit";
import { Mark } from "./logos";

const N = 10;
const CELL = 60;
const GAP = 7;
const SIDE = N * CELL + (N - 1) * GAP; // 663
const GX = 540 - SIDE / 2;
const GY = 592;
const HOME = 44; // the cell the single AI shrinks into (row 4, col 4: near the centre)

export const Prueba: React.FC = () => {
  const { f, cue } = useScene();
  const k = { prueba: cue("prueba"), n84: cue("84"), n100: cue("100") };

  // which 84 turn red, and in what order (fixed, scattered)
  const order = useMemo(() => {
    const ids = Array.from({ length: N * N }, (_, i) => i).filter((i) => i !== HOME);
    ids.sort((a, b) => rnd(a, 41) - rnd(b, 41));
    return [HOME, ...ids.slice(0, 83)];
  }, []);
  const redAt = useMemo(() => {
    const m = new Map<number, number>();
    order.forEach((id, j) => m.set(id, j));
    return m;
  }, [order]);

  // the single AI shrinks into its cell as the grid builds around it, by "prueba"
  const gridStart = k.prueba - 8;
  const shrink = prog(f, gridStart - 4, 20, ease.inOut);
  const home = { x: GX + (HOME % N) * (CELL + GAP) + CELL / 2, y: GY + Math.floor(HOME / N) * (CELL + GAP) + CELL / 2 };
  const bigX = lerp(540, home.x, shrink);
  const bigY = lerp(960, home.y + 4, shrink);
  const bigS = lerp(2.2, 0.25, shrink);
  // red runs from just after the grid stands to "84"
  const redStart = Math.max(gridStart + 22, k.n84 - 34);
  const redDur = k.n84 - redStart;
  const nRed = Math.round(countTo(f, redStart, redDur, 0, 84, ease.inOut));
  const n = Math.round(countTo(f, redStart, redDur, 0, 84));
  const tag = prog(f, k.prueba - 2, 8);
  const of100 = prog(f, k.n100 - 2, 8);

  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <KitDefs />
      <Glow x={540} y={960} r={640} color={nRed > 40 ? C.red : C.violet} opacity={0.35 + 0.25 * (nRed / 84)} />
      <Dust f={f} seed={8} color="#B9A8FF" />

      {/* the label: whose test it was */}
      <g opacity={tag} transform={`translate(540 552) scale(${lerp(0.8, 1, prog(f, k.prueba - 2, 10, ease.back))})`}>
        <foreignObject x={-260} y={-34} width={520} height={68}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, height: 68 }}>
            <Mark name="anthropic" size={40} color="#fff" />
            <div style={{ color: "#fff", fontFamily: "Inter, sans-serif", fontWeight: 700, fontSize: 32, letterSpacing: 6 }}>PRUEBA</div>
          </div>
        </foreignObject>
      </g>

      {/* the 100 copies of the same test */}
      {Array.from({ length: N * N }, (_, i) => {
        if (i === HOME && shrink < 1) return null;
        const r = Math.floor(i / N);
        const c = i % N;
        const x = GX + c * (CELL + GAP);
        const y = GY + r * (CELL + GAP);
        const d = Math.hypot(r - 4, c - 4);
        const at = gridStart + d * 3.2;
        const p = prog(f, at, 10, ease.out);
        if (p <= 0) return null;
        const j = redAt.get(i);
        const red = j !== undefined && j < nRed;
        const flip = j !== undefined ? prog(f, redStart + (redDur * j) / 84, 5) : 0;
        const calm = !red && f >= k.n100;
        return (
          <g key={i} opacity={p} transform={`translate(${x + CELL / 2} ${y + CELL / 2}) scale(${lerp(0.4, 1, p)}) translate(${-x - CELL / 2} ${-y - CELL / 2})`}>
            <rect x={x} y={y} width={CELL} height={CELL} rx={14} fill={red ? "#3A0F24" : C.card} stroke={red ? C.red : calm ? C.cyan : C.line} strokeWidth={red ? 3 : 2} opacity={red ? 1 : calm ? 0.9 : 1} />
            {red && <rect x={x} y={y} width={CELL} height={CELL} rx={14} fill={C.red} opacity={0.35 * (1 - clamp01(flip))} />}
            <MiniBot x={x + CELL / 2} y={y + CELL / 2 + 6} s={37} eye={red ? C.red : EYE.calm} f={f} i={i} />
          </g>
        );
      })}

      {/* the one we followed, becoming one of them */}
      {shrink < 1 && <Bot x={bigX} y={bigY} s={bigS} f={f} eye={EYE.red} angry={0.6} lid={0.2} look={[0, 0.3]} seed={7} blink={false} />}

      {/* 84 de 100 */}
      <g opacity={clamp01(prog(f, redStart, 6))}>
        <text x={540 - 20} y={1392} textAnchor="end" fill={C.red} fontFamily="'JetBrains Mono', monospace" fontWeight={700} fontSize={128} style={{ filter: `drop-shadow(0 0 18px rgba(255,51,85,0.55))` }}>
          {n}
        </text>
        <text x={540 + 6} y={1392} fill={C.ink} fontFamily="Inter, sans-serif" fontWeight={700} fontSize={64} opacity={of100}>
          de 100
        </text>
      </g>
      <Source x={540} y={1440} text="Anthropic, Claude Opus 4, 2025" o={of100} />
    </svg>
  );
};
