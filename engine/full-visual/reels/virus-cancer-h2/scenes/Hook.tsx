// Opening 2: "El sarampión, ese del que te vacunaron de pequeño, le ayudó a una científica a encoger su propio tumor."
// Frame 0: one huge measles virus, turning, already dropping towards the tumour waiting below. "sarampión": its
// label. "vacunaron": a childhood vaccine vial beside it. "científica": her gloved hand and syringe aimed at the
// tumour. "encoger": the virus dives in, the cells go green and the tumour shrinks.
import React, { useMemo } from "react";
import { arriveEase, ease, pop, prog, useScene } from "../../../src/engine";
import { Backdrop, C, CancerCell, Halo, KitDefs, Measles, Pill, SyringeRig, TumourSkin, Vial, clamp01, lerp, tumourLayout } from "../../virus-cancer/scenes/kit";

const TUM = { cx: 540, cy: 1520, R: 500, s: 150, seed: 11 };

export const HookH2: React.FC = () => {
  const { f, cue } = useScene();
  const k = { sar: cue("sarampión"), vac: cue("vacunaron"), peq: cue("pequeño"), cie: cue("científica"), enc: cue("encoger"), tumor: cue("tumor") };
  const cells = useMemo(() => tumourLayout(TUM.cx, TUM.cy, TUM.R, TUM.s, TUM.seed), []);

  // the big virus: falling since frame -22 (on frame 0 it is mid-air, blurred), it lands on the tumour on
  // "sarampión" and squashes; aside on "vacunaron"; dives in on "encoger"
  const land = k.sar + 4;
  const fall = prog(f, -22, land + 22, ease.linear);
  const aside = prog(f, k.vac - 2, 16, ease.inOut);
  const dive = prog(f, k.enc - 6, 16, ease.in);
  const sq = f >= land ? Math.sin(Math.min(1, (f - land) / 16) * Math.PI) * 0.16 * (1 - prog(f, land, 22)) : 0;
  const vx = lerp(540, 650, aside) + lerp(0, -110, dive);
  const hops = [0, 26, 46, 62].map((d) => land + d);
  const hopY = f > land && f < hops[3] ? (() => {
    const i = hops.findIndex((h, j) => f >= h && f < hops[j + 1]);
    const span = hops[i + 1] - hops[i];
    return -Math.sin(((f - hops[i]) / span) * Math.PI) * [90, 40, 16][i];
  })() : 0;
  const vy = lerp(-260, 820, fall) + lerp(0, 640, dive) + hopY + (f > hops[3] ? Math.sin((f - hops[3]) / 14) * 6 : 0);
  const vr = 200 * lerp(1, 0.3, dive);
  const ring = prog(f, land, 34, ease.out);
  const hit = k.enc + 10;
  const shrink = prog(f, hit, k.tumor + 10 - hit, ease.inOut);
  const sc = 1 - 0.3 * shrink;
  const green = prog(f, hit, 26, ease.out);

  const hand = prog(f, k.cie - 4, 16, arriveEase(16));
  const press = prog(f, k.enc, 14, ease.outHard);

  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <KitDefs />
      <Backdrop f={f} seed={8} membrane={false} />
      <g transform={`translate(${TUM.cx} ${TUM.cy}) scale(${sc.toFixed(4)}) translate(${-TUM.cx} ${-TUM.cy})`}>
        <TumourSkin cx={TUM.cx} cy={TUM.cy} R={TUM.R} seed={TUM.seed} f={f} />
        {cells.map((c) => {
          const d = Math.hypot(c.x - 430, c.y - 1300);
          const dl = Math.hypot(c.x - 540, c.y - 1035);
          const w = [0, 1, 2].reduce((acc, j) => {
            const at = [land, land + 26, land + 46][j];
            return acc + (f >= at ? Math.exp(-(((dl - (f - at) * 30) / 70) ** 2)) * Math.max(0, 1 - (f - at) / 36) * [24, 12, 6][j] : 0);
          }, 0);
          return <CancerCell key={c.i} x={c.x} y={c.y + w} r={c.r} seed={c.seed} f={f} infect={clamp01(green * 1.6 - d / 700) * 0.85} flash={clamp01(1 - Math.abs(f - hit - d / 30) / 8) + clamp01(1 - Math.abs(f - land - dl / 30) / 6) * 0.6} />;
        })}
      </g>
      <Halo id="h2-hit" x={430} y={1300} r={420} color="#9BFF5A" o={clamp01(1 - Math.abs(f - hit) / 20)} />
      {/* the vial, on "vacunaron"; it gives way to the hand on "científica" */}
      {f >= k.vac - 2 && (
        <g opacity={1 - prog(f, k.cie, 10)}>
          <g style={{ ...pop(f, k.vac, { dur: 10 }), transformOrigin: "230px 860px" }}>
            <Vial x={230} y={860} s={1.15} />
            {Array.from({ length: 6 }, (_, i) => {
              const p = prog(f, k.peq + i * 3, 10, ease.back);
              const a = f / 18 + i * 1.05;
              return p > 0 ? <Measles key={i} x={230 + Math.cos(a) * 34} y={940 + Math.sin(a) * 30} r={11 * p} f={f} seed={i + 40} glow={0.6} spikes={10} /> : null;
            })}
            <Pill x={230} y={1080} text="Vacuna infantil" color={C.pillPurple} size={36} />
          </g>
        </g>
      )}
      {f >= land && ring < 1 && <circle cx={540} cy={1035} r={60 + ring * 640} fill="none" stroke="#C6FF72" strokeWidth={26 * (1 - ring)} opacity={0.8 * (1 - ring)} />}
      {dive < 1 && (
        <g
          transform={`translate(${vx.toFixed(1)} ${(vy + vr).toFixed(1)}) scale(${(1 + sq).toFixed(4)} ${(1 - sq).toFixed(4)}) translate(${(-vx).toFixed(1)} ${(-vy - vr).toFixed(1)})`}
          style={{ filter: fall < 1 ? "blur(5px)" : undefined }}
        >
          <Measles x={vx} y={vy} r={vr} f={f} seed={2} rot={f * 0.025} glow={1} spikes={20} />
        </g>
      )}
      {f >= k.sar && (
        <g opacity={1 - prog(f, k.cie - 4, 8)}>
          <g style={{ ...pop(f, k.sar), transformOrigin: "800px 1110px" }}>
            <Pill x={lerp(760, 860, aside)} y={1110} text="Sarampión" color={C.pillGreen} size={40} />
          </g>
        </g>
      )}
      {hand > 0 && <SyringeRig f={f} tipX={lerp(920, 790, hand)} tipY={lerp(900, 1130, hand)} hand={hand} fill={1 - 0.5 * press} flow={press * (1 - prog(f, k.enc + 30, 20))} />}
    </svg>
  );
};
