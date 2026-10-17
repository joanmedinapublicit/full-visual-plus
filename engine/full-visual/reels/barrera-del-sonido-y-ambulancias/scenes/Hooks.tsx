// The four openings (plan.md). Each one is already moving on frame 0: the field is simulated from well before it,
// so the circles, the front or the cone are on screen at full strength when the reel starts.
import React, { useMemo } from "react";
import { blurIn, blurOut, ease, pop, prog, useScene } from "../../../src/engine";
import { PAL, ParisMap, Person, Pill } from "./cast";
import { Field, camAt } from "./Field";
import { coneAngle, coneLag, frameWhenSourceAt, makeWorld } from "./waves";

const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const kmh = (m: number) => `${String(Math.round((m * 1225) / 5) * 5).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} km/h`;

/** 1. "Si una ambulancia fuera a 1.225 km por hora, no oirías su sirena hasta tenerla encima." */
export const Hook1: React.FC = () => {
  const { f, cue, scene } = useScene();
  const k = { num: cue("1.225"), sirena: cue("sirena"), encima: cue("encima.") };
  const Y = 960, LOCK = 470, S = 2.2;
  const world = useMemo(
    () => makeWorld({ c: 6, period: 7, startX: 3000, from: -320, to: scene.to + 30, keys: [{ f: k.num - 30, m: 0.97 }, { f: k.num, m: 1.0 }] }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [scene.index],
  );
  const m = world.m(f);
  const camX = camAt(world, f, LOCK);
  const sx = world.x(f) - camX;
  const youWX = world.x(k.encima) + 40; // the front is at the ambulance's nose: it reaches you as the ambulance does
  const youX = youWX - camX, youY = Y + 280;
  const heard = f >= k.encima;
  return (
    <>
      <Field
        f={f}
        world={world}
        y={Y}
        lockX={LOCK}
        jet={0}
        road={1}
        roadHalf={170}
        sourceScale={S}
        ink={1.6}
        hits={[k.encima]}
        under={(cam) => (
          <g transform={`translate(${youWX - cam} ${youY}) scale(1.9)`}>
            <Person shirt="#FF7A59" lit={heard ? 1 - prog(f, k.encima + 8, 40) : 0} />
          </g>
        )}
      />
      <Pill x={sx} y={Y - 280} text={kmh(m)} tone={m >= 0.99 ? "amber" : "dark"} size={48} style={{ transform: `translate(-50%, -50%) scale(${1 + 0.1 * (1 - prog(f, k.num, 12)) * (f >= k.num ? 1 : 0)})` }} />
      {youX < 1150 && (
        <Pill x={youX} y={youY - 110} text={heard ? "¡ahora sí!" : "no la oye"} tone={heard ? "amber" : "orange"} size={40} style={heard ? pop(f, k.encima) : {}} />
      )}
      {f >= k.encima && f < k.encima + 20 && <div style={{ position: "absolute", inset: 0, background: PAL.amber, opacity: 0.22 * (1 - prog(f, k.encima, 20)) }} />}
    </>
  );
};

/** 2. "Cuando una ambulancia te pasa al lado, oyes lo mismo que un caza, pero en pequeño." */
export const Hook2: React.FC = () => {
  const { f, cue, scene } = useScene();
  const k = { lado: cue("lado,"), mismo: cue("mismo"), caza: cue("caza,"), peq: cue("pequeño.") };
  const Y = 950, LOCK = 600, S = 2.1;
  const world = useMemo(
    () =>
      makeWorld({
        c: 7, period: 8, startX: 900, from: -260, to: scene.to + 30,
        keys: [{ f: k.caza - 26, m: 0.6 }, { f: k.caza, m: 1.4 }, { f: k.peq - 26, m: 1.4 }, { f: k.peq, m: 0.6 }],
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [scene.index],
  );
  const camX = camAt(world, f, LOCK);
  const jet = smooth((f - (k.caza - 12)) / 14) * (1 - smooth((f - (k.peq - 14)) / 14));
  const youWX = world.x(k.lado);
  const youX = youWX - camX, youY = Y + 270;
  return (
    <>
      <Field
        f={f}
        world={world}
        y={Y}
        lockX={LOCK}
        jet={jet}
        road={1 - jet}
        roadHalf={165}
        sourceScale={S}
        ink={1.5}
        under={(cam) => (
          <g transform={`translate(${youWX - cam} ${youY}) scale(1.9)`}>
            <Person shirt="#FF7A59" lit={f >= k.lado ? 1 - prog(f, k.lado + 6, 30) : 0} />
          </g>
        )}
      />
      {youX > -100 && youX < 1150 && <Pill x={youX} y={youY - 105} text="tú" tone="orange" size={40} />}
      {f >= k.caza - 4 && f < k.peq + 4 && (
        <Pill x={540} y={680} text="un caza" tone="amber" size={44} style={{ ...pop(f, k.caza - 4), ...(f > k.peq - 14 ? blurOut(f, k.peq - 14, { dur: 12 }) : {}) }} />
      )}
    </>
  );
};

/** 3. "En 2020 París entero oyó una explosión, y la policía tuvo que aclarar que era un avión. Y empieza con una ambulancia." */
export const Hook3: React.FC = () => {
  const { f, cue, scene } = useScene();
  const k = { exp: cue("explosión,"), pol: cue("policía"), avion: cue("avión."), emp: cue("empieza"), amb: cue("ambulancia.") };
  const Y = 980, LOCK = 700;
  const world = useMemo(
    () => makeWorld({ c: 3, period: 10, startX: -1300, from: -360, to: scene.to + 30, keys: [{ f: k.emp, m: 1.5 }, { f: k.amb, m: 0.25 }] }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [scene.index],
  );
  const camX = camAt(world, f, LOCK);
  const mu = coneAngle(1.5)!;
  const D = 150;
  const glowWX = world.x(k.exp) - D / Math.tan(mu);
  const back = smooth((f - k.emp) / 16); // Paris goes, the street comes
  return (
    <>
      <Field
        f={f}
        world={world}
        y={Y}
        lockX={LOCK}
        jet={1 - back}
        road={back}
        roadHalf={140}
        sourceScale={1.25 + 0.2 * back}
        hits={[k.exp]}
        under={(cam) => (
          <g opacity={1 - back} transform={`translate(${-cam} 0)`}>
            <ParisMap glow={{ x: glowWX, y: Y + D, k: f >= k.exp ? prog(f, k.exp, 34, ease.out) : 0 }} />
          </g>
        )}
      />
      <Pill x={540} y={610} text="París · 30 sep 2020 · 11:42" size={38} style={{ ...blurIn(f, -14, { dur: 10 }), opacity: 1 - back }} />
      {f >= k.pol - 6 && (
        <div style={{ position: "absolute", left: 80, right: 80, top: 1220, ...blurIn(f, k.pol - 6, { dur: 9, rise: 30 }), opacity: 1 - back, fontFamily: "Inter, sans-serif" }}>
          <div style={{ borderRadius: 30, background: "rgba(12,18,34,0.96)", border: "3px solid #2E66AD", padding: "28px 34px" }}>
            <div style={{ fontSize: 34, fontWeight: 800, color: "#7FB2FF" }}>Policía de París</div>
            <div style={{ fontSize: 44, fontWeight: 700, color: "#fff", marginTop: 10, lineHeight: 1.22 }}>«No era una explosión, era un caza cruzando la barrera del sonido.»</div>
          </div>
        </div>
      )}
      {f >= k.avion - 4 && f < k.emp + 10 && <Pill x={540} y={760} text="un Rafale" tone="amber" size={40} style={{ ...pop(f, k.avion - 4), opacity: 1 - back }} />}
    </>
  );
};

/** 4. "El estruendo de un caza no es el momento en que rompe la barrera del sonido. Y empieza con una ambulancia." */
export const Hook4: React.FC = () => {
  const { f, cue, scene } = useScene();
  const k = { mom: cue("momento"), son: cue("sonido."), emp: cue("empieza"), amb: cue("ambulancia.") };
  const Y = 900, LOCK = 720, M = 1.4, ROW = 1270;
  const world = useMemo(
    () => makeWorld({ c: 6, period: 10, startX: 2200, from: -320, to: scene.to + 30, keys: [{ f: k.emp, m: M }, { f: k.amb, m: 0.25 }] }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [scene.index],
  );
  const camX = camAt(world, f, LOCK);
  const lag = coneLag(M, ROW - Y);
  // a row of people the cone's lower edge reaches one after another, the whole way
  const people = useMemo(() => {
    const out: { wx: number; hit: number; shirt: string }[] = [];
    const shirts = ["#5B6CFF", "#2FA84F", "#FF7A59", "#C05BFF", "#F5D21A", "#3DC2D6"];
    for (let i = 0; i < 40; i++) {
      const wx = 1300 + i * 190;
      out.push({ wx, hit: frameWhenSourceAt(world, wx + lag), shirt: shirts[i % shirts.length] });
    }
    return out;
  }, [world, lag]);
  const back = smooth((f - k.emp) / 16);
  return (
    <>
      <Field
        f={f}
        world={world}
        y={Y}
        lockX={LOCK}
        jet={1 - back}
        road={back}
        roadHalf={140}
        sourceScale={1.25 + 0.2 * back}
        hits={people.filter((p) => p.hit > 0 && p.hit < k.emp).map((p) => p.hit)}
        under={(cam) => (
          <g opacity={1 - back}>
            {people.map((p, i) => {
              const x = p.wx - cam;
              if (x < -80 || x > 1160) return null;
              return (
                <g key={i} transform={`translate(${x} ${ROW}) scale(1.4)`}>
                  <Person shirt={p.shirt} lit={f >= p.hit ? 1 - prog(f, p.hit + 4, 30) : 0} />
                </g>
              );
            })}
          </g>
        )}
      />
      {people.map((p, i) => {
        const x = p.wx - camX;
        if (f < p.hit || f > p.hit + 26 || x < 0 || x > 1080) return null;
        return <Pill key={i} x={x} y={ROW - 100} text="¡pum!" tone="amber" size={36} style={{ ...pop(f, p.hit), opacity: (1 - prog(f, p.hit + 14, 12)) * (1 - back) }} />;
      })}
      {f >= k.mom - 6 && (
        <Pill x={540} y={660} text="¿al romper la barrera?" size={44} strike={prog(f, k.son, 10, ease.out)} style={{ ...blurIn(f, k.mom - 6, { dur: 9 }), opacity: 1 - back }} />
      )}
    </>
  );
};
