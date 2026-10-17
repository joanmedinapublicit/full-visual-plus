// Scene `aviso`: "Eso sí, luego hizo un año de tratamiento convencional, y ella avisa: esto no debe ser lo primero
// que pruebes."
// Beata again, an IV drip beside her. "año": its bag is labelled "1 año de tratamiento" and it starts to drip.
// "avisa": she raises a finger and her real paper rises: Vaccines, August 2024, its title and authors. "no": its own
// sentence is underlined in red. "primero": it is highlighted, with the Spanish under it.
import React from "react";
import { ease, pop, prog, useScene } from "../../../src/engine";
import { Backdrop, Beata, C, FONT, IVDrip, KitDefs, Pill, lerp } from "./kit";

const CARD = { x: 70, y: 1110, w: 940, h: 480 };

export const Aviso: React.FC = () => {
  const { f, cue } = useScene();
  const k = { ano: cue("año"), avisa: cue("avisa"), no: cue("no"), primero: cue("primero") };
  const bag = prog(f, k.ano, 10, ease.back);
  const finger = prog(f, k.avisa - 4, 12, ease.out);
  const card = prog(f, k.avisa - 2, 16, ease.out);
  const under = prog(f, k.no - 2, 12, ease.inOut);
  const mark = prog(f, k.primero - 2, 14, ease.inOut);

  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <KitDefs />
      <Backdrop f={f} seed={71} cells={7} membrane={false} />
      <IVDrip x={830} y={760} f={f} drip={bag} tubeTo={[560, 1180]} />
      {bag > 0 && (
        <g style={{ ...pop(f, k.ano), transformOrigin: "830px 980px" }}>
          <Pill x={830} y={980} text="1 año de tratamiento" color={C.pillPurple} size={34} />
        </g>
      )}
      <Beata x={360} y={1010} s={0.8} f={f} look={[lerp(0.6, 0, finger), lerp(0.2, 0.05, finger)]} rightHand={[lerp(-250, -300, finger), lerp(700, 40, finger)]} finger={finger} leftHand={[250, 700]} worry={0.5 * finger} />

      {/* her paper */}
      {card > 0 && (
        <g transform={`translate(0 ${((1 - card) * 700).toFixed(1)})`}>
          <rect x={CARD.x} y={CARD.y + 10} width={CARD.w} height={CARD.h} rx={28} fill="#000" opacity={0.3} />
          <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx={28} fill="#FFFFFF" />
          <text x={CARD.x + 44} y={CARD.y + 66} fontFamily={FONT} fontWeight={700} fontSize={34} fill="#1C7C8C">
            Vaccines · agosto de 2024
          </text>
          <text x={CARD.x + 44} y={CARD.y + 118} fontFamily={FONT} fontWeight={700} fontSize={34} fill="#14102A">
            An Unconventional Case Study of
          </text>
          <text x={CARD.x + 44} y={CARD.y + 158} fontFamily={FONT} fontWeight={700} fontSize={34} fill="#14102A">
            Neoadjuvant Oncolytic Virotherapy
          </text>
          <text x={CARD.x + 44} y={CARD.y + 198} fontFamily={FONT} fontWeight={700} fontSize={34} fill="#14102A">
            for Recurrent Breast Cancer
          </text>
          <text x={CARD.x + 44} y={CARD.y + 244} fontFamily={FONT} fontWeight={400} fontSize={32} fill="#6B6488">
            Forčić, Mršić, … , Halassy
          </text>
          {/* its own sentence: underlined on "no", highlighted on "primero" */}
          <rect x={CARD.x + 36} y={CARD.y + 276} width={690 * mark} height={46} rx={8} fill="#FFE27A" />
          <rect x={CARD.x + 36} y={CARD.y + 328} width={600 * mark} height={46} rx={8} fill="#FFE27A" />
          <text x={CARD.x + 44} y={CARD.y + 310} fontFamily={FONT} fontWeight={400} fontSize={34} fill="#14102A">
            “self-medicating with oncolytic viruses
          </text>
          <text x={CARD.x + 44} y={CARD.y + 362} fontFamily={FONT} fontWeight={400} fontSize={34} fill="#14102A">
            should not be the first approach…”
          </text>
          <line x1={CARD.x + 44} y1={CARD.y + 374} x2={CARD.x + 44 + 182 * under} y2={CARD.y + 374} stroke={C.alarm} strokeWidth={6} strokeLinecap="round" />
          {mark > 0 && (
            <g style={{ ...pop(f, k.primero + 4), transformOrigin: `540px ${CARD.y + 430}px` }}>
              <text x={540} y={CARD.y + 440} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={36} fill={C.pillPurple}>
                «no debería ser la primera opción»
              </text>
            </g>
          )}
        </g>
      )}
    </svg>
  );
};
