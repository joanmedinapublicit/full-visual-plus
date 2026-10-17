// "¿Tú te subirías a un avión así? Yo no."
// A plane seen from above, its cabin of 20 seats, one of them red. "avión": the red seat pulses and a boarding pass
// slides in. "no": a big red NO stamp slams onto the pass, the one heavy move of the reel.
import React from "react";
import { ease, prog, useScene } from "../../../src/engine";
import { C, Dust, Glow, KitDefs, clamp01, lerp } from "./kit";

export const Avion: React.FC = () => {
  const { f, cue, scene } = useScene();
  const k = { avion: cue("avión"), no: cue("no") };
  const planeIn = prog(f, scene.from - 10, 12, ease.out);
  const pulse = f >= k.avion ? 0.5 + 0.5 * Math.sin((f - k.avion) / 3) : 0;
  const pass = prog(f, k.avion - 4, 12, ease.outHard);
  const stamp = prog(f, k.no - 5, 6, ease.in);
  const hit = f >= k.no ? Math.exp(-(f - k.no) / 6) : 0;
  const shake = f >= k.no ? 14 * Math.sin((f - k.no) * 1.6) * Math.exp(-(f - k.no) / 5) : 0;

  const seats = Array.from({ length: 20 }, (_, i) => {
    const row = Math.floor(i / 4);
    const col = i % 4;
    return { x: [412, 472, 608, 668][col], y: 800 + row * 86, red: i === 13 };
  });

  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <KitDefs />
      <Glow x={540} y={980} r={620} color={stamp > 0.9 ? C.red : C.blue} opacity={0.3 + 0.3 * hit} />
      <Dust f={f} seed={71} />
      <g transform={`translate(${shake} ${lerp(80, 0, planeIn)})`} opacity={clamp01(planeIn * 1.3)}>
        {/* the plane from above */}
        <path d="M540 540 C640 540 710 640 710 760 L710 930 L1000 1060 L1000 1120 L710 1060 L710 1250 L820 1320 L820 1370 L540 1340 L260 1370 L260 1320 L370 1250 L370 1060 L80 1120 L80 1060 L370 930 L370 760 C370 640 440 540 540 540 Z" fill="#DCE3F7" />
        <path d="M540 540 C640 540 710 640 710 760 L710 1250 L370 1250 L370 760 C370 640 440 540 540 540 Z" fill="#EEF2FC" />
        <path d="M470 640 Q540 600 610 640 L600 690 Q540 670 480 690 Z" fill="#2B3566" />
        {seats.map((s, i) => (
          <g key={i}>
            <rect x={s.x - 22} y={s.y - 24} width={44} height={50} rx={10} fill={s.red ? C.red : "#3D7BFF"} opacity={s.red ? 0.75 + 0.25 * pulse : 0.9} />
            <rect x={s.x - 22} y={s.y + 18} width={44} height={10} rx={4} fill={s.red ? "#B3123A" : "#2050C0"} />
            {s.red && pulse > 0 && <circle cx={s.x} cy={s.y} r={40 + 20 * pulse} fill="none" stroke={C.red} strokeWidth={5} opacity={1 - pulse * 0.6} />}
          </g>
        ))}
      </g>

      {/* the boarding pass, and the stamp */}
      {pass > 0 && (
        <g transform={`translate(${lerp(1300, 760, pass) + shake} 1240) rotate(${lerp(18, 6, pass)})`}>
          <rect x={-220} y={-110} width={440} height={220} rx={22} fill="#F7F3EA" />
          <rect x={-220} y={-110} width={440} height={56} rx={22} fill="#3D7BFF" />
          <rect x={-220} y={-74} width={440} height={20} fill="#3D7BFF" />
          <text x={-190} y={-70} fill="#fff" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={30} letterSpacing={4}>
            EMBARQUE
          </text>
          <text x={-190} y={10} fill="#2A2440" fontFamily="'JetBrains Mono', monospace" fontWeight={700} fontSize={44}>
            ASIENTO 14
          </text>
          <rect x={-190} y={40} width={300} height={14} rx={7} fill="#C9C2AE" />
          {stamp > 0 && (
            <g transform={`translate(-20 0) scale(${lerp(3.2, 1.35, stamp)}) rotate(-14)`} opacity={clamp01(stamp * 2)}>
              <rect x={-120} y={-70} width={240} height={140} rx={18} fill="none" stroke={C.red} strokeWidth={14} />
              <text x={0} y={42} textAnchor="middle" fill={C.red} fontFamily="Inter, sans-serif" fontWeight={900} fontSize={120}>
                NO
              </text>
            </g>
          )}
        </g>
      )}
    </svg>
  );
};
