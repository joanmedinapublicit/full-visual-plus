// Scene `alarma`: "Y encima, cada explosión hace saltar la alarma, y las defensas por fin van a por el tumor."
// The whole tumour, faces and all, green cells bursting here and there. "explosión": another one bursts.
// "alarma": red alarm rings pulse out of every burst and the cells panic. "defensas": orange defence cells crawl in
// from the edges, with their label. "tumor": they latch on, and a counter runs from 10 % to 45 % of the tumour.
import React, { useMemo } from "react";
import { arriveEase, countTo, ease, pop, prog, useScene } from "../../../src/engine";
import { Backdrop, C, CancerCell, FONT, KitDefs, Measles, Pill, Source, TCell, TumourSkin, blobD, clamp01, lerp, rnd, tumourLayout } from "./kit";

const TUM = { cx: 540, cy: 950, R: 370, s: 140, seed: 21 };

/** a cell bursting at frame B: a flash, green splatter, copies thrown out */
const Burst: React.FC<{ x: number; y: number; r: number; B: number; f: number; seed: number }> = ({ x, y, r, B, f, seed }) => {
  if (f < B) return null;
  const p = prog(f, B, 30, ease.out);
  return (
    <g>
      <circle cx={x} cy={y} r={r * (1.2 + 0.3 * prog(f, B, 8))} fill="#F4FFD8" opacity={1 - prog(f, B + 1, 7, ease.in)} />
      {Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2 + rnd(i, seed);
        const d = r * 1.1 + p * (120 + rnd(i, seed + 1) * 140);
        const rr = (10 + rnd(i, seed + 2) * 16) * (1 - 0.6 * p);
        return <path key={i} d={blobD(x + Math.cos(a) * d, y + Math.sin(a) * d, rr * 1.4, rr * 0.8, i + seed, f / 60, 0.2, 10, a)} fill={i % 3 ? C.iRim : C.iBodyLit} opacity={1 - prog(f, B + 14, 20)} />;
      })}
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2 + rnd(i, seed + 5);
        const d = r * 0.4 + prog(f, B, 40, arriveEase(40)) * (r * 1.6 + rnd(i, seed + 6) * 60);
        return <Measles key={`v${i}`} x={x + Math.cos(a) * d} y={y + Math.sin(a) * d} r={16} f={f} seed={i + seed} glow={0.6} spikes={10} face="eager" look={[Math.cos(a), Math.sin(a)]} />;
      })}
    </g>
  );
};

