// Scene `encoge`: "En 2 meses, el tumor se quedó en poco más de un tercio y se despegó del músculo, así que se lo
// quitaron con una operación sencilla."
// The tumour, faces and all, its roots dug into the muscle below. "meses": a "2 meses" tag. "tumor" to "tercio": it
// shrinks while its counter runs from 2,47 to 0,91 cm³. "despegó": the roots let go and it lifts off. "quitaron":
// forceps come down, take it and lift it away. "sencilla": the muscle is left clean, with a check.
import React, { useMemo } from "react";
import { countTo, ease, pop, prog, useScene } from "../../../src/engine";
import { Backdrop, C, CancerCell, FONT, Forceps, KitDefs, Pill, Source, TumourSkin, clamp01, lerp, tumourLayout } from "./kit";

const TUM = { cx: 540, cy: 1060, R: 262, s: 118, seed: 33 };
const MUSCLE_Y = 1300;
const SINK = 46; // how deep its bottom is dug into the muscle
const es = (n: number) => n.toFixed(2).replace(".", ",");

export const Encoge: React.FC = () => {
  const { f, cue } = useScene();
  const k = { meses: cue("meses"), tumor: cue("tumor"), tercio: cue("tercio"), despego: cue("despegó"), quitaron: cue("quitaron"), sencilla: cue("sencilla") };
  const cells = useMemo(() => tumourLayout(TUM.cx, TUM.cy, TUM.R, TUM.s, TUM.seed), []);
  const shrink = prog(f, k.tumor, k.tercio - k.tumor, ease.inOut);
  const sc = lerp(1, 0.72, shrink); // a third of the volume: 0.37 ^ (1/3) = 0.72 across
  const vol = countTo(f, k.tumor, k.tercio - k.tumor, 2.47, 0.91, ease.inOut);
  const lift = prog(f, k.despego - 4, 16, ease.back);
  const roots = 1 - prog(f, k.despego - 6, 12, ease.in);
  // the forceps: down to the tumour, close, then up and away
  const fDown = prog(f, k.quitaron - 22, 18, ease.out);
  const fClose = prog(f, k.quitaron - 4, 6, ease.in);
  const fUp = prog(f, k.quitaron + 4, 22, ease.in);
  const tumY = -70 * lift - fUp * 1300; // it sits sunk in the muscle; it lifts off, then leaves with the forceps
  const topY = MUSCLE_Y + SINK - 2 * TUM.R * sc + tumY; // the top of the tumour on screen
  const check = prog(f, k.sencilla, 12, ease.back);
  const relief = prog(f, k.despego, 14);

  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <KitDefs />
      <Backdrop f={f} seed={51} cells={6} membrane={false} />
      {/* the muscle: red fibres, rounded, lit from above */}
      <g>
        <rect x={-20} y={MUSCLE_Y} width={1120} height={420} fill={C.muscleDark} />
        {Array.from({ length: 7 }, (_, i) => (
          <rect key={i} x={-40 + (i % 2) * 60} y={MUSCLE_Y + 12 + i * 56} width={1160} height={44} rx={22} fill={C.muscle} opacity={0.9 - i * 0.06} />
        ))}
        <rect x={-20} y={MUSCLE_Y} width={1120} height={10} fill="#FF7A90" />
        {check > 0 && <rect x={-20} y={MUSCLE_Y - 6} width={1120} height={16} fill="#8CFF5A" opacity={0.4 * check} />}
      </g>
      {/* the counter */}
      <text x={540} y={648} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={38} fill="#fff" opacity={0.85}>
        Tamaño del tumor
      </text>
      <text x={540} y={730} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={96} fill={shrink > 0.99 ? "#8CFF5A" : "#fff"}>
        {es(vol)} cm³
      </text>
      <Source x={540} y={774} text="Forčić et al., Vaccines (2024)" />
      {f >= k.meses && (
        <g style={{ ...pop(f, k.meses), transformOrigin: "540px 570px" }}>
          <Pill x={540} y={570} text="2 meses" color={C.pillPurple} size={34} />
        </g>
      )}
      {/* the tumour, its roots in the muscle */}
      {fUp < 1 && (
        <g transform={`translate(0 ${tumY.toFixed(1)})`}>
          <g transform={`translate(${TUM.cx} ${MUSCLE_Y}) scale(${sc.toFixed(4)}) translate(${-TUM.cx} ${-MUSCLE_Y})`}>
            {roots > 0 &&
              Array.from({ length: 7 }, (_, i) => {
                const x = TUM.cx - TUM.R * 0.7 + (i / 6) * TUM.R * 1.4;
                const depth = (120 + (i % 3) * 50) * roots;
                return <path key={i} d={`M ${x} ${MUSCLE_Y - 30} Q ${x + (i % 2 ? 30 : -30)} ${MUSCLE_Y + depth * 0.5} ${x + (i % 2 ? -10 : 10)} ${MUSCLE_Y + depth}`} stroke={C.membrane} strokeWidth={14} strokeLinecap="round" fill="none" opacity={0.9} />;
              })}
            <g transform={`translate(0 ${MUSCLE_Y + SINK - (TUM.cy + TUM.R)})`}>
              <TumourSkin cx={TUM.cx} cy={TUM.cy} R={TUM.R} seed={TUM.seed} f={f} />
              {cells.map((c) => (
                <CancerCell
                  key={c.i}
                  x={c.x}
                  y={c.y}
                  r={c.r}
                  seed={c.seed}
                  f={f}
                  infect={0.45 + 0.3 * ((c.i * 7) % 5) / 5}
                  face={{ lx: lerp(0, 0, 1), ly: lerp(0.8, -0.8, clamp01(fDown)), wide: fClose, worry: 0.6 - 0.4 * relief + 0.6 * fDown, open: Math.floor(f + c.i * 29) % 150 < 5 ? 0.1 : 1 }}
                />
              ))}
            </g>
          </g>
        </g>
      )}
      {/* the near lip of the muscle, over the tumour's dug-in bottom */}
      <rect x={TUM.cx - TUM.R - 40} y={MUSCLE_Y + 12} width={2 * TUM.R + 80} height={SINK + 6} rx={20} fill={C.muscle} opacity={1 - lift} />
      {/* the forceps */}
      {fDown > 0 && (
        <Forceps x={TUM.cx} y={lerp(-120, topY + 40, fDown)} s={1.1} open={1 - fClose} />
      )}
      {check > 0 && (
        <g transform={`translate(540 ${MUSCLE_Y - 120}) scale(${check})`}>
          <circle r={70} fill={C.pillGreen} />
          <path d="M -30 2 L -8 24 L 32 -20" stroke="#fff" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      )}
    </svg>
  );
};
