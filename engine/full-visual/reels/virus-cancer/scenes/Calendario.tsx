// Scene `calendario`: "Así que, con sus médicos vigilando, se inyectó sarampión cada 3 o 4 días durante 3 semanas.
// Y luego cambió a otro virus, para que su cuerpo no aprendiera a frenar el primero."
// A three-week calendar. "médicos": two doctors lean in over it. "sarampión": the first syringe lands on day 1, and
// the measles virus takes its place below. Then a syringe every 3 or 4 days, the seventh on "semanas".
// "cambió": an arrow. "virus": the second virus (VSV) arrives. "cuerpo": antibodies appear. "frenar": they swarm
// the measles virus. "primero": it greys out, blocked; the new one carries on.
import React from "react";
import { ease, pop, prog, useScene } from "../../../src/engine";
import { Antibody, Backdrop, C, Doctor, FONT, KitDefs, Measles, Pill, VSV, lerp, rnd } from "./kit";

const TILE = { w: 104, h: 96, gap: 12, x0: 140, y0: 960 };
const DAYS = [0, 3, 7, 10, 14, 17, 20]; // seven shots every 3 or 4 days over 3 weeks (days 1, 4, 8, 11, 15, 18, 21)
const tileAt = (i: number) => ({ x: TILE.x0 + (i % 7) * (TILE.w + TILE.gap), y: TILE.y0 + Math.floor(i / 7) * (TILE.h + TILE.gap) });
const MV = { x: 320, y: 1410 };
const VV = { x: 770, y: 1410 };

export const Calendario: React.FC = () => {
  const { f, cue } = useScene();
  const k = { medicos: cue("médicos"), sar: cue("sarampión"), semanas: cue("semanas"), cambio: cue("cambió"), virus: cue("virus"), cuerpo: cue("cuerpo"), frenar: cue("frenar"), primero: cue("primero") };
  const shotAt = (j: number) => (j === 0 ? k.sar : Math.round(lerp(k.sar + 14, k.semanas, (j - 1) / 5)));
  const docs = prog(f, k.medicos - 4, 14, ease.out);
  const blocked = prog(f, k.frenar - 6, 14, ease.inOut);
  const grey = prog(f, k.primero, 12);
  const vsv = prog(f, k.virus - 6, 16, ease.out);

  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <KitDefs />
      <Backdrop f={f} seed={41} cells={8} membrane={false} />

      {/* her doctors, watching over the calendar */}
      {docs > 0 && (
        <g opacity={Math.min(1, docs * 2)}>
          <Doctor x={175} y={lerp(1000, 830, docs)} s={0.36} f={f} look={[0.6, 0.8]} />
          <Doctor x={905} y={lerp(1000, 830, docs)} s={0.36} f={f} skin="#F2C3A0" hair="#C8923E" scrubs="#3A6BF0" look={[-0.6, 0.8]} long />
        </g>
      )}

      {/* three weeks */}
      {Array.from({ length: 21 }, (_, i) => {
        const p = tileAt(i);
        const j = DAYS.indexOf(i);
        const shot = j >= 0 ? prog(f, shotAt(j), 10, ease.back) : 0;
        return (
          <g key={i}>
            <rect x={p.x} y={p.y} width={TILE.w} height={TILE.h} rx={18} fill={j >= 0 && shot > 0 ? "#24502E" : "#2A1554"} stroke={j >= 0 && shot > 0 ? "#8CFF5A" : "#3D2670"} strokeWidth={4} />
            <text x={p.x + 14} y={p.y + 36} fontFamily={FONT} fontWeight={700} fontSize={32} fill="#ADA2D0" opacity={0.8}>
              {i + 1}
            </text>
            {shot > 0 && (
              <g transform={`translate(${p.x + TILE.w * 0.6} ${p.y + TILE.h * 0.6}) scale(${shot})`}>
                <circle r={34} fill="#8CFF5A" opacity={0.18} />
                <Measles x={0} y={0} r={20} f={f} seed={j + 30} glow={0} spikes={10} face="eager" look={[0, 1]} />
              </g>
            )}
          </g>
        );
      })}
      {/* the rhythm: an arc from each shot to the next, 3 or 4 days on */}
      {DAYS.slice(1).map((d, j) => {
        const a = tileAt(DAYS[j]), b = tileAt(d);
        if (Math.floor(DAYS[j] / 7) !== Math.floor(d / 7)) return null;
        const p = prog(f, shotAt(j + 1) - 8, 10, ease.inOut);
        if (p <= 0) return null;
        const x1 = a.x + TILE.w / 2, x2 = b.x + TILE.w / 2, y = a.y - 4;
        return <path key={j} d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y - 46} ${x2} ${y}`} stroke="#8CFF5A" strokeWidth={6} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
      })}

      {/* the two viruses */}
      {f >= k.sar && (
        <g style={{ ...pop(f, k.sar), transformOrigin: `${MV.x}px ${MV.y}px`, filter: grey > 0 ? `grayscale(${grey.toFixed(2)})` : undefined }} opacity={1 - 0.45 * grey}>
          <Measles x={MV.x + (blocked > 0 ? 0 : Math.sin(f / 9) * 6)} y={MV.y + (blocked > 0 ? 0 : Math.cos(f / 11) * 6)} r={78} f={f} seed={3} face={blocked > 0.5 ? "grumpy" : "eager"} look={[1, 0]} />
          <Pill x={MV.x} y={MV.y + 150} text="Sarampión" color={C.pillGreen} size={38} />
        </g>
      )}
      {f >= k.cambio - 4 && (
        <path d={`M ${MV.x + 130} ${MV.y} L ${VV.x - 150} ${VV.y}`} stroke="#fff" strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(f, k.cambio - 4, 12, ease.inOut)} />
      )}
      {prog(f, k.cambio + 8, 4) > 0 && <path d={`M ${VV.x - 176} ${VV.y - 24} L ${VV.x - 150} ${VV.y} L ${VV.x - 176} ${VV.y + 24}`} stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={prog(f, k.cambio + 8, 4)} />}
      {vsv > 0 && (
        <g transform={`translate(${(1 - vsv) * 400} ${f >= k.primero ? -Math.abs(Math.sin((f - k.primero) / 6)) * 18 * (1 - prog(f, k.primero + 20, 30)) : 0})`} opacity={Math.min(1, vsv * 2)}>
          <VSV x={VV.x} y={VV.y} len={190} f={f} rot={-8} />
          <Pill x={VV.x} y={VV.y + 150} text="Otro virus: VSV" color={C.pillBlue} size={38} />
        </g>
      )}
      {/* her body's antibodies, which learn to stop the first virus */}
      {Array.from({ length: 10 }, (_, i) => {
        const at = k.cuerpo + i * 2;
        if (f < at) return null;
        const a = (i / 10) * Math.PI * 2;
        const sx = MV.x + (rnd(i, 3) - 0.5) * 420, sy = 1660 + rnd(i, 4) * 60;
        const tx = MV.x + Math.cos(a) * 112, ty = MV.y + Math.sin(a) * 112;
        const fx = lerp(sx, lerp(MV.x + (rnd(i, 5) - 0.5) * 300, tx, blocked), prog(f, at, 20, ease.out));
        const fy = lerp(sy, lerp(1520 + rnd(i, 6) * 40, ty, blocked), prog(f, at, 20, ease.out));
        return <Antibody key={i} x={fx} y={fy} s={1.4} rot={blocked > 0.5 ? (a * 180) / Math.PI + 90 : Math.sin(f / 8 + i) * 20} o={prog(f, at, 6)} />;
      })}
    </svg>
  );
};
