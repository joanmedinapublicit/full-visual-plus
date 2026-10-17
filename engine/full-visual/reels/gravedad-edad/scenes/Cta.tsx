// Scene `cta`: "Sígueme, que en el próximo te cuento qué hay dentro de un agujero negro."
// Instagram's profile header, redrawn in the reel's style, with the astronaut as the picture. "Sígueme": a finger
// taps Seguir and it turns grey, Siguiendo. "próximo": a card for the next reel slides up under it. "agujero negro":
// in it, a black hole with a face, its disk swirling, winks at you.
import React from "react";
import { Cursor, blurIn, ease, mix, pop, prog, useScene } from "../../../src/engine";
import { Face, HAIR, LW, OL, SKIN } from "./cast";
import { BlackHole } from "./cast2";
import { Sky } from "./toon";

export const HANDLE = "tu.cuenta";
const IG_BLUE = "#0095F6";
const CARD = { x: 90, y: 560, w: 900, h: 420 };
const BTN = { x: CARD.x + 46, y: CARD.y + 300, w: 808, h: 84 };

export const Cta: React.FC = () => {
  const { f, cue, scene } = useScene();
  const t = { sigue: cue("Sígueme,"), proximo: cue("próximo"), agujero: cue("agujero"), negro: cue("negro.") };
  const enter = scene.from - 6;
  const tap = t.sigue + 10;
  const followed = f >= tap + 2;
  const press = f >= tap && f < tap + 6 ? 0.95 : 1;
  const nextIn = prog(f, t.proximo - 6, 16, ease.out);
  const holeIn = prog(f, t.agujero - 6, 14, ease.back);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Sky f={f} seed={21} />
      {/* the profile */}
      <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 48, background: "#FFFFFF", border: `${LW}px solid ${OL}`, boxShadow: `12px 12px 0 ${OL}`, fontFamily: "Inter, sans-serif", ...blurIn(f, enter, { dur: 10, rise: 40 }) }}>
        <svg width={190} height={190} style={{ position: "absolute", left: 40, top: 40 }} viewBox="-95 -95 190 190">
          <defs>
            <linearGradient id="ig-ring" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#FEDA75" />
              <stop offset="0.5" stopColor="#D62976" />
              <stop offset="1" stopColor="#4F5BD5" />
            </linearGradient>
          </defs>
          <circle r={92} fill="url(#ig-ring)" />
          <circle r={82} fill="#FFFFFF" />
          <circle r={74} fill="#E6E1F5" stroke={OL} strokeWidth={5} />
          <circle cy={8} r={46} fill={SKIN} stroke={OL} strokeWidth={5} />
          <path d="M -46 0 C -50 -62 50 -64 46 -4 C 30 -24 10 -28 0 -18 C -16 -34 -34 -26 -46 0 Z" fill={HAIR} stroke={OL} strokeWidth={5} />
          <Face x={0} y={12} r={9} f={f} mood="happy" gap={1.7} seed={5} />
        </svg>
        <div style={{ position: "absolute", left: 270, top: 70, fontSize: 46, fontWeight: 700, color: "#0C1014" }}>{HANDLE}</div>
        <div style={{ position: "absolute", left: 270, top: 140, fontSize: 34, color: "#5A5A66" }}>El espacio, explicado</div>
        <div
          style={{
            position: "absolute",
            left: BTN.x - CARD.x,
            top: BTN.y - CARD.y,
            width: BTN.w,
            height: BTN.h,
            borderRadius: 18,
            background: mix(f, tap + 1, 6, IG_BLUE, "#EFEFEF"),
            color: followed ? "#0C1014" : "#FFFFFF",
            fontSize: 38,
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${press})`,
          }}
        >
          {followed ? "Siguiendo ✓" : "Seguir"}
        </div>
      </div>
      <Cursor path={[{ f: enter, x: 760, y: 1260 }, { f: tap - 4, x: BTN.x + BTN.w / 2 + 40, y: BTN.y + 40 }, { f: tap + 20, x: BTN.x + BTN.w / 2 + 40, y: BTN.y + 40 }, { f: tap + 40, x: 900, y: 1300 }]} until={t.proximo + 10} />

      {/* the next reel */}
      {nextIn > 0 && (
        <div style={{ position: "absolute", left: 90, top: 1030 + (1 - nextIn) * 200, width: 900, height: 430, borderRadius: 48, background: "linear-gradient(160deg, #2B0F5E 0%, #120638 100%)", border: `${LW}px solid ${OL}`, boxShadow: `12px 12px 0 ${OL}`, opacity: nextIn, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 40, top: 30, fontFamily: "Figtree, sans-serif", fontSize: 36, fontWeight: 800, color: "#FFB547", letterSpacing: 2 }}>PRÓXIMO VÍDEO</div>
          {holeIn > 0 && (
            <div style={{ position: "absolute", inset: 0, transform: `scale(${holeIn})`, transformOrigin: "450px 250px" }}>
              <BlackHole f={f} x={450} y={250} r={92} />
            </div>
          )}
          {f >= t.negro - 2 && <div style={{ position: "absolute", left: 0, right: 0, bottom: 26, textAlign: "center", fontFamily: "Figtree, sans-serif", fontSize: 44, fontWeight: 900, color: "#FFFFFF", ...pop(f, t.negro - 2, { dur: 8 }) }}>¿Qué hay dentro?</div>}
        </div>
      )}
    </div>
  );
};
