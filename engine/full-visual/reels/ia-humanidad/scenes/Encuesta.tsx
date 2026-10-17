// "Entonces, ¿la IA va a acabar con nosotros? Nadie lo sabe, pero en la mayor encuesta, la mitad de los expertos ve al
// menos 1 posibilidad entre 20."
// The AI above, red-eyed; "nosotros": a crowd of little people pops in below it. "sabe": a big question mark between
// them. "encuesta": the question becomes the survey card (AI Impacts, counter to 2.778 experts) and the crowd lines up
// as a grid. "mitad": half the grid lights up. Up to "20": the grid becomes a row of 20; "1": the first turns red;
// "20": "1 de cada 20" under the row. Source in grey.
import React, { useMemo } from "react";
import { countTo, ease, prog, useScene } from "../../../src/engine";
import { Bot, C, Dust, EYE, Glow, KitDefs, Source, clamp01, lerp, rnd } from "./kit";

const N = 50;
const SKINS = ["#F2C6A0", "#C98E6B", "#8D5B3E", "#F4D2B4", "#E3A97F"];
const SHIRTS = ["#3D7BFF", "#FF5A7A", "#3CF0A0", "#FFC53D", "#9C84FF", "#2EC4D6"];

const Mini: React.FC<{ x: number; y: number; s: number; i: number; tint?: string; tintK?: number; o?: number }> = ({ x, y, s, i, tint, tintK = 0, o = 1 }) => {
  const shirt = tint && tintK > 0.5 ? tint : SHIRTS[i % SHIRTS.length];
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`} opacity={o}>
      {tint && tintK > 0 && <circle cx={0} cy={-2} r={34} fill={tint} opacity={0.35 * tintK} />}
      <rect x={-17} y={2} width={34} height={36} rx={14} fill={shirt} />
      <circle cx={0} cy={-12} r={14} fill={SKINS[i % SKINS.length]} />
      <circle cx={-5} cy={-13} r={2} fill="#16162A" />
      <circle cx={5} cy={-13} r={2} fill="#16162A" />
    </g>
  );
};

export const Encuesta: React.FC = () => {
  const { f, cue, scene } = useScene();
  const k = { acabar: cue("acabar"), nosotros: cue("nosotros"), sabe: cue("sabe"), encuesta: cue("encuesta"), mitad: cue("mitad"), menos: cue("menos"), one: cue("1"), twenty: cue("20") };

  const crowd = useMemo(
    () =>
      Array.from({ length: N }, (_, i) => {
        const col = i % 10;
        const row = Math.floor(i / 10);
        return {
          loose: { x: 130 + rnd(i, 1) * 820, y: 1120 + rnd(i, 2) * 270 },
          grid: { x: 180 + col * 80, y: 1100 + row * 70 },
          line: { x: 162 + (i % 10) * 84, y: 1170 + Math.floor((i % 20) / 10) * 120 },
        };
      }),
    [],
  );
  // the crowd is there from the start; on "nosotros" everyone jumps and looks up at the AI
  const pop = (i: number) => prog(f, scene.from - 12 + (i % 12), 8, ease.back);
  const jump = (i: number) => (f >= k.nosotros - 6 ? Math.sin(clamp01((f - k.nosotros + 6 - (i % 7)) / 14) * Math.PI) * 26 : 0);
  const toGrid = prog(f, k.encuesta - 6, 18, ease.inOut);
  const half = prog(f, k.mitad - 2, 10);
  const toLine = prog(f, k.menos - 20, 20, ease.inOut);
  const q = prog(f, k.sabe - 6, 10, ease.back) * (1 - prog(f, k.encuesta - 8, 8));
  const card = prog(f, k.encuesta - 6, 10, ease.back);
  const n = Math.round(countTo(f, k.encuesta - 4, 28, 0, 2778));
  const red = prog(f, k.one - 2, 8);
  const oneIn20 = prog(f, k.twenty - 2, 10, ease.back);

  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <KitDefs />
      <Glow x={540} y={760} r={520} color={C.red} opacity={0.4 + 0.05 * Math.sin(f / 9)} />
      <Glow x={540} y={1250} r={520} color={C.blue} opacity={0.25} />
      <Dust f={f} seed={61} color="#FF9FB4" opacity={0.7} />

      <Bot x={540} y={780} s={1.25} f={f} eye={EYE.red} look={[0, 0.9]} lid={0.22} angry={0.6} shine={0.9} seed={7} blink={false} />

      {/* nobody knows */}
      {q > 0 && (
        <text x={540} y={1060 + Math.sin(f / 7) * 8} textAnchor="middle" fill="#fff" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={130} opacity={clamp01(q)}>
          ?
        </text>
      )}

      {/* the survey card */}
      {card > 0 && (
        <g transform={`translate(540 ${lerp(1000, 990, card)}) scale(${lerp(0.6, 1, card)})`} opacity={clamp01(card * 1.4)}>
          <rect x={-300} y={-62} width={600} height={124} rx={26} fill={C.card} stroke={C.line} strokeWidth={3} />
          <text x={-270} y={-12} fill={C.dim} fontFamily="Inter, sans-serif" fontWeight={700} fontSize={28} letterSpacing={5}>
            ENCUESTA
          </text>
          <text x={-270} y={40} fill="#fff" fontFamily="'JetBrains Mono', monospace" fontWeight={700} fontSize={50}>
            {n >= 1000 ? `${Math.floor(n / 1000)}.${String(n % 1000).padStart(3, "0")}` : n}
          </text>
          <text x={270} y={40} textAnchor="end" fill="#fff" fontFamily="Inter, sans-serif" fontWeight={700} fontSize={40}>
            expertos
          </text>
        </g>
      )}

      {/* us: a crowd, then the experts, then twenty of them */}
      {crowd.map((p, i) => {
        const a = pop(i);
        if (a <= 0) return null;
        let x = lerp(p.loose.x, p.grid.x, toGrid);
        let y = lerp(p.loose.y, p.grid.y, toGrid);
        const inLine = i < 20;
        x = lerp(x, inLine ? p.line.x : x, toLine);
        y = lerp(y, inLine ? p.line.y : y + 40, toLine) - jump(i) * (1 - toGrid);
        const o = clamp01(a * 1.5) * (inLine ? 1 : 1 - toLine);
        const lit = i % 10 < 5 ? half * (1 - toLine) : 0;
        const isRed = i === 0 && red > 0;
        return <Mini key={i} x={x} y={y} s={lerp(1, 1.7, toLine) * lerp(0.5, 1, a)} i={i} tint={isRed ? C.red : C.gold} tintK={isRed ? red : lit} o={o} />;
      })}

      {/* 1 in 20 */}
      {oneIn20 > 0 && (
        <g transform={`translate(540 1405) scale(${lerp(0.6, 1, oneIn20)})`} opacity={clamp01(oneIn20 * 1.4)}>
          <text x={0} y={0} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={64}>
            <tspan fill={C.red}>1</tspan>
            <tspan fill="#fff"> de cada 20</tspan>
          </text>
        </g>
      )}
      <Source x={540} y={1440} text="AI Impacts, 2023" o={card} />
    </svg>
  );
};
