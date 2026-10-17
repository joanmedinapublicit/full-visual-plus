// Opening 1, version 2 (the creator kept this hook and asked for more pull):
// "Esta viróloga se inyectó en su propio tumor virus que había cultivado ella misma en su laboratorio."
// Frame 0: the tip of a giant needle, a glowing drop full of tiny viruses hanging from it, over the cells of a tumour
// that look up at it with nervous eyes. The drop lands and the viruses wait on the skin; on "inyectó" the needle
// pierces. On "propio" the one big move: the view pulls back from the cells to the woman herself, Beata, pressing
// the syringe into her own chest, the tumour glowing magenta under it. "tumor": the glow flashes green.
// "cultivado": a flask of her viruses in her other hand. "misma": she looks at you. "laboratorio": her lab.
import React, { useMemo } from "react";
import { ease, prog, useScene } from "../../../src/engine";
import { Backdrop, Beata, C, CancerCell, CaptionShade, Drop, KitDefs, Lab, Measles, Syringe, TumourSkin, clamp01, lerp, rnd, tumourLayout } from "./kit";

const Z = 9; // how much the micro world is magnified: one micro pixel is 1/9 of a pixel on her chest
const M = { x: 520, y: 1060 }; // the needle's point of contact, in the micro view (where the view starts)
const DIR = { x: Math.sin((35 * Math.PI) / 180), y: -Math.cos((35 * Math.PI) / 180) }; // from the tip back up the syringe
const ANG = -145;
const SYR = 2.6; // the syringe's scale in the micro view
const B0 = { x: 520, y: 1000, s: 1.25 }; // Beata's neck, and her scale
const CHEST: [number, number] = [118, 300]; // where the needle goes in, in Beata's own units
const P = { x: B0.x + CHEST[0] * B0.s, y: B0.y + CHEST[1] * B0.s }; // the same point on screen in the wide view

