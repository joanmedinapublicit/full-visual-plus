// "Y piensa que cada vez les damos más llaves: tu correo, tu dinero, tu trabajo."
// The AI above, and below it three things of yours, each with a padlock: your email, your card, your briefcase.
// "llaves": a gold key ring drops into the AI's hand. "correo", "dinero", "trabajo": on each word a key flies from the
// ring into that padlock, the padlock springs open, and the thing lights up gold: it's in.
import React from "react";
import { ease, prog, useScene } from "../../../src/engine";
import { Bot, C, Dust, EYE, Glow, KitDefs, lerp } from "./kit";

const ITEMS = [
  { x: 215, word: "correo" },
  { x: 540, word: "dinero" },
  { x: 865, word: "trabajo" },
];
const ITEM_Y = 1250;
const ITEM_S = 1.2;
const RING = { x: 760, y: 950 };

const Key: React.FC<{ x: number; y: number; rot: number; s?: number }> = ({ x, y, rot, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <circle cx={0} cy={0} r={16} fill="none" stroke={C.gold} strokeWidth={9} />
    <rect x={14} y={-5} width={46} height={10} rx={3} fill={C.gold} />
    <rect x={44} y={4} width={7} height={12} fill={C.gold} />
    <rect x={54} y={4} width={6} height={9} fill={C.gold} />
  </g>
);

/** your thing: 0 email, 1 card, 2 briefcase, with a padlock that opens by `open` */
const Thing: React.FC<{ i: number; x: number; y: number; open: number }> = ({ i, x, y, open }) => {
  const lit = open;
  const ink = lit > 0.5 ? C.gold : "#C9CFF0";
  return (
    <g transform={`translate(${x} ${y})`}>
      <Glow x={0} y={0} r={170} color={C.gold} opacity={0.6 * lit} />
      {i === 0 && (
        <g>
          <rect x={-100} y={-66} width={200} height={132} rx={16} fill="#1C2550" stroke={ink} strokeWidth={6} />
          <path d={`M-96 -60 L0 ${lerp(10, -110, open)} L96 -60`} stroke={ink} strokeWidth={6} fill={lit > 0.5 ? "#2A2F63" : "none"} strokeLinejoin="round" />
        </g>
      )}
      {i === 1 && (
        <g>
          <rect x={-104} y={-66} width={208} height={132} rx={16} fill="#1C2550" stroke={ink} strokeWidth={6} />
          <rect x={-104} y={-34} width={208} height={24} fill={ink} opacity={0.8} />
          <rect x={-80} y={14} width={44} height={30} rx={6} fill={C.gold} opacity={0.9} />
          <rect x={10} y={22} width={70} height={10} rx={5} fill={ink} opacity={0.6} />
        </g>
      )}
      {i === 2 && (
        <g>
          <rect x={-40} y={-90} width={80} height={36} rx={12} fill="none" stroke={ink} strokeWidth={8} />
          <rect x={-104} y={-60} width={208} height={130} rx={18} fill="#1C2550" stroke={ink} strokeWidth={6} />
          <rect x={-104} y={-10} width={208} height={8} fill={ink} opacity={0.6} />
        </g>
      )}
      {/* the padlock */}
      <g transform="translate(0 112)">
        <path d={`M-20 0 L-20 -22 C-20 -46 20 -46 20 -22 L20 ${lerp(0, -18, open)}`} transform={`translate(0 ${-14 * open})`} stroke={lit > 0.5 ? C.gold : "#8E96C4"} strokeWidth={9} fill="none" strokeLinecap="round" />
        <rect x={-32} y={-4} width={64} height={52} rx={10} fill={lit > 0.5 ? C.gold : "#8E96C4"} />
        <circle cx={0} cy={18} r={7} fill="#1C2550" />
      </g>
    </g>
  );
};

export const Llaves: React.FC = () => {
  const { f, cue, scene } = useScene();
  const k = { llaves: cue("llaves"), correo: cue("correo"), dinero: cue("dinero"), trabajo: cue("trabajo") };
  const ringIn = prog(f, k.llaves - 12, 12, ease.outHard);
  const itemsIn = prog(f, scene.from - 10, 12, ease.out);
  const at = [k.correo, k.dinero, k.trabajo];

  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <KitDefs />
      <Glow x={540} y={940} r={640} color={C.violet} opacity={0.35} />
      <Dust f={f} seed={51} color="#FFE19A" opacity={0.7} />
      <Bot x={470} y={860} s={1.85} f={f} eye={f >= k.correo ? EYE.gold : EYE.calm} look={f >= k.correo ? [0.2, 0.9] : [0.7, 0.2]} lid={0.08} shine={0.7} seed={7} blink={false} hands={[{ x: 156, y: 48 }]} />
      {/* the ring of keys in its hand */}
      {ringIn > 0 && (
        <g transform={`translate(${RING.x} ${lerp(RING.y - 280, RING.y, ringIn)})`}>
          <circle cx={0} cy={0} r={36} fill="none" stroke={C.gold} strokeWidth={8} />
          {at.map((t, i) => (f < t - 10 ? <Key key={i} x={Math.cos(1.2 + i * 0.7) * 36} y={Math.sin(1.2 + i * 0.7) * 36} rot={(1.2 + i * 0.7) * 57 + Math.sin(f / 9 + i) * 6} /> : null))}
        </g>
      )}
      {ITEMS.map((it, i) => {
        const t = at[i];
        const fly = prog(f, t - 10, 10, ease.inOut);
        const open = prog(f, t, 8, ease.back);
        const kx = lerp(RING.x + Math.cos(1.2 + i * 0.7) * 36, it.x - 40, fly);
        const ky = lerp(RING.y + Math.sin(1.2 + i * 0.7) * 36, ITEM_Y + 150, fly) - Math.sin(fly * Math.PI) * 120;
        return (
          <g key={it.word}>
            <g opacity={itemsIn} transform={`translate(0 ${lerp(60, 0, itemsIn)})`}>
              <g transform={`translate(${it.x} ${ITEM_Y}) scale(${ITEM_S}) translate(${-it.x} ${-ITEM_Y})`}><Thing i={i} x={it.x} y={ITEM_Y} open={open} /></g>
            </g>
            {fly > 0 && f < t + 12 && <Key x={kx} y={ky} rot={lerp(0, 90, fly)} s={1.1} />}
          </g>
        );
      })}
    </svg>
  );
};
