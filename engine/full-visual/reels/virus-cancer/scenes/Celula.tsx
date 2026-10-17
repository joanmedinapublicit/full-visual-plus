// Plan scenes 3 and 4, one cell all the way through (one scene: the same cell never leaves the frame).
// 3 "Lo curioso es que las células de ese cáncer están llenas de puertas que usa el sarampión para colarse."
//   One cell of that tumour, huge. "puertas": doorways sprout all round its skin (CD46 pink, nectin-4 gold).
//   "sarampión": a measles virus floats down to it. "colarse": it docks on a door and sinks through the skin.
// 4 "Ya dentro, se copia hasta que la célula revienta como una palomita, y las copias saltan a la siguiente."
//   "copia": 2, 4, 8... copies, the cell turning green and swelling. "revienta": it bursts with a flash.
//   "palomita": what is left is a popcorn. "saltan": the copies fly to the cells around. "siguiente": one gets in.
import React, { useMemo } from "react";
import { arriveEase, ease, pop, prog, useScene } from "../../../src/engine";
import { Backdrop, C, CancerCell, Halo, KitDefs, Measles, Pill, blobD, clamp01, lerp, rnd, wob } from "./kit";

const CELL = { x: 540, y: 1060, r: 350, seed: 7 };
const NEIGH = [
  { x: -40, y: 700, r: 250, seed: 21 },
  { x: 1120, y: 860, r: 240, seed: 22 },
  { x: 30, y: 1660, r: 260, seed: 23 },
  { x: 1070, y: 1700, r: 250, seed: 24 },
];
const NDOORS = 16;
const NC = 28; // copies

/** where door i sits on a cell's skin at time t, and its outward angle */
const doorAt = (c: { x: number; y: number; r: number; seed: number }, i: number, t: number) => {
  const a = (i / NDOORS) * Math.PI * 2 + c.seed * 0.3;
  const rr = c.r * wob(a, c.seed, t, 0.06) * 0.97;
  return { x: c.x + Math.cos(a) * rr, y: c.y + Math.sin(a) * rr, a };
};
const nearestDoor = (target: number, gold: boolean | null) => {
  let best = 0, bd = 9;
  for (let i = 0; i < NDOORS; i++) {
    if (gold !== null && (i % 3 === 1) !== gold) continue;
    const a = (i / NDOORS) * Math.PI * 2 + CELL.seed * 0.3;
    const d = Math.abs(Math.atan2(Math.sin(a - target), Math.cos(a - target)));
    if (d < bd) { bd = d; best = i; }
  }
  return best;
};

// the popcorn the burst cell becomes: puffs in units of the cell radius
const PUFFS: [number, number, number][] = [
  [0, 0.05, 0.46], [-0.4, -0.14, 0.38], [0.4, -0.18, 0.4], [-0.24, 0.32, 0.38], [0.28, 0.34, 0.36],
  [0.02, -0.5, 0.36], [-0.58, 0.18, 0.27], [0.6, 0.12, 0.28], [-0.12, 0.62, 0.24],
];

