// Scene `anos`: "Antes, el cáncer le volvía en menos de 2 años. Esta vez, casi 4 años después, seguía sin rastro de él."
// The timeline from her introduction: 2016, 2018, 2020, a little tumour on each. "2": the gaps between them light
// up, 22 and 21 months. "Esta vez" to "4": after 2020 a long green stretch grows while the hero number counts to 45
// months. "rastro": at its end a healthy cell smiles.
import React from "react";
import { countTo, ease, pop, prog, useScene } from "../../../src/engine";
import { Backdrop, C, FONT, HealthyCell, KitDefs, MiniTumour, Pill, Source, lerp } from "./kit";

// months to pixels: 2016 -> 2018 22 months, 2018 -> 2020 21, then 45 months clear; 9.5 px a month
const PX = 9.5;
const X0 = 130;
const PTS = [
  { label: "2016", x: X0 },
  { label: "2018", x: X0 + 22 * PX },
  { label: "2020", x: X0 + 43 * PX },
];
const END = PTS[2].x + 45 * PX;
const LY = 1150;

export const Anos: React.FC = () => {
  const { f, cue } = useScene();
  const k = { antes: cue("Antes"), dos: cue("2"), esta: cue("Esta"), cuatro: cue("4"), rastro: cue("rastro") };
  const gaps = prog(f, k.dos - 6, 12, ease.out);
  const grow = prog(f, k.esta, k.cuatro - k.esta, ease.inOut);
  const months = countTo(f, k.esta, k.cuatro - k.esta, 0, 45, ease.inOut);
  const gone = prog(f, k.esta - 4, 16, ease.in); // the 2020 tumour, treated and removed
  const clear = prog(f, k.rastro, 12, ease.back);
  const settle = prog(f, k.esta - 10, 18, ease.inOut);
  const MID = (PTS[0].x + PTS[2].x) / 2; // the centre of the three years
  const tlT = `translate(${lerp(540, MID, settle).toFixed(1)} ${lerp(LY - 200, LY, settle).toFixed(1)}) scale(${lerp(1.3, 1, settle).toFixed(4)}) translate(${-MID} ${-LY})`;

  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <KitDefs />
      <Backdrop f={f} seed={61} cells={7} membrane={false} />
      {/* the hero number */}
      <g opacity={prog(f, k.esta - 6, 8)}>
        <text x={540} y={780} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={150} fill="#8CFF5A">
          {Math.round(months)}
        </text>
        <text x={540} y={860} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={48} fill="#fff">
          meses sin volver
        </text>
      </g>
      <g transform={tlT}>
      {/* the line */}
      <line x1={PTS[0].x} y1={LY} x2={PTS[2].x} y2={LY} stroke="#6E5CE0" strokeWidth={8} strokeLinecap="round" />
      {/* the two short returns, lit on "2" */}
      {[0, 1].map((i) => (
        <g key={i} opacity={gaps}>
          <line x1={PTS[i].x} y1={LY} x2={PTS[i + 1].x} y2={LY} stroke={C.membrane} strokeWidth={14} strokeLinecap="round" />
          <text x={(PTS[i].x + PTS[i + 1].x) / 2} y={LY + 62} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={34} fill={C.membrane}>
            {i === 0 ? "22 meses" : "21 meses"}
          </text>
        </g>
      ))}
      {/* the long clear stretch after 2020 */}
      <line x1={PTS[2].x} y1={LY} x2={lerp(PTS[2].x, END, grow)} y2={LY} stroke="#8CFF5A" strokeWidth={14} strokeLinecap="round" opacity={grow > 0 ? 1 : 0} />
      {PTS.map((p, i) => (
        <g key={p.label}>
          <circle cx={p.x} cy={LY} r={16} fill="#fff" />
          <text x={p.x} y={LY - 170} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={36} fill="#fff">
            {p.label}
          </text>
          <MiniTumour x={p.x} y={LY - 80} s={i === 2 ? 1.05 * (1 - gone) : 1.05} f={f} infect={i === 2 ? gone : 0} worry={0.6} o={i === 2 ? 1 - gone : 1} />
        </g>
      ))}
      {grow > 0 && <circle cx={lerp(PTS[2].x, END, grow)} cy={LY} r={14} fill="#8CFF5A" />}
      {clear > 0 && (
        <g transform={`translate(${END} ${LY - 80}) scale(${clear})`}>
          <HealthyCell x={0} y={0} r={56} seed={7} f={f} />
          <path d="M -20 14 Q 0 30 20 14" stroke="#7A3A12" strokeWidth={6} strokeLinecap="round" fill="none" />
          <circle cx={-16} cy={-6} r={6} fill="#3A1A08" />
          <circle cx={16} cy={-6} r={6} fill="#3A1A08" />
        </g>
      )}
      {f >= k.rastro && (
        <g style={{ ...pop(f, k.rastro + 2), transformOrigin: `${END - 60}px 1300px` }}>
          <Pill x={END - 70} y={1300} text="Sin rastro" color={C.pillGreen} size={38} />
        </g>
      )}
      </g>
      <Source x={540} y={1400} text="Forčić et al., Vaccines (2024)" o={prog(f, k.dos, 10)} />
    </svg>
  );
};
