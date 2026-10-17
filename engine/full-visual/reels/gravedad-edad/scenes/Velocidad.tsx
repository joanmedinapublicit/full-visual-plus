// Scene `velocidad`: "¿Cómo se puede ser más joven y más viejo a la vez? Pues la estación espacial va a unos 28.000
// kilómetros por hora, y cuanto más rápido vas, más despacio pasa tu tiempo. Así que cada seis meses allí arriba
// envejeces unas 5 milésimas de segundo menos."
// The question: you, puzzled, between the stopwatch ("joven", cyan) and a tired old femur ("viejo", amber).
// "estación": they clear and the Earth arrives with the station circling it; 28.000 km/h counts up under it;
// "rápido": the station races, leaving a trail. "despacio": two alarm clocks, one on Earth and one up there, the
// station's running slower. "meses": the calendar flips to 6. "5": −0,005 s is written under the station's clock.
import React from "react";
import { blurOut, countTo, ease, pop, prog, useScene } from "../../../src/engine";
import { Astro, Calendar, OL, Stopwatch } from "./cast";
import { AlarmClock, Femur, Station } from "./cast2";
import { es, lerp } from "./kit";
import { BigNumber, Globe, P, Sky } from "./toon";

export const Velocidad: React.FC = () => {
  const { f, cue, endsOn, scene } = useScene();
  const t = {
    joven: cue("joven"),
    viejo: cue("viejo"),
    vez: cue("vez?"),
    estacion: cue("estación"),
    n28: cue("28.000"),
    hora: cue("hora,"),
    rapido: cue("rápido"),
    despacio: cue("despacio"),
    seis: cue("seis"),
    meses: cue("meses"),
    n5: cue("5"),
  };
  const enter = scene.from - 6;

  // ---- the question
  const qOut = prog(f, t.estacion - 8, 12, ease.in);
  const qO = 1 - qOut;
  const lookA: [number, number] = f < t.viejo ? [-0.8, 0.1] : [0.8, 0.1];

  // ---- the Earth and the station
  const gIn = prog(f, t.estacion - 6, 18, ease.out);
  const toTop = prog(f, t.despacio - 10, 22, ease.inOut);
  const gx = 540;
  const gy = lerp(1080, 760, toTop);
  const gr = lerp(300, 190, toTop) * lerp(0.6, 1, gIn);
  // the station's angle: steady, then racing from "rápido"
  const race = prog(f, t.rapido - 4, 20, ease.in) * (1 - prog(f, t.despacio, 30, ease.out));
  const R = t.despacio + 30 - t.rapido;
  const theta = (f - t.estacion) * 0.035 + 0.07 * R * prog(f, t.rapido - 4, R, ease.inOut);
  const orx = gr * 1.55;
  const ory = gr * 0.5;
  const sx = gx + Math.cos(theta) * orx;
  const sy = gy + Math.sin(theta) * ory - Math.cos(theta) * ory * 0.2;
  const behind = Math.sin(theta) < 0;
  const speed = countTo(f, endsOn("28.000", 40), 40, 0, 28000);
  const station = (
    <Station f={f} x={sx} y={sy} s={lerp(0.4, 0.62, gIn) * (gr / 300) * (behind ? 0.85 : 1)} rot={-12 + Math.cos(theta) * 6} mood={race > 0.3 ? "wow" : "happy"} look={[Math.cos(theta) < 0 ? 0.6 : -0.6, 0]} />
  );

  // ---- the two clocks
  const cIn = prog(f, t.despacio - 6, 14, ease.back);
  const clockT = (f - t.despacio) / 60;
  const younger = countTo(f, endsOn("5", 30), 30, 0, 0.005);
  const run = countTo(f, t.seis - 4, Math.max(8, t.meses - t.seis + 4), 0, 6.99);
  const calIn = prog(f, t.seis - 8, 10, ease.back);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Sky f={f} seed={5} speed={1 + 6 * race} streak={race * 0.6} />

      {/* the question: you between younger and older */}
      {qO > 0 && (
        <div style={{ position: "absolute", inset: 0, ...(qOut > 0 ? blurOut(f, t.estacion - 8, { dur: 12 }) : {}) }}>
          <Astro id="vq" f={f} x={520} y={1030} s={0.74} rot={-4 + 3 * Math.sin(f / 50)} look={lookA} mood={f < t.vez ? "worried" : "wow"} />
          <div style={{ position: "absolute", inset: 0, ...pop(f, t.joven - 2, { dur: 9 }) }}>
            <Stopwatch f={f} x={200} y={790} r={112} a={-200} glow={prog(f, t.joven, 10)} mood="happy" rot={-10} />
            <BigNumber x={200} y={950} value="joven" color={P.cyan} size={64} />
          </div>
          <div style={{ position: "absolute", inset: 0, ...pop(f, t.viejo - 2, { dur: 9 }) }}>
            <Femur id="vqf" f={f} x={880} y={900} s={0.72} rot={8} mood="tired" loss={0.7} old glow={P.amber} />
            <BigNumber x={880} y={1250} value="viejo" color={P.amber} size={64} />
          </div>
          {f >= t.vez - 4 && (
            <div style={{ position: "absolute", left: 470, top: 470 + 10 * Math.sin(f / 9), fontFamily: "Figtree, sans-serif", fontWeight: 900, fontSize: 150, color: "#FF7EB6", WebkitTextStroke: `8px ${OL}`, paintOrder: "stroke", ...pop(f, t.vez - 4, { dur: 10, from: 0.3 }) }}>
              ?
            </div>
          )}
        </div>
      )}

      {/* the Earth with the station going round it */}
      {gIn > 0 && (
        <div style={{ position: "absolute", inset: 0, opacity: gIn }}>
          {behind && station}
          <Globe f={f} cx={gx} cy={gy} r={gr} spin={0.06} />
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
            <ellipse cx={gx} cy={gy} rx={orx} ry={ory} fill="none" stroke={P.cyan} strokeWidth={4} strokeDasharray="14 14" opacity={0.6} strokeDashoffset={-f * 2} />
            {race > 0.05 &&
              Array.from({ length: 10 }, (_, i) => {
                const a = theta - (i + 1) * 0.07;
                return <circle key={i} cx={gx + Math.cos(a) * orx} cy={gy + Math.sin(a) * ory - Math.cos(a) * ory * 0.2} r={14 - i} fill={P.cyan} opacity={race * (1 - i / 10) * 0.8} />;
              })}
          </svg>
          {!behind && station}
          {f >= endsOn("28.000", 40) && (
            <BigNumber x={540} y={lerp(1420, 1000, toTop)} value={es(speed)} unit="km/h" color={P.amber} size={lerp(120, 0.001, prog(f, t.despacio - 10, 12))} style={{ opacity: 1 - prog(f, t.despacio - 10, 10) }} />
          )}
        </div>
      )}

      {/* two clocks: the Earth's and the station's */}
      {cIn > 0 && (
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", inset: 0, transform: `scale(${cIn})`, transformOrigin: "270px 1160px" }}>
            <AlarmClock f={f} x={270} y={1160} r={140} t={clockT * 6} color="#5CC8FF" mood="calm" />
            <BigNumber x={270} y={1370} value="Tierra" color="#9BE3FF" size={54} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `scale(${cIn})`, transformOrigin: "810px 1160px" }}>
            <AlarmClock f={f} x={810} y={1160} r={140} t={clockT * 4.2} color={P.cyan} mood={f >= t.n5 ? "proud" : "happy"} ring={prog(f, t.n5, 6) * (1 - prog(f, t.n5 + 30, 10))} />
            <BigNumber x={810} y={1370} value="estación" color={P.cyan} size={54} />
          </div>
          {f >= endsOn("5", 30) && (
            <BigNumber x={810} y={1450} value={`−${es(younger, 3)}`} unit="s" color={P.cyan} size={78} style={{ opacity: prog(f, endsOn("5", 30), 6) }} />
          )}
        </div>
      )}
      {calIn > 0 && <Calendar f={f} x={540} y={1150} n={Math.min(6, Math.floor(run))} flip={run < 6 ? run % 1 : 0} s={0.7 * calIn} rot={4 * Math.sin(f / 30)} mood={f >= t.meses ? "happy" : "wow"} />}
    </div>
  );
};
