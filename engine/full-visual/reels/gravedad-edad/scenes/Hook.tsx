// Scene `hook`: "Si te vas seis meses al espacio, vuelves más joven que tus amigos, pero con los huesos como si
// hubieran pasado veinte años."
// Frame 0: you, a drawn astronaut, tumbling at the camera out of a violet nebula, the real Earth turning below.
// "meses": the calendar at your hand flips to 6. "espacio": you settle and look at us. "joven": your stopwatch
// runs backwards and −0,005 s is written beside it in cyan. "huesos": a scan line turns the suit to glass and the
// skeleton shows. "veinte": the bones yellow and empty out while +20 años is written over the Earth in amber.
import React from "react";
import { countTo, ease, prog, useScene } from "../../../src/engine";
import { es, lerp } from "./kit";
import { Astro, Calendar, HAND_L, Stopwatch, astroPt } from "./cast";
import { BigNumber, Globe, P, Sky } from "./toon";

export const Hook: React.FC = () => {
  const { f, cue, endsOn, scene } = useScene();
  const t = { meses: cue("meses"), espacio: cue("espacio,"), joven: cue("joven"), huesos: cue("huesos"), veinte: cue("veinte") };
  const life = (f - scene.from) / Math.max(1, scene.to - scene.from);

  // you come tumbling out of the nebula and settle as "espacio" is said
  const arrive = prog(f, -12, t.espacio + 16, ease.out);
  const s = lerp(0.42, 0.98, arrive) + 0.05 * life;
  const rot = lerp(-70, -8, arrive) + 6 * Math.sin(f / 80);
  const ax = lerp(700, 520, arrive) + 14 * Math.sin(f / 60);
  const ay = lerp(820, 1000, arrive) + 10 * Math.sin(f / 45);
  const streak = 1 - prog(f, 0, t.espacio, ease.out);
  const settle = prog(f, t.espacio, 10);
  const look: [number, number] = [lerp(0.6, -0.1, settle), lerp(-0.4, 0.3, settle)];

  const run = countTo(f, 2, Math.max(8, t.meses - 2), 0, 6.99);
  const months = Math.min(6, Math.floor(run));
  const flip = months < 6 ? run % 1 : 0;

  const xray = prog(f, t.huesos - 4, 22, ease.inOut);
  const scanY = lerp(380, 1420, prog(f, t.huesos - 6, 26, ease.inOut));
  const loss = prog(f, endsOn("veinte", 30), 34, ease.inOut);
  const younger = countTo(f, endsOn("joven", 26), 26, 0, 0.005);
  const handA = -360 * countTo(f, endsOn("joven", 26), 26, 0, 1.6, ease.out);
  const older = countTo(f, endsOn("veinte", 30), 30, 0, 20);

  const handL = astroPt(ax, ay, s, rot, HAND_L[0], HAND_L[1]);
  const watchIn = prog(f, endsOn("joven", 26) - 6, 12, ease.back);
  const calIn = prog(f, 0, 10, ease.back) * (1 - prog(f, t.huesos - 10, 10, ease.in));

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Sky f={f} seed={3} speed={1 + 16 * streak} streak={streak} />
      <Globe f={f} cx={540} cy={2140} r={900} />
      {/* the calendar at your hand */}
      {calIn > 0.01 && <Calendar f={f} x={190 + 10 * Math.sin(f / 40)} y={660 + 12 * Math.sin(f / 33)} n={months} flip={flip} rot={-12 + 8 * Math.sin(f / 50)} s={1.05 * calIn} />}
      <Astro id="hk" f={f} x={ax} y={ay} s={s} rot={rot} xray={xray} loss={loss} look={look} mood={f < t.espacio ? "wow" : "happy"} />
      {/* the scan line */}
      {xray > 0 && xray < 1 && (
        <div style={{ position: "absolute", left: 60, top: scanY - 4, width: 960, height: 8, borderRadius: 4, background: P.cyan, boxShadow: `0 0 40px 14px ${P.cyan}AA` }} />
      )}
      {/* younger: the stopwatch running back, and the time written beside it */}
      {watchIn > 0 && (
        <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, watchIn * 1.4) }}>
          <div style={{ position: "absolute", inset: 0, transform: `scale(${0.6 + 0.4 * watchIn})`, transformOrigin: `${handL[0]}px ${handL[1]}px` }}>
            <Stopwatch f={f} x={handL[0] - 10} y={handL[1] + 40} r={88} a={handA} glow={prog(f, t.joven, 12)} />
          </div>
          <BigNumber x={50} y={handL[1] + 160} anchor="left" value={`−${es(younger, 3)}`} unit="s" note="más joven" color={P.cyan} size={90} />
        </div>
      )}
      {/* older: written over the Earth */}
      {f >= endsOn("veinte", 30) && (
        <BigNumber x={1030} y={1000} anchor="right" value={`+${Math.round(older)}`} unit="años" note="en tus huesos" color={P.amber} size={130} style={{ opacity: prog(f, endsOn("veinte", 30), 8) }} />
      )}
    </div>
  );
};