export const Celula: React.FC = () => {
  const { f, cue, endsOn, scene } = useScene();
  const t = f / 60;
  const k = {
    celulas: cue("células"), cancer: cue("cáncer"), puertas: cue("puertas"), sarampion: cue("sarampión"), colarse: cue("colarse"),
    dentro: cue("dentro"), copia: cue("copia"), revienta: cue("revienta"), palomita: cue("palomita"), saltan: cue("saltan"), siguiente: cue("siguiente"),
  };

  // ---- the cell comes forward out of its tumour, pushing its neighbours aside, until "células"
  const fwd = prog(f, scene.from, k.celulas + 14 - scene.from, ease.inOut);
  const cs = lerp(0.7, 1, fwd);

  // ---- part 3: the doors, and the virus coming in
  // the doors sprout all through "están llenas de", the last of them on "puertas"
  const doorsDur = Math.max(34, cue("puertas") - cue("están"));
  const doorsK = prog(f, endsOn("puertas", doorsDur), doorsDur, ease.inOut);
  const topDoor = useMemo(() => nearestDoor(-Math.PI / 2 + 0.25, null), []);
  const pinkDoor = useMemo(() => nearestDoor(Math.PI * 0.95, false), []);
  const goldDoor = useMemo(() => nearestDoor(0.15, true), []);
  const dock = doorAt(CELL, topDoor, t);
  const VR = 58;
  const dockX = dock.x + Math.cos(dock.a) * (VR + 48), dockY = dock.y + Math.sin(dock.a) * (VR + 48);
  const inside = { x: CELL.x + 40, y: CELL.y - 120 };
  const fall = prog(f, k.sarampion - 6, Math.max(12, k.colarse - 4 - (k.sarampion - 6)), arriveEase(30));
  const sink = prog(f, k.colarse, 22, ease.inOut);
  let vx = lerp(dockX + 70, dockX, fall) + Math.sin(t * 2) * 6 * (1 - fall);
  let vy = lerp(560, dockY, fall);
  vx = lerp(vx, inside.x, sink);
  vy = lerp(vy, inside.y, sink);
  const vIn = f >= k.sarampion - 6;
  // how far through the skin the virus is: 0 outside, 1 inside
  const through = clamp01(sink * 1.6);

  // ---- part 4: copies, swelling, the burst
  const B = k.revienta;
  const build = prog(f, k.copia - 4, B - (k.copia - 4), ease.linear);
  const infect = build;
  const swell = 1 + 0.14 * build + 0.1 * prog(f, B - 5, 5, ease.in) + (f < B ? Math.sin(f * 1.7) * 0.012 * build : 0);
  const burst = f >= B;
  const copies = f < k.copia - 4 ? 1 : Math.min(NC, 2 ** (1 + Math.floor((f - (k.copia - 4)) / 8)));
  const S = k.saltan;
  const neighK = prog(f, S - 8, 14, ease.out);

  const cellPath = blobD(CELL.x, CELL.y, CELL.r * swell * 0.84, CELL.r * swell * 0.84, CELL.seed, t, 0.06 + 0.06 * build, 30);

  const copyPos = (j: number) => {
    const d = CELL.r * 0.6 * Math.sqrt((j + 0.5) / NC);
    const a = j * 2.39996 + 0.4;
    return { x: CELL.x + Math.cos(a) * d + Math.sin(t * 2 + j) * 6, y: CELL.y + Math.sin(a) * d + Math.cos(t * 1.7 + j) * 6 };
  };

  // targets for the jump: rims of the four neighbours (copy 0 goes into the right one: "siguiente")
  const jump = (j: number) => {
    const n = NEIGH[j === 0 ? 1 : j % 4];
    const a = Math.atan2(CELL.y - n.y, CELL.x - n.x) + (rnd(j, 3) - 0.5) * 1.1;
    const rr = j === 0 ? 0 : n.r * 1.02 + 30 + rnd(j, 4) * 40;
    return { x: n.x + Math.cos(a) * rr + (j === 0 ? -40 : 0), y: n.y + Math.sin(a) * rr };
  };

  const popK = prog(f, B, 16, ease.back);
  const popGone = prog(f, S + 6, 34, ease.in);
  const bounce = f >= k.palomita ? Math.sin(Math.min(1, (f - k.palomita) / 14) * Math.PI) * 0.06 : 0;

  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <KitDefs />
      <defs>
        <clipPath id="cel-in">
          <path d={cellPath} />
        </clipPath>
        <clipPath id="cel-next">
          <path d={blobD(NEIGH[1].x, NEIGH[1].y, NEIGH[1].r * 0.84, NEIGH[1].r * 0.84, NEIGH[1].seed, t, 0.06, 30)} />
        </clipPath>
      </defs>
      <Backdrop f={f} seed={5} cells={9} membrane={false} />

      {/* the rest of the tumour around it: dim until the copies jump to it */}
      {NEIGH.map((n, i) => (
        <CancerCell
          key={i}
          {...n}
          x={lerp(CELL.x + (n.x - CELL.x) * 0.62, n.x, fwd)}
          y={lerp(CELL.y + (n.y - CELL.y) * 0.62, n.y, fwd)}
          r={n.r * lerp(0.75, 1, fwd)}
          f={f}
          o={lerp(1, 0.42, fwd) + 0.58 * neighK}
          face={(() => {
            const dx = CELL.x - n.x, dy = CELL.y - n.y, l = Math.hypot(dx, dy) || 1;
            return { lx: dx / l, ly: dy / l, wide: Math.max(prog(f, B, 8) * (1 - prog(f, B + 30, 20)), prog(f, S, 8)), worry: 0.3 + 0.7 * neighK, open: Math.floor(f + i * 53) % 170 < 5 ? 0.1 : 1 };
          })()}
          infect={i === 1 ? prog(f, k.siguiente + 4, 50, ease.inOut) * 0.7 : 0}
          flash={i === 1 ? clamp01(1 - Math.abs(f - k.siguiente - 6) / 10) : 0}
        />
      ))}

      {/* the cell itself, until it bursts */}
      {!burst && (
        <g>
          <CancerCell
            {...CELL}
            f={f}
            swell={swell * cs}
            amp={0.06 + 0.06 * build}
            infect={infect}
            nucleus={1 - 0.75 * prog(f, k.copia + 20, B - k.copia - 20, ease.linear)}
            doors={doorsK * (1 - build)}
            face={(() => {
              const watching = vIn && sink < 0.5;
              const dx = watching ? vx - CELL.x : 0, dy = watching ? vy - CELL.y : 0.25, l = Math.hypot(dx, dy) || 1;
              return { lx: dx / l, ly: dy / l, wide: Math.max(prog(f, k.colarse, 6) * (1 - prog(f, k.colarse + 24, 12)), prog(f, B - 16, 10)), worry: Math.max(0.2, build, prog(f, k.sarampion, 12) * 0.6), open: Math.floor(f) % 190 < 5 ? 0.1 : 1 };
            })()}
            flash={clamp01(1 - Math.abs(f - k.cancer - 4) / 12) + clamp01(1 - Math.abs(f - k.colarse - 14) / 10) * 0.8 + prog(f, B - 6, 6, ease.in)}
          />
          {/* the door the virus takes lights up */}
          {f >= k.colarse - 6 && f < k.colarse + 30 && (
            <circle cx={dock.x} cy={dock.y} r={36 + 40 * prog(f, k.colarse, 24)} fill="none" stroke="#FFB0F0" strokeWidth={10 * (1 - prog(f, k.colarse, 24))} opacity={0.9} />
          )}
        </g>
      )}

      {/* the first virus: outside it floats down; going through the skin, only what is inside still shows */}
      {vIn && !burst && copies <= 1 && (
        <g>
          <g opacity={1 - through} style={{ filter: f < k.sarampion + 6 ? `blur(${(8 * (1 - prog(f, k.sarampion - 6, 12))).toFixed(1)}px)` : undefined }}>
            <Measles x={vx} y={vy} r={VR * (1 - 0.25 * sink)} f={f} seed={1} o={prog(f, k.sarampion - 6, 6)} />
          </g>
          <g clipPath="url(#cel-in)">
            <Measles x={vx} y={vy} r={VR * (1 - 0.25 * sink)} f={f} seed={1} />
          </g>
        </g>
      )}
      {/* inside: it glows on "dentro", then copies itself */}
      {!burst && f >= k.colarse + 10 && (
        <g clipPath="url(#cel-in)">
          <Halo id="cel-dentro" x={inside.x} y={inside.y} r={150} color="#9BFF5A" o={clamp01(1 - Math.abs(f - k.dentro - 6) / 24)} />
          {copies > 1 &&
            Array.from({ length: copies }, (_, j) => {
              const born = k.copia - 4 + Math.max(0, Math.ceil(Math.log2(j + 1)) - 1) * 8;
              const parent = j === 0 ? inside : copyPos(j - 2 ** Math.floor(Math.log2(Math.max(1, j))));
              const p = prog(f, born, 10, ease.out);
              const me = j === 0 ? { x: lerp(inside.x, copyPos(0).x, prog(f, k.copia - 4, 12)), y: lerp(inside.y, copyPos(0).y, prog(f, k.copia - 4, 12)) } : copyPos(j);
              return <Measles key={j} x={lerp(parent.x, me.x, p)} y={lerp(parent.y, me.y, p)} r={(j === 0 ? 34 : 30) * (j === 0 ? 1 : 0.6 + 0.4 * p)} f={f} seed={j + 2} glow={0.5} spikes={14} />;
            })}
        </g>
      )}

      {/* the burst: a flash, the green skin flying apart, and a popcorn where the cell was */}
      {burst && (
        <g>
          {Array.from({ length: 14 }, (_, i) => {
            const p = prog(f, B, 30 + (i % 4) * 4, ease.out);
            const a = (i / 14) * Math.PI * 2 + rnd(i, 30) * 0.4;
            const d = CELL.r * (0.85 + 0.25 * rnd(i, 35)) * 1.2 + p * (180 + rnd(i, 31) * 260);
            const r = (16 + rnd(i, 32) * 26) * (1 - 0.6 * p);
            return (
              <path
                key={i}
                d={blobD(CELL.x + Math.cos(a) * d, CELL.y + Math.sin(a) * d, r * 1.4, r * 0.8, i + 80, f / 60, 0.2, 10, a + p * 2 * (rnd(i, 33) - 0.5))}
                fill={i % 3 ? C.iRim : C.iBodyLit}
                opacity={1 - prog(f, B + 12, 22)}
              />
            );
          })}
          <g
            transform={`translate(${CELL.x} ${CELL.y}) scale(${((0.78 + 0.22 * popK) * (1 + bounce)).toFixed(4)} ${((0.78 + 0.22 * popK) * (1 - bounce)).toFixed(4)}) rotate(${(popK * 8 - 8).toFixed(2)})`}
            opacity={1 - popGone}
          >
            <Popcorn r={CELL.r} f={f} crumble={popGone} />
          </g>
          {/* the flash covers the moment the cell becomes a popcorn, then opens out and clears */}
          <circle cx={CELL.x} cy={CELL.y} r={CELL.r * (1.3 + 0.3 * prog(f, B, 8, ease.out))} fill="#F4FFD8" opacity={1 - prog(f, B + 1, 7, ease.in)} />
          <circle cx={CELL.x} cy={CELL.y} r={CELL.r * 1.2 + prog(f, B, 24, ease.out) * 700} fill="none" stroke="#C6FF72" strokeWidth={30 * (1 - prog(f, B, 24))} opacity={1 - prog(f, B, 24)} />
        </g>
      )}
      {/* the copies: thrown out by the burst, then jumping to the neighbours on "saltan" */}
      {burst &&
        Array.from({ length: NC }, (_, j) => {
          const home = copyPos(j);
          const out = prog(f, B, 22, arriveEase(22));
          const ang = Math.atan2(home.y - CELL.y, home.x - CELL.x) + Math.max(0, f - B) / 60 * 0.45;
          const ring = CELL.r * (1.02 + 0.3 * rnd(j, 40)) + Math.sin(t * 2 + j) * 8;
          const hx = lerp(home.x, CELL.x + Math.cos(ang) * ring, out), hy = lerp(home.y, CELL.y + Math.sin(ang) * ring, out);
          const jp = prog(f, S + (j % 9) * 1.5, 26, arriveEase(26));
          const to = jump(j);
          const x = lerp(hx, to.x, jp), y = lerp(hy, to.y, jp);
          const sinkNext = j === 0 ? prog(f, k.siguiente - 2, 16, ease.inOut) : 0;
          if (j === 0 && sinkNext > 0) {
            const nx = lerp(to.x, NEIGH[1].x - 90, sinkNext);
            return (
              <g key={j}>
                <g opacity={1 - sinkNext}>
                  <Measles x={nx} y={to.y} r={34} f={f} seed={j + 2} glow={0.6} spikes={14} />
                </g>
                <g clipPath="url(#cel-next)">
                  <Measles x={nx} y={to.y} r={34} f={f} seed={j + 2} glow={0.6} spikes={14} />
                </g>
              </g>
            );
          }
          return <Measles key={j} x={x} y={y} r={j === 0 ? 34 : 30} f={f} seed={j + 2} glow={0.6} spikes={14} />;
        })}

      {/* the labels */}
      {f >= k.celulas && (
        <g style={{ ...pop(f, k.celulas), transformOrigin: `${CELL.x}px 1500px` }}>
          <Pill x={CELL.x} y={1500} text="Célula de cáncer de mama" color={C.pillBlue} size={40} o={1 - prog(f, k.dentro, 10)} />
        </g>
      )}
      {f >= k.puertas + 4 && f < k.copia + 10 && (
        <DoorLabel from={doorAt(CELL, pinkDoor, t)} text="CD46" color="#E04FC4" x={210} y={1310} at={k.puertas + 4} f={f} gone={k.copia - 6} />
      )}
      {f >= k.puertas + 12 && f < k.copia + 10 && (
        <DoorLabel from={doorAt(CELL, goldDoor, t)} text="nectina-4" color="#D8961E" x={850} y={1310} at={k.puertas + 12} f={f} gone={k.copia - 6} />
      )}
      {f >= k.sarampion && f < k.dentro + 6 && (
        <g opacity={prog(f, k.sarampion, 6) * (1 - prog(f, k.colarse + 6, 10))}>
          <Pill x={dockX + 230} y={Math.max(600, vy - 10)} text="Sarampión" color={C.pillGreen} size={38} />
        </g>
      )}
    </svg>
  );
};

