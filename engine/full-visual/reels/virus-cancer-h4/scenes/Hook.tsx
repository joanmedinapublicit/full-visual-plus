// Opening 4: "El cáncer de esta viróloga volvía en menos de 2 años, hasta que lo atacó con sus propios virus."
// Frame 0: the tumour sprouting, cells budding out from the middle. A year tag reads 2016; on "volvía" it is cut
// back and grows again as 2018; on "2" again, 2020. "atacó": a flood of green viruses. "virus": the cells they
// touched turn green and the first one bursts.
import React, { useMemo } from "react";
import { arriveEase, ease, prog, useScene } from "../../../src/engine";
import { Backdrop, C, CancerCell, Halo, KitDefs, Measles, Pill, TumourSkin, clamp01, lerp, rnd, tumourLayout } from "../../virus-cancer/scenes/kit";

const TUM = { cx: 540, cy: 1190, R: 580, s: 156, seed: 17 };

/** how grown the tumour is (0 nothing, 1 whole): it grows from frame -30; at each cut it collapses in 8 frames to
 *  a stub and grows back until the next cut */
function growth(f: number, cuts: number[]) {
  const starts = [-14, ...cuts];
  const seg = (i: number, at: number): number => {
    const from = i === 0 ? 0.55 : 0.12; // on frame 0 it is already half grown, and growing
    const s0 = starts[i] + (i === 0 ? 0 : 8);
    const next = starts[i + 1] ?? Infinity;
    const dur = next === Infinity ? 50 : next - s0 - 4; // it keeps growing right up to the next cut
    if (i > 0 && at < s0) {
      const was = seg(i - 1, starts[i]);
      return was - (was - from) * prog(at, starts[i], 8, ease.in);
    }
    return from + (1 - from) * prog(at, s0, Math.max(6, dur), (x) => 1 - (1 - x) ** 1.6);
  };
  let i = 0;
  while (i + 1 < starts.length && f >= starts[i + 1]) i++;
  return seg(i, f);
}

export const HookH4: React.FC = () => {
  const { f, cue } = useScene();
  const k = { cancer: cue("cáncer"), volvia: cue("volvía"), dos: cue("2"), ataco: cue("atacó"), virus: cue("virus") };
  const cells = useMemo(() => tumourLayout(TUM.cx, TUM.cy, TUM.R, TUM.s, TUM.seed).sort((a, b) => a.d - b.d), []);
  const g = growth(f, [k.volvia, k.dos]);
  const year = f < k.volvia + 4 ? "2016" : f < k.dos + 4 ? "2018" : "2020";
  const flip = Math.max(prog(f, k.volvia + 4, 8, ease.out) * (f < k.dos ? 1 : 0), prog(f, k.dos + 4, 8, ease.out));

  // the flood on "atacó": 30 viruses from the top and the sides, each to a cell
  const targets = cells.slice(0, 18);
  const flood = Array.from({ length: 30 }, (_, i) => {
    const c = targets[i % targets.length];
    const a = rnd(i, 3) * Math.PI * 2;
    const tx = c.x + Math.cos(a) * c.r * 0.95, ty = c.y + Math.sin(a) * c.r * 0.95;
    const side = i % 3;
    const sx = side === 0 ? rnd(i, 4) * 1080 : side === 1 ? -120 : 1200;
    const sy = side === 0 ? 420 : 700 + rnd(i, 5) * 900;
    const p = prog(f, k.ataco - 10 + (i % 8) * 2, 30, arriveEase(30));
    return { x: lerp(sx, tx, p), y: lerp(sy, ty, p), r: 22 + rnd(i, 6) * 12, p, i, cell: c.i };
  });
  const hitCells = new Set(targets.map((c) => c.i));
  const greenK = prog(f, k.virus - 34, 34, ease.inOut);
  const burstCell = targets[2];
  const B = k.virus;

  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <KitDefs />
      <Backdrop f={f} seed={12} membrane={false} />
      <TumourSkin cx={TUM.cx} cy={TUM.cy} R={TUM.R * (0.25 + 0.75 * g)} seed={TUM.seed} f={f} o={clamp01(g * 3)} />
      {cells.map((c) => {
        const s = clamp01((g * 1.15 - c.d) * 5);
        if (s <= 0.02) return null;
        if (c.i === burstCell.i && f >= B) return null;
        // a budding cell comes out of its neighbour towards the centre, not from nowhere
        const pull = 1 - s;
        const x = lerp(c.x, TUM.cx + (c.x - TUM.cx) * 0.8, pull), y = lerp(c.y, TUM.cy + (c.y - TUM.cy) * 0.8, pull);
        return <CancerCell key={c.i} x={x} y={y} r={c.r * (0.35 + 0.65 * s)} seed={c.seed} f={f} infect={hitCells.has(c.i) ? greenK * 0.85 : 0} />;
      })}
      {f >= B && (
        <g>
          <circle cx={burstCell.x} cy={burstCell.y} r={60 + prog(f, B, 20) * 360} fill="#F6FFE0" opacity={0.85 * (1 - prog(f, B, 20, ease.out))} />
          {Array.from({ length: 8 }, (_, i) => {
            const p = prog(f, B, 30, ease.out);
            const a = (i / 8) * Math.PI * 2 + 0.4;
            const d = burstCell.r + p * 220;
            return <circle key={i} cx={burstCell.x + Math.cos(a) * d} cy={burstCell.y + Math.sin(a) * d} r={22 * (1 - p)} fill={C.iRim} opacity={1 - p} />;
          })}
        </g>
      )}
      <Halo id="h4-flood" x={TUM.cx} y={TUM.cy} r={600} color="#9BFF5A" o={0.6 * prog(f, k.ataco + 10, 20) * (1 - prog(f, k.virus + 20, 30))} />
      {flood.map((v) =>
        v.p > 0 ? (
          <g key={v.i} style={{ filter: v.p < 0.85 ? `blur(${(5 * (1 - v.p)).toFixed(1)}px)` : undefined }}>
            <Measles x={v.x} y={v.y} r={v.r} f={f} seed={v.i} glow={0.8} spikes={12} />
          </g>
        ) : null,
      )}
      {/* the year tag rolls on each return */}
      <g transform={`translate(540 640) scale(${(1 + 0.12 * Math.sin(flip * Math.PI)).toFixed(3)})`}>
        <Pill x={0} y={0} text={year} color={C.pillPink} size={56} />
      </g>
    </svg>
  );
};