export const Alarma: React.FC = () => {
  const { f, cue, endsOn, scene } = useScene();
  const k = { explosion: cue("explosión"), alarma: cue("alarma"), defensas: cue("defensas"), tumor: cue("tumor") };
  const cells = useMemo(() => tumourLayout(TUM.cx, TUM.cy, TUM.R, TUM.s, TUM.seed), []);
  // four infected cells; they burst at the scene's start, on "explosión", on "alarma", and after "defensas"
  const picks = useMemo(() => {
    const inner = cells.filter((c) => c.d < 0.75);
    return [inner[2], inner[Math.floor(inner.length * 0.55)], inner[inner.length - 3], inner[Math.floor(inner.length * 0.3)]];
  }, [cells]);
  const bursts = [scene.from + 10, k.explosion, k.alarma, k.defensas + 14];
  const burstOf = (i: number) => picks.findIndex((p) => p.i === i);

  // the defences: six of them, crawling in from the edges, latching on by "tumor"
  // six of them, three on each side: the caption sits above the tumour and the counter below it
  const SIDES = [Math.PI - 0.55, Math.PI, Math.PI + 0.55, -0.55, 0, 0.55];
  const tcells = SIDES.map((a, i) => {
    const tx = TUM.cx + Math.cos(a) * (TUM.R + 30), ty = TUM.cy + Math.sin(a) * (TUM.R + 30) * 0.95;
    const target = cells.reduce((best, c) => (Math.hypot(c.x - tx, c.y - ty) < Math.hypot(best.x - tx, best.y - ty) ? c : best), cells[0]);
    const sx = TUM.cx + Math.cos(a) * 900, sy = TUM.cy + Math.sin(a) * 700;
    const start = k.defensas - 8 + i * 4;
    const p = prog(f, start, k.tumor - start, ease.out);
    return { x: lerp(sx, tx, p), y: lerp(sy, ty, p), a, p, i, target: target.i, on: f >= start };
  });
  const latched = new Set(tcells.filter((t) => t.p > 0.97).map((t) => t.target));

  const panic = prog(f, k.alarma, 10);
  const cnt = countTo(f, endsOn("tumor", 40), 40, 10, 45);

  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <KitDefs />
      <Backdrop f={f} seed={31} membrane={false} />
      <TumourSkin cx={TUM.cx} cy={TUM.cy} R={TUM.R} seed={TUM.seed} f={f} />
      {cells.map((c) => {
        const b = burstOf(c.i);
        if (b >= 0 && f >= bursts[b]) return null;
        const lx = Math.cos(f / 23 + c.i), ly = Math.sin(f / 31 + c.i);
        const near = picks.some((p, j) => f >= bursts[j] && Math.hypot(p.x - c.x, p.y - c.y) < 260);
        return (
          <CancerCell
            key={c.i}
            x={c.x + (latched.has(c.i) ? Math.sin(f * 1.3) * 3 : 0)}
            y={c.y}
            r={c.r}
            seed={c.seed}
            f={f}
            infect={b >= 0 ? clamp01(0.75 + 0.25 * prog(f, bursts[b] - 20, 20)) : near ? 0.25 : 0}
            swell={b >= 0 ? 1 + 0.15 * prog(f, bursts[b] - 8, 8, ease.in) : 1}
            flash={latched.has(c.i) ? 0.6 : 0}
            face={{ lx, ly, wide: Math.max(panic, near ? 0.5 : 0), worry: 0.4 + 0.6 * panic, open: Math.floor(f + c.i * 41) % 160 < 5 ? 0.1 : 1 }}
          />
        );
      })}
      {picks.map((p, j) => (
        <Burst key={j} x={p.x} y={p.y} r={p.r} B={bursts[j]} f={f} seed={j * 10 + 3} />
      ))}
      {/* the alarm: red rings out of every burst, from "alarma" on */}
      {picks.map((p, j) => {
        const from = Math.max(bursts[j], k.alarma);
        if (f < from) return null;
        return [0, 1, 2].map((w) => {
          const q = ((f - from + w * 12) % 36) / 36;
          return <circle key={`${j}-${w}`} cx={p.x} cy={p.y} r={40 + q * 260} fill="none" stroke={C.alarm} strokeWidth={14 * (1 - q)} opacity={(1 - q) * prog(f, from, 6)} />;
        });
      })}
      {f >= k.alarma && (
        <g style={{ ...pop(f, k.alarma), transformOrigin: "250px 600px" }}>
          <Pill x={250} y={600} text="¡Alarma!" color={C.alarm} size={44} />
        </g>
      )}
      {tcells.map((t) => (t.on ? <TCell key={t.i} x={t.x} y={t.y} r={46} seed={t.i + 7} f={f} rot={t.a + Math.PI} reach={t.p > 0.9 ? 0.4 : 0} /> : null))}
      {f >= k.defensas && (
        <g style={{ ...pop(f, k.defensas), transformOrigin: "830px 600px" }}>
          <Pill x={830} y={600} text="Defensas" color={C.pillOrange} size={44} />
        </g>
      )}
      {/* the counter: defences inside the tumour */}
      {f >= endsOn("tumor", 40) - 6 && (
        <g opacity={prog(f, endsOn("tumor", 40) - 6, 8)}>
          <text x={540} y={1552} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={84} fill={C.tLit}>
            {Math.round(cnt)} %
          </text>
          <text x={540} y={1470} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={36} fill="#fff">
            Defensas dentro del tumor
          </text>
          <Source x={540} y={1598} text="Forčić et al., Vaccines (2024)" />
        </g>
      )}
    </svg>
  );
};
