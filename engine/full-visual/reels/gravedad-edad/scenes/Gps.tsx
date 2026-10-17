// Scene `gps`: "Parece nada, pero tu móvil lo nota: los relojes de los satélites del GPS se desfasan 38
// millonésimas de segundo cada día. Sin corregirlo, tu mapa fallaría unos 10 kilómetros al día."
// Over the real Earth at night (NASA iss030e055569), your phone rises with its map, and on the map, you. "nota": it
// buzzes. "satélites": a GPS satellite with a face slides in and its signal reaches the phone. "38": its clock
// runs ahead, +38 µs written beside it. "millonésimas" / "día": what that is, each day. "mapa": the map zooms in.
// "10": you slide away along the streets, a red line measuring 10 km behind you, and you look shocked.
import React from "react";
import { Img } from "remotion";
import { Travel, blurIn, countTo, ease, pop, prog, useScene } from "../../../src/engine";
import { Face, HAIR, LILAC, LW, OL, SKIN, Satellite } from "./cast";
import { asset, lerp, rnd } from "./kit";
import { BigNumber, P, Sky } from "./toon";

const PH = { x: 270, y: 800, w: 500, h: 900, r: 80, bezel: 18 };
const SC = { x: PH.x + PH.bezel, y: PH.y + PH.bezel, w: PH.w - 2 * PH.bezel, h: PH.h - 2 * PH.bezel };
const DOT = { x: SC.x + SC.w * 0.42, y: SC.y + SC.h * 0.46 };
const SAT = { x: 330, y: 620 };
const RED = "#FF4F6D";

/** a city as a phone map draws it, in colour: blocks, a yellow avenue, a river, two parks */
const MapView: React.FC<{ zoom: number; o: number }> = ({ zoom, o }) => {
  const streets: React.ReactNode[] = [];
  for (let i = -14; i <= 14; i++) {
    const off = i * 52 + rnd(i, 2) * 10;
    streets.push(<line key={`a${i}`} x1={-700} y1={off} x2={700} y2={off + 200} stroke="#FFFFFF" strokeWidth={i % 4 === 0 ? 12 : 6} />);
    streets.push(<line key={`b${i}`} x1={off} y1={-800} x2={off - 180} y2={800} stroke="#FFFFFF" strokeWidth={i % 5 === 0 ? 12 : 6} />);
  }
  return (
    <g opacity={o} transform={`translate(${DOT.x} ${DOT.y}) scale(${zoom})`}>
      <rect x={-800} y={-900} width={1600} height={1800} fill="#F3EEE4" />
      <path d="M 60 -420 l 190 -40 l 80 170 l -180 70 Z" fill="#A8E6A1" />
      <path d="M -360 -150 l 140 -20 l 50 130 l -150 36 Z" fill="#A8E6A1" />
      <path d="M -800 300 C -460 210 -280 380 -40 290 C 180 210 360 350 800 240 L 800 380 C 360 470 180 340 -40 420 C -280 500 -460 350 -800 440 Z" fill="#9AD5FF" />
      {streets}
      <path d="M -800 -460 L 800 140" stroke="#FFD23F" strokeWidth={22} />
      <path d="M -800 -460 L 800 140" stroke="#F2B640" strokeWidth={4} />
      <path d="M -280 -900 C -210 -320 -130 120 -60 900" stroke="#FFD23F" strokeWidth={18} fill="none" />
      <text x={90} y={-290} fill="#6B6290" fontFamily="Figtree, sans-serif" fontSize={30} fontWeight={800}>Parque</text>
      <text x={-520} y={190} fill="#4A7FB5" fontFamily="Figtree, sans-serif" fontSize={30} fontWeight={800}>Río</text>
    </g>
  );
};

