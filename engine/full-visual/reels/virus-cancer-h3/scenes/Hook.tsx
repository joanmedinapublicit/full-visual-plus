// Opening 3: "Al sarampión le chiflan las células del cáncer de mama, y una viróloga lo usó contra el suyo."
// Frame 0: a swarm of measles viruses already diving at a wall of cancer cells that fills the lower frame.
// "chiflan": they latch on and hearts pop out. "cáncer": the wall's label. "viróloga": her gloved hand and syringe.
// "usó": the needle goes in. "suyo": the plunger, a new green cloud, the cells turning green.
import React, { useMemo } from "react";
import { arriveEase, ease, pop, prog, useScene } from "../../../src/engine";
import { Backdrop, C, CancerCell, Halo, Heart, KitDefs, Measles, Pill, SyringeRig, TumourSkin, clamp01, lerp, rnd, tumourLayout } from "../../virus-cancer/scenes/kit";

const WALL = { cx: 540, cy: 1560, R: 700, s: 196, seed: 13 };
const TIP = { x: 640, y: 1240 };

export const HookH3: React.FC = () => {
  const { f, cue } = useScene();
  const k = { sar: cue("sarampión"), chi: cue("chiflan"), cancer: cue("cáncer"), viro: cue("viróloga"), uso: cue("usó"), suyo: cue("suyo") };
  const cells = useMemo(() => tumourLayout(WALL.cx, WALL.cy, WALL.R, WALL.s, WALL.seed), []);
  const top = useMemo(() => cells.filter((c) => c.y < 1250 && c.x > 40 && c.x < 1040).slice(0, 9), [cells]);

  // the swarm: 16 viruses aimed at the rims of the top row, landing through the first second up to "chiflan";
  // then a second wave of 8 keeps landing until "viróloga", so the wall is never still
  const swarm = Array.from({ length: 24 }, (_, i) => {
    const c = top[i % top.length];
    const a = -Math.PI / 2 + (rnd(i, 2) - 0.5) * 1.6;
    const r = 38 + rnd(i, 3) * 18;
    const tx = c.x + Math.cos(a) * (c.r + r * 0.7), ty = c.y + Math.sin(a) * (c.r + r * 0.7);
    const sx = tx + (rnd(i, 4) - 0.5) * 500, sy = 260 + rnd(i, 5) * 260;
    // they keep arriving through the first second, the last of them on "chiflan"
    const land = i < 16 ? Math.round(lerp(14, k.chi - 2, ((i * 7) % 16) / 15)) : Math.round(lerp(k.chi + 24, k.viro - 6, (((i - 16) * 3) % 8) / 7));
    const start = land - 44;
    const p = prog(f, start, land - start, ease.out);
    const wob = Math.sin(f / 7 + i) * 10 * (1 - p);
    return { x: lerp(sx, tx, p) + wob, y: lerp(sy, ty, p), r, i, p, land };
  });

  const hand = prog(f, k.viro - 4, 16, arriveEase(16));
  const stab = prog(f, k.uso - 4, 10, ease.out);
  const press = prog(f, k.suyo - 2, 14, ease.outHard);
  const tipX = lerp(lerp(980, 800, hand), TIP.x, stab), tipY = lerp(lerp(860, 1030, hand), TIP.y, stab);
  const cloud = Array.from({ length: 22 }, (_, i) => {
    const a = rnd(i, 21) * Math.PI * 2;
    const d = 80 + rnd(i, 22) * 300;
    const p = prog(f, k.suyo + Math.floor(i * 0.5), 28, arriveEase(28));
    return { x: TIP.x + Math.cos(a) * d * p, y: TIP.y + Math.sin(a) * d * p * 0.7 + 60 * p, r: 16 + rnd(i, 23) * 10, o: prog(f, k.suyo, 3), i };
  });
  const greenK = prog(f, k.suyo + 6, 40, ease.inOut);

  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <KitDefs />
      <Backdrop f={f} seed={9} membrane={false} />
      <TumourSkin cx={WALL.cx} cy={WALL.cy} R={WALL.R} seed={WALL.seed} f={f} />
      {cells.map((c) => {
        const d = Math.hypot(c.x - TIP.x, c.y - TIP.y);
        const nudge = swarm.some((v) => top[v.i % top.length]?.i === c.i && f >= v.land && f < v.land + 10) ? Math.sin((f % 10) * 0.6) * 5 : 0;
        return <CancerCell key={c.i} x={c.x} y={c.y + nudge} r={c.r} seed={c.seed} f={f} infect={clamp01(greenK * 1.5 - d / 500) * 0.8} flash={clamp01(1 - Math.abs(f - k.cancer - 4) / 12) * 0.7} />;
      })}
      <Halo id="h3-tip" x={TIP.x} y={TIP.y} r={260} color="#9BFF5A" o={press * (1 - prog(f, k.suyo + 40, 30))} />
      {swarm.map((v) => (
        <g key={v.i} style={{ filter: v.p < 0.9 ? `blur(${(4 * (1 - v.p)).toFixed(1)}px)` : undefined }}>
          <Measles x={v.x} y={v.y} r={v.r} f={f} seed={v.i} glow={0.7} spikes={14} />
        </g>
      ))}
      {/* hearts: a virus that has landed is in love */}
      {swarm.map((v) => {
        const at = Math.max(v.land, k.chi) + (v.i % 4) * 3;
        const p = prog(f, at, 40, ease.out);
        if (f < at || p >= 1) return null;
        return <Heart key={`h${v.i}`} x={v.x + 30} y={v.y - v.r - 30 - 90 * p} s={0.9 + 0.8 * prog(f, at, 8, ease.back)} o={1 - prog(f, at + 26, 14)} />;
      })}
      {cloud.map((v) => (
        <Measles key={`c${v.i}`} x={v.x} y={v.y} r={v.r} f={f} seed={v.i + 30} o={v.o} glow={0.8} spikes={12} />
      ))}
      {f >= k.sar && (
        <g opacity={1 - prog(f, k.viro - 6, 8)}>
          <g style={{ ...pop(f, k.sar), transformOrigin: "300px 640px" }}>
            <Pill x={300} y={640} text="Sarampión" color={C.pillGreen} size={40} />
          </g>
        </g>
      )}
      {f >= k.cancer && (
        <g style={{ ...pop(f, k.cancer), transformOrigin: "540px 1590px" }}>
          <Pill x={540} y={1590} text="Cáncer de mama" color={C.pillBlue} size={42} />
        </g>
      )}
      {hand > 0 && <SyringeRig f={f} tipX={tipX} tipY={tipY} hand={hand} fill={1 - 0.5 * press} flow={press * (1 - prog(f, k.suyo + 30, 20))} />}
    </svg>
  );
};
