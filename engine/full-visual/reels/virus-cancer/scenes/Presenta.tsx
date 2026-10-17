// Scene `beata`: "Se llama Beata Halassy, viróloga en Zagreb, y en 2020 el cáncer de mama le volvió por segunda vez."
// Beata in a round portrait, her lab behind her. "Halassy": her name types on. "Zagreb": her job. "2020": a
// timeline draws 2016, 2018, 2020, each with a little tumour. "cáncer": they glow. "volvió": return arrows.
// "segunda": the 2020 tumour swells and pulses.
import React from "react";
import { ease, pop, prog, typeOn, useScene } from "../../../src/engine";
import { Backdrop, Beata, C, FONT, KitDefs, Lab, MiniTumour, Pill, lerp } from "./kit";

const PORT = { x: 540, y: 800, r: 230 };
export const YEARS = [
  { y: "2016", x: 180 },
  { y: "2018", x: 540 },
  { y: "2020", x: 900 },
];
const LINE_Y = 1500;

export const Presenta: React.FC = () => {
  const { f, fps, cue, endsOn } = useScene();
  const k = { beata: cue("Beata"), zagreb: cue("Zagreb"), y2020: cue("2020"), cancer: cue("cáncer"), volvio: cue("volvió"), segunda: cue("segunda") };
  const name = typeOn("Beata Halassy", f, k.beata, fps, 40);
  const build = endsOn("2020", 40);
  const line = prog(f, build, 40, ease.inOut);
  const glow = prog(f, k.cancer, 12, ease.out);
  const second = prog(f, k.segunda, 14, ease.back);

  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <KitDefs />
      <Backdrop f={f} seed={21} cells={7} membrane={false} />
      <defs>
        <clipPath id="pr-port">
          <circle cx={PORT.x} cy={PORT.y} r={PORT.r} />
        </clipPath>
      </defs>
      {/* the portrait: her lab, her */}
      <circle cx={PORT.x} cy={PORT.y} r={PORT.r + 26} fill={C.pillPurple} opacity={0.25} />
      <g clipPath="url(#pr-port)">
        <rect x={PORT.x - PORT.r} y={PORT.y - PORT.r} width={PORT.r * 2} height={PORT.r * 2} fill="#2A1554" />
        <g transform={`translate(${PORT.x - 540 * 0.52} ${PORT.y - 1000 * 0.52 + 20}) scale(0.52)`}>
          <Lab f={f} k={1} />
        </g>
        <Beata x={PORT.x} y={PORT.y + 125} s={0.52} f={f} look={[0, 0.1]} worry={prog(f, k.cancer, 16) * 0.8} />
      </g>
      <circle cx={PORT.x} cy={PORT.y} r={PORT.r} fill="none" stroke={C.pillPurple} strokeWidth={12} />

      {/* her name and her job */}
      <text x={540} y={1130} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={70} fill="#fff">
        {name.text}
        {name.typing && "|"}
      </text>
      {f >= k.zagreb && (
        <g style={{ ...pop(f, k.zagreb), transformOrigin: "540px 1200px" }}>
          <Pill x={540} y={1200} text="Viróloga · Universidad de Zagreb" color={C.pillBlue} size={36} />
        </g>
      )}

      {/* the timeline: 2016, 2018, 2020 */}
      <line x1={YEARS[0].x} y1={LINE_Y} x2={lerp(YEARS[0].x, YEARS[2].x, line)} y2={LINE_Y} stroke="#6E5CE0" strokeWidth={8} strokeLinecap="round" opacity={line > 0 ? 1 : 0} />
      {YEARS.map((yr, i) => {
        const at = build + i * 20;
        const p = prog(f, at, 10, ease.back);
        if (f < at) return null;
        const big = i === 2 ? 1 + 0.45 * second : 1;
        const pulse = i === 2 && f >= k.segunda ? 1 + Math.sin((f - k.segunda) / 5) * 0.04 : 1;
        return (
          <g key={yr.y}>
            <circle cx={yr.x} cy={LINE_Y} r={16 * p} fill="#fff" />
            <text x={yr.x} y={LINE_Y + 62} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={38} fill="#fff" opacity={p}>
              {yr.y}
            </text>
            {i === 2 && second > 0 && <circle cx={yr.x} cy={LINE_Y - 92} r={70 + prog(f, k.segunda, 24) * 90} fill="none" stroke={C.membrane} strokeWidth={14 * (1 - prog(f, k.segunda, 24))} />}
            <circle cx={yr.x} cy={LINE_Y - 92} r={70 * big} fill={C.membrane} opacity={0.25 * glow} />
            <MiniTumour x={yr.x} y={LINE_Y - 100} s={p * 1.05 * big * pulse} f={f} worry={0.3 + 0.5 * glow} />
          </g>
        );
      })}
      {/* "volvió": it came back, twice */}
      {[0, 1].map((i) => {
        const p = prog(f, k.volvio - 4 + i * 8, 16, ease.inOut);
        if (p <= 0) return null;
        const x1 = YEARS[i].x + 60, x2 = YEARS[i + 1].x - 60, y = LINE_Y - 170;
        return (
          <g key={i}>
            <path d={`M ${x1} ${y + 40} Q ${(x1 + x2) / 2} ${y - 80} ${x2} ${y + 40}`} stroke={C.membrane} strokeWidth={10} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
            {p > 0.95 && <path d={`M ${x2 - 26} ${y + 14} L ${x2} ${y + 42} L ${x2 + 8} ${y + 4}`} stroke={C.membrane} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
          </g>
        );
      })}
    </svg>
  );
};
