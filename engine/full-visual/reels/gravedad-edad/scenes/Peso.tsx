// Scene `peso`: "Pero sin gravedad no solo cambia el tiempo. Tus huesos se mantienen fuertes porque cada paso los
// carga con tu peso, como un gimnasio invisible. En el espacio no pesas nada, y según la NASA pierdes entre un 1 y
// un 1,5% de densidad en los huesos cada mes."
// "gravedad": Newton's apple drops and bounces. "tiempo": the stopwatch slides away. "huesos": your femur, the second
// hero, arrives big. "fuertes": it flexes. "paso" and "carga": a boot stamps on it twice and it squashes. "peso":
// it takes the load with a grin. "gimnasio": a dumbbell in its little arms, lifting. "espacio": the floor goes, it
// floats and turns; the scale under it runs to 0 kg on "nada". "NASA": holes open in it month by month, −1,5 %
// written in amber, "cada mes" under it.
import React from "react";
import { blurIn, blurOut, countTo, ease, pop, prog, useScene } from "../../../src/engine";
import { OL, Stopwatch } from "./cast";
import { Apple, Femur, Scale } from "./cast2";
import { es, lerp } from "./kit";
import { BigNumber, P, Sky } from "./toon";

export const Peso: React.FC = () => {
  const { f, cue, endsOn, scene } = useScene();
  const t = {
    gravedad: cue("gravedad"),
    tiempo: cue("tiempo."),
    huesos: cue("huesos"),
    fuertes: cue("fuertes"),
    paso: cue("paso"),
    carga: cue("carga"),
    peso: cue("peso,"),
    gimnasio: cue("gimnasio"),
    invisible: cue("invisible."),
    espacio: cue("espacio"),
    nada: cue("nada,"),
    nasa: cue("NASA"),
    pct: cue("1,5%"),
    mes: cue("mes."),
  };
  const enter = scene.from - 6;

  // the apple: falls on "gravedad", bounces twice, rolls off as the femur arrives
  const fall = prog(f, t.gravedad - 14, 16, ease.in);
  const bounce = f > t.gravedad + 2 ? Math.abs(Math.sin((f - t.gravedad - 2) / 7)) * 90 * Math.exp(-(f - t.gravedad - 2) / 18) : 0;
  const appleY = lerp(560, 1300, fall) - bounce;
  const appleGone = prog(f, t.huesos - 8, 12, ease.in);

  // the stopwatch from before, sliding aside on "tiempo"
  const swOut = prog(f, t.tiempo, 14, ease.in);

  // the femur
  const fIn = prog(f, t.huesos - 6, 14, ease.back);
  const space = prog(f, t.espacio - 6, 30, ease.inOut);
  const stomp = (at: number) => (f >= at - 4 ? Math.max(0, 1 - Math.abs(f - at - 2) / 6) : 0);
  const squash = Math.max(stomp(t.paso), stomp(t.carga), 0.6 * prog(f, t.peso - 2, 6) * (1 - prog(f, t.peso + 18, 10)));
  const bootY = (at: number) => lerp(700, 745, prog(f, at - 8, 8, ease.in)) - 60 * prog(f, at + 6, 14, ease.out);
  const bootO = (at: number) => prog(f, at - 10, 4) * (1 - prog(f, at + 12, 8));
  const arms = prog(f, t.fuertes - 4, 10, ease.out);
  const bell = prog(f, t.gimnasio - 6, 10, ease.back) * (1 - space * 0.9);
  const lift = f >= t.gimnasio ? 0.5 + 0.5 * Math.sin((f - t.gimnasio) / 9) : 0;
  const loss = prog(f, t.nasa, t.mes - t.nasa + 10, ease.inOut) * 0.55;
  const fx = 540;
  const fy = lerp(1110, 960, space) + space * 18 * Math.sin(f / 30);
  const frot = space * (10 * Math.sin(f / 50) + 8);
  const mood = f < t.fuertes ? "happy" : f < t.espacio ? "proud" : f < t.nasa ? "wow" : "worried";

  // the scale under it, in space
  const scIn = prog(f, t.espacio - 4, 12, ease.back);
  const kg = countTo(f, endsOn("nada,", 26), 26, 70, 0);
  const pct = countTo(f, endsOn("1,5%", 30), 30, 0, 1.5);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Sky f={f} seed={11} />
      {/* the ground of the Earth, until space takes it */}
      <div style={{ position: "absolute", left: -40, top: lerp(1400, 2000, space), width: 1160, height: 700, borderRadius: "50% 50% 0 0 / 120px 120px 0 0", background: "linear-gradient(180deg, #7ED957 0%, #4CAF50 40%, #2E7D32 100%)", border: `7px solid ${OL}` }} />

      {/* the stopwatch, still here from the last scene, leaving */}
      {swOut < 1 && (
        <div style={{ position: "absolute", inset: 0, transform: `translate(${-500 * swOut}px, ${-200 * swOut}px) scale(${1 - 0.5 * swOut})`, transformOrigin: "200px 700px", opacity: 1 - swOut, ...blurIn(f, enter, { dur: 8 }) }}>
          <Stopwatch f={f} x={220} y={720} r={110} a={-200} glow={0.4} mood="calm" rot={-8} />
        </div>
      )}

      {/* Newton's apple */}
      {f >= t.gravedad - 14 && appleGone < 1 && <Apple f={f} x={640 + 400 * appleGone} y={appleY} s={1.5} rot={fall * 30 + appleGone * 120} mood={f < t.gravedad ? "wow" : "happy"} />}

      {/* the scale, in space */}
      {scIn > 0 && (
        <div style={{ position: "absolute", inset: 0 }}>
          <Scale f={f} x={540} y={1400} s={1.1 * scIn} kg={kg} mood={f >= t.nada ? "wow" : "happy"} />
          {f >= endsOn("nada,", 26) && (
            <div style={{ position: "absolute", inset: 0, ...blurIn(f, endsOn("nada,", 26), { dur: 8 }), ...(f >= t.nasa - 8 ? blurOut(f, t.nasa - 8, { dur: 10 }) : {}) }}>
              <BigNumber x={880} y={1300} value="0" unit="kg" color={P.cyan} size={110} />
            </div>
          )}
        </div>
      )}

      {/* the femur */}
      {fIn > 0 && <Femur id="pf" f={f} x={fx} y={fy} s={1.05 * fIn} rot={frot} mood={mood} look={f < t.espacio ? [0, -0.6] : [0.4, 0.5]} loss={loss} squash={squash} arms={arms} dumbbell={bell} lift={lift} band={f >= t.gimnasio} glow={f >= t.nasa ? P.amber : undefined} />}

      {/* the boot that stamps on it */}
      {[t.paso, t.carga].map((at) =>
        f >= at - 10 && f < at + 22 ? (
          <svg key={at} width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
            <g transform={`translate(540 ${bootY(at)})`} opacity={bootO(at)}>
              <rect x={-120} y={-220} width={240} height={180} rx={40} fill="#E6E1F5" stroke={OL} strokeWidth={7} />
              <rect x={-130} y={-60} width={260} height={50} rx={18} fill="#FF7A2F" stroke={OL} strokeWidth={7} />
              <path d="M -150 -10 L 150 -10 L 150 40 L -150 40 Z" fill="#7C73A6" stroke={OL} strokeWidth={7} />
            </g>
            {f >= at && f < at + 14 &&
              [-1, 1].map((sd) => <path key={sd} d={`M ${540 + sd * 150} 760 l ${sd * 60} -30 M ${540 + sd * 160} 800 l ${sd * 70} 0`} stroke="#FFD23F" strokeWidth={10} strokeLinecap="round" opacity={1 - (f - at) / 14} />)}
          </svg>
        ) : null,
      )}

      {/* what the NASA says it loses */}
      {f >= endsOn("1,5%", 30) && (
        <div style={{ position: "absolute", inset: 0, ...blurIn(f, endsOn("1,5%", 30), { dur: 8, rise: 12 }) }}>
          <BigNumber x={1040} y={1180} anchor="right" value={`−${es(pct, 1)}`} unit="%" color={P.amber} size={130} />
          <div style={{ position: "absolute", right: 40, top: 1330, fontFamily: "Figtree, sans-serif", fontSize: 44, fontWeight: 800, color: "#FFE3A3", textShadow: "0 0 18px rgba(12,6,44,1)", ...pop(f, t.mes - 2, { dur: 8 }) }}>cada mes</div>
          <div style={{ position: "absolute", right: 40, top: 1392, fontFamily: "Figtree, sans-serif", fontSize: 32, fontWeight: 700, color: "#C9C3DD", textShadow: "0 0 18px rgba(12,6,44,1)" }}>según la NASA</div>
        </div>
      )}
    </div>
  );
};