/** you, as the pin on the map: your face in a ring */
const MePin: React.FC<{ x: number; y: number; f: number; shock: number; ring: string }> = ({ x, y, f, shock, ring }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={70 + 10 * Math.sin(f / 10)} fill={ring} opacity={0.22} />
    <circle r={48} fill="#FFFFFF" stroke={OL} strokeWidth={LW} />
    <circle r={38} fill={ring} />
    <circle cy={4} r={30} fill={SKIN} stroke={OL} strokeWidth={4} />
    <path d="M -30 -2 C -32 -40 32 -42 30 -4 C 18 -16 6 -20 0 -12 C -10 -22 -22 -16 -30 -2 Z" fill={HAIR} stroke={OL} strokeWidth={4} />
    <Face x={0} y={6} r={6} f={f} mood={shock > 0.5 ? "wow" : "happy"} gap={1.7} cheeks={false} seed={2} />
  </g>
);

export const Gps: React.FC = () => {
  const { f, cue, endsOn, scene } = useScene();
  const t = {
    movil: cue("móvil"),
    nota: cue("nota:"),
    sat: cue("satélites"),
    gps: cue("GPS"),
    n38: cue("38"),
    mill: cue("millonésimas"),
    dia: cue("día."),
    mapa: cue("mapa"),
    n10: cue("10"),
  };
  const enter = scene.from - 6;
  const lit = 0.6 * prog(f, enter + 4, 12, ease.out) + 0.4 * prog(f, t.movil - 4, 10, ease.out);
  const buzz = f >= t.nota && f < t.nota + 18 ? Math.sin((f - t.nota) * 2.3) * 9 * (1 - (f - t.nota) / 18) : 0;
  const ahead = countTo(f, endsOn("38", 30), 30, 0, 38);
  const zoom = lerp(1, 1.12, prog(f, t.mapa - 6, 24, ease.inOut));
  const drift = prog(f, endsOn("10", 40), 40, ease.inOut) + 0.22 * prog(f, t.n10 + 4, 70, ease.out);
  const dx = 150 * drift;
  const dy = 250 * drift;
  const km = countTo(f, endsOn("10", 40), 40, 0, 10);
  const shock = prog(f, endsOn("10", 40), 10);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Sky f={f} seed={8} />
      {/* the Earth at night, under everything */}
      <Img src={asset("night-lights.jpg")} style={{ position: "absolute", left: -260 + ((f * 0.25) % 80), top: 1080, width: 1700, height: (1700 * 1277) / 1920, opacity: 0.9 * prog(f, enter, 16, ease.out), transform: `translateY(${(1 - prog(f, enter, 20, ease.out)) * 120}px)`, filter: "saturate(1.4)" }} />
      <div style={{ position: "absolute", left: 0, top: 1040, width: 1080, height: 260, background: "linear-gradient(180deg, #1D0E4F 0%, rgba(29,14,79,0) 100%)" }} />

      {/* the signal, from the satellite to the phone */}
      {f >= t.gps && (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          {Array.from({ length: 4 }, (_, i) => {
            const ph = ((f - t.gps) / 34 + i / 4) % 1;
            return <path key={i} d={`M ${SAT.x - 60 - ph * 160} ${SAT.y + 120 + ph * 180} Q ${SAT.x} ${SAT.y + 160 + ph * 260} ${SAT.x + 60 + ph * 160} ${SAT.y + 120 + ph * 180}`} fill="none" stroke={P.cyan} strokeWidth={8} strokeLinecap="round" opacity={0.85 * (1 - ph) * prog(f, t.gps, 10)} />;
          })}
        </svg>
      )}

      {/* the phone */}
      <Travel at={enter} from="bottom" dist={420} dur={16} style={{ position: "absolute", left: 0, top: 0 }}>
        <div style={{ position: "absolute", left: PH.x + buzz, top: PH.y, width: PH.w, height: PH.h, transform: `rotate(${buzz * 0.3 - 3}deg)` }}>
          <div style={{ position: "absolute", left: 14, top: 14, width: PH.w, height: PH.h, borderRadius: PH.r, background: "#B7AFD4", border: `${LW}px solid ${OL}` }} />
          <div style={{ position: "absolute", left: 0, top: 0, width: PH.w, height: PH.h, borderRadius: PH.r, background: `linear-gradient(150deg, #FF9FCB 0%, #FF7EB6 50%, #E85A9C 100%)`, border: `${LW}px solid ${OL}` }} />
          <div style={{ position: "absolute", left: PH.bezel, top: PH.bezel, width: SC.w - 14, height: SC.h - 14, borderRadius: PH.r - PH.bezel, overflow: "hidden", border: `${LW - 2}px solid ${OL}`, background: "#F3EEE4" }}>
            <svg width={SC.w} height={SC.h} viewBox={`${SC.x} ${SC.y} ${SC.w} ${SC.h}`} style={{ position: "absolute", left: 0, top: 0 }}>
              <MapView zoom={zoom} o={lit} />
              {f >= endsOn("10", 40) && (
                <g opacity={shock}>
                  <circle cx={DOT.x} cy={DOT.y} r={40} fill="none" stroke={OL} strokeWidth={5} strokeDasharray="10 8" />
                  <text x={DOT.x} y={DOT.y - 58} textAnchor="middle" fill={OL} fontFamily="Figtree, sans-serif" fontSize={34} fontWeight={800}>aquí estás</text>
                </g>
              )}
              {drift > 0 && <line x1={DOT.x} y1={DOT.y} x2={DOT.x + dx} y2={DOT.y + dy} stroke={RED} strokeWidth={10} strokeDasharray="18 12" strokeLinecap="round" />}
              <g opacity={lit}>
                <MePin x={DOT.x + dx} y={DOT.y + dy} f={f} shock={shock} ring={drift > 0.15 ? RED : "#2E7AEA"} />
              </g>
            </svg>
            <div style={{ position: "absolute", left: SC.w / 2 - 70, top: 16, width: 120, height: 34, borderRadius: 20, background: OL }} />
            <div style={{ position: "absolute", left: 22, right: 36, bottom: 34, height: 82, borderRadius: 26, background: "#FFFFFF", border: `5px solid ${OL}`, display: "flex", alignItems: "center", paddingLeft: 26, fontFamily: "Figtree, sans-serif", fontWeight: 700, fontSize: 32, color: "#8E86AE", opacity: lit }}>
              Buscar en Mapas
            </div>
          </div>
        </div>
      </Travel>

      {/* the distance it would be off */}
      {f >= endsOn("10", 40) && (
        <div style={{ position: "absolute", inset: 0, ...blurIn(f, endsOn("10", 40), { dur: 8, rise: 12 }) }}>
          <BigNumber x={1040} y={1340} anchor="right" value={`${Math.round(km)}`} unit="km" note="de error" color={RED} size={130} />
        </div>
      )}

      {/* the satellite, and its clock running ahead */}
      <Travel at={t.sat - 10} from="left" dist={380} dur={16} style={{ position: "absolute", left: 0, top: 0 }}>
        <Satellite f={f} x={SAT.x} y={SAT.y} s={0.82} rot={-8 + 3 * Math.sin(f / 60)} mood={f >= t.n38 ? "wow" : "happy"} look={f >= t.n38 ? [0.8, -0.2] : [0.3, 0.8]} />
        <div style={{ position: "absolute", left: SAT.x - 60, top: SAT.y + 104, padding: "2px 22px", borderRadius: 999, background: LILAC, border: `${LW - 2}px solid ${OL}`, fontFamily: "Figtree, sans-serif", fontWeight: 900, fontSize: 38, color: OL, ...pop(f, t.gps, { dur: 8 }) }}>GPS</div>
      </Travel>
      {f >= endsOn("38", 30) && (
        <div style={{ position: "absolute", inset: 0, ...blurIn(f, endsOn("38", 30), { dur: 8, rise: 12 }) }}>
          <BigNumber x={1040} y={560} anchor="right" value={`+${Math.round(ahead)}`} unit="µs" color={P.amber} size={120} />
          <div style={{ position: "absolute", right: 40, top: 700, textAlign: "right", fontFamily: "Figtree, sans-serif", fontSize: 38, fontWeight: 800, lineHeight: "46px", color: "#FFE3A3", textShadow: "0 0 18px rgba(12,6,44,1)", ...blurIn(f, t.mill, { dur: 8 }) }}>
            millonésimas
            <br />
            de segundo
            <div style={{ color: "#FFFFFF", ...blurIn(f, t.dia, { dur: 8 }) }}>cada día</div>
          </div>
        </div>
      )}
    </div>
  );
};