export const Hook: React.FC = () => {
  const { f, cue } = useScene();
  const k = { iny: cue("inyectó"), propio: cue("propio"), tumor: cue("tumor"), virus: cue("virus"), cult: cue("cultivado"), misma: cue("misma"), lab: cue("laboratorio") };

  // ---- the micro world: a tumour's surface, the target cell's top touching M
  const cells = useMemo(() => {
    const raw = tumourLayout(540, 1560, 700, 250, 5);
    const top = raw.filter((c) => c.y < 1250).sort((a, b) => Math.abs(a.x - M.x) - Math.abs(b.x - M.x))[0];
    const dx = M.x - top.x + 14, dy = M.y - (top.y - top.r);
    return raw.map((c) => ({ ...c, x: c.x + dx, y: c.y + dy, target: c.i === top.i }));
  }, []);

  // the needle: descending from frame -20 (on frame 0 it is mid-way), touching at 40, pressing, piercing on "inyectó"
  const touch = 40;
  const pierce = k.iny;
  const dDown = 260 * (1 - prog(f, -20, touch + 20, ease.inOut));
  const dPress = 34 * prog(f, touch, pierce - touch, ease.in);
  const dIn = 110 * prog(f, pierce, 12, ease.outHard);
  const d = dDown - dPress - dIn; // how far the tip is back from M along the syringe, micro pixels
  const tip = { x: M.x + DIR.x * d, y: M.y + DIR.y * d };
  const press = prog(f, k.iny - 2, 10, ease.outHard) * 0.15 + prog(f, k.tumor - 2, 14, ease.outHard) * 0.3 + prog(f, k.virus, 16, ease.out) * 0.12;

  // the drop: hangs and trembles, then lands on the skin as the needle touches; its viruses wait there
  const land = prog(f, touch - 8, 10, ease.in);
  // the cloud through the hole: 16 viruses, each to a cell near the tip, landing by "propio"
  const near = useMemo(
    () => cells.filter((c) => !c.target && Math.hypot(c.x - M.x, c.y - M.y) < 520).sort((a, b) => Math.hypot(a.x - M.x, a.y - M.y) - Math.hypot(b.x - M.x, b.y - M.y)).slice(0, 8),
    [cells],
  );
  const cloud = Array.from({ length: 16 }, (_, i) => {
    const c = near[i % near.length];
    const a = Math.atan2(M.y - c.y, M.x - c.x) + (rnd(i, 3) - 0.5) * 1.4;
    const tx = c.x + Math.cos(a) * c.r * 0.98, ty = c.y + Math.sin(a) * c.r * 0.98;
    const start = (i < 5 ? pierce : pierce + 6) + i;
    const p = prog(f, start, 34, ease.out);
    const sx = i < 5 ? M.x - 70 + i * 34 : M.x - DIR.x * 40, sy = i < 5 ? M.y - 26 : M.y + 40;
    const x = lerp(sx, tx, p) + Math.sin(f / 6 + i) * 4 * (1 - p), y = lerp(sy, ty, p) + Math.cos(f / 7 + i) * 4 * (1 - p);
    const len = Math.hypot(tx - x, ty - y) || 1;
    return { x, y, p, i, cell: c.i, landAt: start + 30, look: [(tx - x) / len, (ty - y) / len] as [number, number], on: f >= start };
  });

  // ---- the pull-back: from the cells to Beata, between "propio" and "tumor"
  const zs = k.propio - 10, ze = k.tumor + 2;
  const zp = prog(f, zs, ze - zs, ease.inOut);
  const sc = Math.pow(Z, 1 - zp);
  const A = { x: lerp(M.x, P.x, zp), y: lerp(M.y, P.y, zp) };
  const microT = `translate(${A.x.toFixed(2)} ${A.y.toFixed(2)}) scale(${(sc / Z).toFixed(5)}) translate(${-M.x} ${-M.y})`;
  const macroT = `translate(${A.x.toFixed(2)} ${A.y.toFixed(2)}) scale(${sc.toFixed(5)}) translate(${(-P.x).toFixed(2)} ${(-P.y).toFixed(2)})`;
  const microO = 1 - prog(f, zs + (ze - zs) * 0.62, (ze - zs) * 0.38, ease.linear);
  const showMicro = microO > 0;
  const showMacro = f >= zs - 1;

  // ---- the wide view
  const tumorFlash = prog(f, k.tumor, 10, ease.out);
  const glowColor = f < k.tumor ? "#FF3FD5" : "#9BFF5A";
  const glowR = 34 + 6 * Math.sin(f / 9) + (f >= k.tumor ? 30 * (1 - prog(f, k.tumor, 24)) : 0) + (f >= k.virus ? 14 * (1 - prog(f, k.virus, 20)) : 0);
  const flaskK = prog(f, k.cult - 6, 18, ease.out);
  const rightHand: [number, number] = [lerp(-250, -300, flaskK), lerp(700, 330, flaskK)];
  const lookYou = prog(f, k.misma - 6, 10, ease.inOut);
  const look: [number, number] = [lerp(0.55, 0, lookYou), lerp(0.75, 0.05, lookYou)];
  const labK = prog(f, k.lab - 10, 34, ease.out);
  // her injecting arm: shoulder, elbow out to the side, hand on the barrel
  const T = { x: P.x + (DIR.x * d) / Z, y: P.y + (DIR.y * d) / Z };
  const grip = { x: T.x + DIR.x * 700 * (SYR / Z), y: T.y + DIR.y * 700 * (SYR / Z) };
  const shoulder = { x: B0.x + 214 * B0.s, y: B0.y + 50 * B0.s };
  const elbow = { x: shoulder.x + 170, y: grip.y + 40 };

  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <KitDefs />
      <defs>
        {/* the window into the tumour closes from the whole frame to a soft circle early in the pull-back */}
        <radialGradient id="hk-win" gradientUnits="userSpaceOnUse" cx={M.x} cy={M.y} r={lerp(1450, 720, clamp01(zp * 2.5))}>
          <stop offset="0" stopColor="#fff" />
          <stop offset={lerp(0.78, 0.55, clamp01(zp * 2.5))} stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </radialGradient>
        <mask id="hk-window" maskUnits="userSpaceOnUse" x={-3000} y={-3000} width={7000} height={8000}>
          <rect x={-3000} y={-3000} width={7000} height={8000} fill="url(#hk-win)" />
        </mask>
      </defs>

      {/* the wide view: her lab, her, the glow in her chest */}
      {showMacro && (
        <g transform={macroT}>
          <Backdrop f={f} seed={14} cells={0} membrane={false} />
          <Lab f={f} k={labK} />
          <Beata x={B0.x} y={B0.y} s={B0.s} f={f} look={look} rightHand={rightHand} flask={flaskK} glow={{ x: CHEST[0], y: CHEST[1], r: glowR / B0.s, color: glowColor, o: 1 }} />
          {f >= k.tumor && tumorFlash < 1 && <circle cx={P.x} cy={P.y} r={30 + tumorFlash * 260} fill="none" stroke="#C6FF72" strokeWidth={18 * (1 - tumorFlash)} opacity={1 - tumorFlash} />}
        </g>
      )}

      {/* the micro view: a window into the tumour, shrinking into her chest as the view pulls back */}
      {showMicro && (
        <g transform={microT} opacity={microO}>
          <g mask={zp > 0 ? "url(#hk-window)" : undefined}>
            <rect x={-1500} y={-1500} width={4080} height={4920} fill={C.ground} />
            <Backdrop f={f} seed={3} membrane={false} />
            <TumourSkin cx={540} cy={1560} R={760} seed={5} f={f} o={0.9} />
            {cells.map((c) => {
              const mine = cloud.filter((v) => v.cell === c.i);
              const hitAt = mine.length ? Math.min(...mine.map((v) => v.landAt)) : Infinity;
              const ex = c.x - c.r * 0.06, ey = c.y - c.r * 0.12;
              const lx = tip.x - ex, ly = tip.y - ey;
              const ll = Math.hypot(lx, ly) || 1;
              const shock = clamp01(1 - Math.abs(f - pierce - 8) / 18);
              const squash = c.target ? 1 - 0.14 * prog(f, touch, pierce - touch, ease.in) * (1 - prog(f, pierce, 14)) : 1;
              const sink = c.target ? 22 * prog(f, touch, pierce - touch, ease.in) * (1 - prog(f, pierce, 18, ease.out)) : 0;
              return (
                <CancerCell
                  key={c.i}
                  x={c.x}
                  y={c.y + sink}
                  r={c.r}
                  seed={c.seed}
                  f={f}
                  squash={squash}
                  infect={f >= hitAt ? 0.35 * prog(f, hitAt, 30) : 0}
                  flash={c.target ? clamp01(1 - Math.abs(f - pierce) / 8) : 0}
                  face={{ lx: lx / ll, ly: ly / ll, wide: shock, worry: f >= hitAt ? prog(f, hitAt, 12) : 0.3 * prog(f, 10, 30), open: Math.floor(f + c.i * 37) % 170 < 5 ? 0.1 : 1 }}
                />
              );
            })}
            {/* the drop, then its viruses waiting on the skin */}
            {land < 1 && <Drop x={tip.x - 4} y={tip.y + 6} r={62 * (1 - 0.4 * land)} f={f} o={1 - land} stretch={0.4 * land} />}
            {f >= touch - 4 && f < pierce + 8 && (
              <g>
                <circle cx={M.x} cy={M.y} r={40 + 30 * land} fill="#9BFF5A" opacity={0.25 * (1 - prog(f, pierce, 8))} />
                {Array.from({ length: 5 }, (_, i) => (
                  <Measles key={i} x={M.x - 70 + i * 34 + Math.sin(f / 5 + i) * 3} y={M.y - 26 - Math.abs(Math.sin(f / 6 + i)) * 10} r={15} f={f} seed={i + 70} glow={0.5} spikes={10} face="eager" look={[0.4, 0.9]} o={land} />
                ))}
              </g>
            )}
            {/* the skin giving way */}
            {f >= pierce && f < pierce + 22 && <circle cx={M.x} cy={M.y} r={20 + prog(f, pierce, 22) * 170} fill="none" stroke="#FFB0F0" strokeWidth={14 * (1 - prog(f, pierce, 22))} />}
            {cloud.map((v) => (v.on ? <Measles key={v.i} x={v.x} y={v.y} r={24} f={f} seed={v.i + 10} glow={0.7} spikes={12} face="eager" look={v.look} /> : null))}
          </g>
        </g>
      )}

      {/* the syringe and the arm holding it: one object in both views (same geometry, so the pull-back is seamless) */}
      <g transform={macroT}>
        {showMacro && (
          <g>
            <path d={`M ${shoulder.x} ${shoulder.y} Q ${elbow.x + 60} ${elbow.y - 140} ${elbow.x} ${elbow.y} Q ${elbow.x - 40} ${elbow.y + 30} ${grip.x + 30} ${grip.y + 10}`} stroke={C.coat} strokeWidth={118} strokeLinecap="round" fill="none" />
            <path d={`M ${shoulder.x + 30} ${shoulder.y + 20} Q ${elbow.x + 80} ${elbow.y - 130} ${elbow.x + 20} ${elbow.y + 10}`} stroke={C.coatShade} strokeWidth={34} strokeLinecap="round" fill="none" opacity={0.5} />
          </g>
        )}
        <g transform={`translate(${T.x.toFixed(3)} ${T.y.toFixed(3)}) rotate(${ANG}) scale(${(SYR / Z).toFixed(5)})`}>
          <Syringe f={f} fill={1 - press} flow={prog(f, pierce, 6) * (1 - prog(f, k.propio, 20)) + prog(f, k.tumor - 2, 6) * (1 - prog(f, k.tumor + 30, 20))} />
        </g>
        {showMacro && (
          <g>
            <circle cx={grip.x + 18} cy={grip.y + 4} r={50} fill={C.glove} />
            <path d={`M ${grip.x - 14} ${grip.y - 30} Q ${grip.x + 20} ${grip.y - 52} ${grip.x + 52} ${grip.y - 26}`} stroke={C.gloveLit} strokeWidth={15} strokeLinecap="round" fill="none" />
          </g>
        )}
      </g>
      {/* her face sweeps up through the caption band during the pull-back: a shade keeps the words readable */}
      {zp > 0 && zp < 1 && (
        <g opacity={Math.sin(Math.min(1, zp * 1.15) * Math.PI)}>
          <CaptionShade to={600} />
        </g>
      )}
    </svg>
  );
};