const DoorLabel: React.FC<{ from: { x: number; y: number }; text: string; color: string; x: number; y: number; at: number; gone: number; f: number }> = ({ from, text, color, x, y, at, gone, f }) => {
  const p = prog(f, at, 12, ease.out);
  const o = 1 - prog(f, gone, 10);
  return (
    <g opacity={o}>
      <line x1={from.x} y1={from.y} x2={lerp(from.x, x, p)} y2={lerp(from.y, y - 34, p)} stroke="#fff" strokeWidth={3} opacity={0.8} />
      <circle cx={from.x} cy={from.y} r={8} fill="#fff" />
      <g opacity={prog(f, at + 6, 6)}>
        <Pill x={x} y={y} text={text} color={color} size={36} />
      </g>
    </g>
  );
};

/** the burst cell as a popcorn: cream puffs, shaded below, a few bits of hull, green flecks of virus on it */
const Popcorn: React.FC<{ r: number; f: number; crumble: number }> = ({ r, f, crumble }) => {
  const t = f / 60;
  return (
    <g>
      <circle cx={0} cy={0} r={r * 1.1} fill="#FFF3C8" opacity={0.12} />
      {PUFFS.map(([dx, dy, pr], i) => {
        const ox = dx * r * (1 + crumble * 1.4), oy = dy * r * (1 + crumble * 1.4);
        return (
          <g key={i}>
            <path d={blobD(ox, oy, pr * r * 1.04, pr * r * 0.96, i + 40, t, 0.1, 20)} fill="#D9A04A" />
            <path d={blobD(ox - 4, oy - 6, pr * r, pr * r * 0.92, i + 40, t, 0.1, 20)} fill="#FFF4D6" />
            <path d={blobD(ox + pr * r * 0.16, oy + pr * r * 0.2, pr * r * 0.68, pr * r * 0.56, i + 41, t, 0.1, 18)} fill="#F2CF8A" opacity={0.75} />
            <circle cx={ox - pr * r * 0.3} cy={oy - pr * r * 0.32} r={pr * r * 0.18} fill="#fff" opacity={0.85} />
          </g>
        );
      })}
      {[[-0.1, 0.52], [0.36, 0.5], [-0.46, 0.42]].map(([dx, dy], i) => (
        <path key={i} d={blobD(dx * r, dy * r, r * 0.11, r * 0.07, i + 60, 0, 0.2, 10, 0.6)} fill="#C8782A" />
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <circle key={i} cx={(rnd(i, 70) - 0.5) * r * 1.2} cy={(rnd(i, 71) - 0.5) * r * 1.2} r={7} fill="#7DDB3A" opacity={0.8} />
      ))}
    </g>
  );
};
