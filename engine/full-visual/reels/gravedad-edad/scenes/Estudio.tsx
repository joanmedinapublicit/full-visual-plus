// Scene `estudio`: "Un estudio con 17 astronautas vio que en seis meses perdían lo que una persona mayor en veinte
// años, y un año después solo recuperaban la mitad."
// "17": seventeen little astronauts pop in, one after another, the last on the word. "seis meses": they clear and
// an astronaut's femur stands on the left, "6 meses en el espacio"; "perdían": its holes open. "mayor": an old femur
// with glasses and a stick joins it on the right, "20 años en la Tierra" counting on "veinte", the same holes. "año
// después": the old one leaves and the astronaut's fills back in, but only to half, "la mitad" on the word.
import React from "react";
import { blurIn, blurOut, countTo, ease, pop, prog, stagger, useScene } from "../../../src/engine";
import { Astro } from "./cast";
import { Femur } from "./cast2";
import { lerp } from "./kit";
import { BigNumber, P, Sky } from "./toon";

const GRID = Array.from({ length: 17 }, (_, i) => {
  const row = i < 6 ? 0 : i < 12 ? 1 : 2;
  const col = i < 6 ? i : i < 12 ? i - 6 : i - 12;
  const n = row === 2 ? 5 : 6;
  return { x: 540 + (col - (n - 1) / 2) * 160, y: 720 + row * 230 };
});

export const Estudio: React.FC = () => {
  const { f, cue, endsOn, scene } = useScene();
  const t = {
    n17: cue("17"),
    seis: cue("seis"),
    perdian: cue("perdían"),
    persona: cue("persona"),
    mayor: cue("mayor"),
    veinte: cue("veinte"),
    despues: cue("después"),
    mitad: cue("mitad."),
  };
  const enter = scene.from - 6;
  const crowdStart = endsOn("17", 16 * 4 + 8);
  const crowdOut = prog(f, t.seis - 8, 12, ease.in);
  const count = Math.min(17, Math.max(0, Math.floor((f - crowdStart) / 4) + 1));

  const leftIn = prog(f, t.seis - 4, 12, ease.back);
  const lossL = prog(f, t.perdian - 4, 30, ease.inOut) * 0.7 - prog(f, endsOn("mitad.", 40), 40, ease.inOut) * 0.35;
  const rightIn = prog(f, t.persona - 6, 12, ease.back);
  const rightOut = prog(f, t.despues - 10, 14, ease.in);
  const lossR = prog(f, t.persona, 30, ease.inOut) * 0.7;
  const years = countTo(f, endsOn("veinte", 26), 26, 0, 20);
  const center = prog(f, t.despues - 6, 20, ease.inOut);
  const lx = lerp(290, 540, center);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Sky f={f} seed={13} />

      {/* seventeen astronauts */}
      {crowdOut < 1 && (
        <div style={{ position: "absolute", inset: 0, ...(crowdOut > 0 ? blurOut(f, t.seis - 8, { dur: 12 }) : {}) }}>
          {GRID.map((g, i) =>
            i < count ? (
              <div key={i} style={{ position: "absolute", inset: 0, ...pop(f, stagger(crowdStart, i, 4), { dur: 8, from: 0.3 }) }}>
                <Astro id={`c${i}`} f={f + i * 13} x={g.x} y={g.y} s={0.24} rot={-10 + 20 * ((i * 7) % 5) / 4} look={[(i % 3) - 1, 0.2]} mood={i % 4 === 0 ? "wow" : "happy"} />
              </div>
            ) : null,
          )}
          {f >= t.n17 - 2 && <BigNumber x={540} y={1330} value="17" unit="astronautas" color={P.cyan} size={130} style={{ opacity: prog(f, t.n17 - 2, 6) }} />}
        </div>
      )}

      {/* the astronaut's femur, after six months up there */}
      {leftIn > 0 && (
        <div style={{ position: "absolute", inset: 0 }}>
          <Femur id="ef" f={f} x={lx} y={940} s={0.95 * leftIn} rot={-4} mood={f < t.perdian ? "happy" : f < t.despues ? "worried" : f < t.mitad ? "calm" : "proud"} loss={Math.max(0, lossL)} band glow={P.cyan} />
          <div style={{ position: "absolute", inset: 0, opacity: 1 - center }}>
            <div style={{ position: "absolute", inset: 0, ...blurIn(f, t.seis, { dur: 8 }) }}>
              <BigNumber x={290} y={1290} value="6" unit="meses" note="en el espacio" color={P.cyan} size={100} />
            </div>
          </div>
        </div>
      )}

      {/* an old person's femur, after twenty years down here */}
      {rightIn > 0 && rightOut < 1 && (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - rightOut, transform: `translateX(${rightOut * 300}px)` }}>
          <Femur id="eo" f={f} x={790} y={940} s={0.95 * rightIn} rot={6} mood="tired" loss={lossR} old glow={P.amber} />
          {f >= endsOn("veinte", 26) && <BigNumber x={790} y={1290} value={`${Math.round(years)}`} unit="años" note="en la Tierra" color={P.amber} size={100} style={{ opacity: prog(f, endsOn("veinte", 26), 6) }} />}
        </div>
      )}

      {/* a year later: only half of it back */}
      {f >= t.despues - 4 && (
        <div style={{ position: "absolute", inset: 0, ...blurIn(f, t.despues - 4, { dur: 8 }) }}>
          <BigNumber x={540} y={560} value="1 año" note="después" color="#FFE3A3" size={84} />
        </div>
      )}
      {f >= endsOn("mitad.", 8) && (
        <div style={{ position: "absolute", inset: 0, ...pop(f, endsOn("mitad.", 8), { dur: 10 }) }}>
          <BigNumber x={540} y={1300} value="solo la mitad" color={P.amber} size={92} />
        </div>
      )}
    </div>
  );
};
