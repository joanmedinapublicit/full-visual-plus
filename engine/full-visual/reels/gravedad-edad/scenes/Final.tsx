// Scene `final`: "Así que vuelves unas milésimas más joven que tus amigos, pero con los huesos como si hubieran
// pasado veinte años."
// You come home: the astronaut drops in over the Earth with your three friends waving below. "milésimas": the
// stopwatch runs back to −0,005 s, written in cyan. "amigos": they look up at you. "huesos": the scan again, your
// skeleton under the glass. "veinte": the bones yellow and +20 años is written in amber: the hook, answered.
import React from "react";
import { countTo, ease, prog, useScene } from "../../../src/engine";
import { Astro, HAND_L, Stopwatch, astroPt } from "./cast";
import { Friend } from "./cast2";
import { es, lerp } from "./kit";
import { BigNumber, Globe, P, Sky } from "./toon";

export const Final: React.FC = () => {
  const { f, cue, endsOn, scene } = useScene();
  const t = { vuelves: cue("vuelves"), mil: cue("milésimas"), amigos: cue("amigos,"), huesos: cue("huesos"), veinte: cue("veinte") };
  const enter = scene.from - 6;
  const drop = prog(f, enter, 40, ease.out);
  const ax = 560 + 12 * Math.sin(f / 60);
  const ay = lerp(720, 860, drop) + 8 * Math.sin(f / 40);
  const s = 0.86;
  const rot = lerp(14, -6, drop);
  const xray = prog(f, t.huesos - 4, 20, ease.inOut);
  const loss = prog(f, endsOn("veinte", 30), 30, ease.inOut);
  const younger = countTo(f, endsOn("milésimas", 24), 24, 0, 0.005);
  const handA = -360 * countTo(f, endsOn("milésimas", 24), 24, 0, 1.6, ease.out);
  const older = countTo(f, endsOn("veinte", 30), 30, 0, 20);
  const handL = astroPt(ax, ay, s, rot, HAND_L[0], HAND_L[1]);
  const friendsIn = prog(f, enter + 6, 16, ease.back);
  const lookUp: [number, number] = f >= t.amigos ? [0.2, -1] : [0, 0];

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Sky f={f} seed={3} />
      <Globe f={f} cx={540} cy={2140} r={900} />
      <Astro id="fn" f={f} x={ax} y={ay} s={s} rot={rot} xray={xray} loss={loss} look={[0, 0.6]} mood={f < t.huesos ? "happy" : "wow"} wave={f >= t.amigos ? 0.6 + 0.4 * Math.sin(f / 6) : 0} />
      <Stopwatch f={f} x={handL[0] - 10} y={handL[1] + 40} r={84} a={handA} glow={prog(f, t.mil, 12)} />
      {f >= endsOn("milésimas", 24) && <BigNumber x={50} y={handL[1] + 150} anchor="left" value={`−${es(younger, 3)}`} unit="s" note="más joven" color={P.cyan} size={86} />}
      {/* your friends, on Earth */}
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - friendsIn) * 300}px)` }}>
        <Friend f={f} x={210} y={1500} s={0.8} hoodie="#FFD23F" hair="#2B1A12" skin="#C98E6A" style="curly" seed={1} look={lookUp} mood={f >= t.amigos ? "wow" : "happy"} />
        <Friend f={f} x={540} y={1560} s={0.86} hoodie="#5CC8FF" hair="#E8B04A" skin="#FFD2B0" style="long" seed={2} look={lookUp} />
        <Friend f={f} x={870} y={1500} s={0.8} hoodie="#7CFFB2" hair="#3A2418" skin="#8D5A3B" style="short" seed={3} look={lookUp} mood={f >= t.amigos ? "wow" : "happy"} />
      </div>
      {f >= endsOn("veinte", 30) && <BigNumber x={1030} y={980} anchor="right" value={`+${Math.round(older)}`} unit="años" note="en tus huesos" color={P.amber} size={130} style={{ opacity: prog(f, endsOn("veinte", 30), 8) }} />}
    </div>
  );
};
