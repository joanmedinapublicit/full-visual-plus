// The passage, one continuous field from "Lo curioso es que..." to "...cuando pasa un caza." (plan.md: sirena, ondas,
// clave, pared, latigazo). The ambulance stands still between two listeners, both hear the same note; it moves, the
// circles bunch ahead and spread behind and each listener's note follows the real Doppler factor; it speeds up with
// its km/h on it until the fronts merge into a straight line at Mach 1; faster, the line folds into a cone (the same
// V as a speedboat's wake), the ambulance becomes a Eurofighter, and the cone's edge sweeps over "you": the boom.
import React, { useMemo } from "react";
import { blurIn, blurOut, ease, pop, prog, useScene } from "../../../src/engine";
import { LEAD } from "../../../src/engine/Stage";
import { Boat, NWave, PAL, Person, PitchTag, Ripples } from "./cast";
import { Field, camAt } from "./Field";
import { coneAngle, coneLag, dopplerFactor, makeWorld } from "./waves";

const C = 8; // px a frame: the speed of sound on this stage
const S = 1.5; // the ambulance and the people, at phone size
const Y = 930; // the street
const LOCK = 700;
const LISTEN_Y = 1150;
// es-ES writes 1225 without a dot (grouping starts at five digits): put the dot in by hand, the caption writes 1.225
const kmh = (m: number) => `${String(Math.round((m * 1225) / 5) * 5).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} km/h`;
const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

export const Ondas: React.FC = () => {
  const { f, cue, scene } = useScene();
  const enter = scene.from - LEAD;
  const k = {
    llega: cue("llega"),
    piedra: cue("piedra"),
    viene: cue("viene"),
    apretados: cue("apretados"),
    separados: cue("separados"),
    clave: cue("clave:"),
    num: cue("1.225"),
    mas: cue("más", 3),
    amontonan: cue("amontonan."),
    velocidad: cue("velocidad,"),
    recta: cue("recta,"),
    pared: cue("pared."),
    aun: cue("aún,"),
    sonido: cue("sonido", 3),
    doblaria: cue("doblaría"),
    lancha: cue("lancha."),
    estela2: cue("estela", 2),
    golpe: cue("golpe."),
    caza: cue("caza."),
  };
  const world = useMemo(
    () =>
      makeWorld({
        c: C,
        period: 10,
        startX: 450,
        from: enter - 220,
        to: scene.to + 30,
        keys: [
          { f: k.viene, m: 0 },
          { f: k.viene + 36, m: 0.25 },
          { f: k.mas, m: 0.25 },
          { f: k.amontonan, m: 0.9 },
          { f: k.velocidad, m: 1.0 },
          { f: k.aun, m: 1.0 },
          { f: k.doblaria, m: 1.5 },
        ],
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [scene.index],
  );
  const m = world.m(f);
  const camX = camAt(world, f, LOCK);
  const sx = world.x(f) - camX;
  const jet = smooth((f - (k.sonido - 6)) / 16);
  const road = 1 - smooth((f - k.sonido) / 24);

  // the two listeners, on the pavement, 330 px either side of the parked ambulance
  const listeners = [
    { wx: 780, shirt: "#5B6CFF", from: k.apretados },
    { wx: 120, shirt: "#2FA84F", from: k.separados },
  ];
  const tagsOut = k.clave + 10;

  // "you", placed so the cone's lower edge reaches you exactly on "golpe"
  const mu = coneAngle(1.5)!;
  const youWX = world.x(k.golpe) - coneLag(1.5, LISTEN_Y + 150 - Y);
  const youSX = youWX - camX;
  const youY = LISTEN_Y + 150;
  const hit = prog(f, k.golpe, 18, ease.out);

  // the arrow that shows one circle growing at 1.225 km/h
  const arrowTe = k.num - 30;
  const arrowR = C * (f - arrowTe);
  const arrowX = world.x(arrowTe) - camX;
  const ang = (-140 * Math.PI) / 180;

  return (
    <>
      <Field
        f={f}
        world={world}
        y={Y}
        lockX={LOCK}
        jet={jet}
        road={road}
        roadHalf={130}
        sourceScale={S + 0.15 * prog(f, k.caza - 6, 10, ease.out) - 0.15 * prog(f, k.caza + 20, 30, ease.inOut)}
        hits={[k.golpe]}
        under={(cam) => (
          <g>
            {f < tagsOut + 30 &&
              listeners.map((l, i) => {
                const lit = prog(f, k.llega - 4, 8, ease.out);
                return (
                  <g key={i} transform={`translate(${l.wx - cam} ${LISTEN_Y}) scale(${S})`} opacity={1 - prog(f, tagsOut, 20, ease.in)}>
                    <Person shirt={l.shirt} lit={lit * (1 - prog(f, k.llega + 30, 30))} />
                  </g>
                );
              })}
            {youSX > -100 && youSX < 1200 && f > k.estela2 - 90 && (
              <g transform={`translate(${youSX} ${youY}) scale(${S})`}>
                <Person shirt="#FF7A59" lit={f >= k.golpe ? 1 - prog(f, k.golpe + 10, 40) : 0} />
              </g>
            )}
          </g>
        )}
        over={() => (
          <g>
            {/* one circle, with its speed written on it */}
            {f >= arrowTe + 20 && f < k.num + 90 && arrowR > 40 && (
              <g opacity={prog(f, k.num - 12, 10) * (1 - prog(f, k.num + 70, 20))}>
                <circle cx={arrowX} cy={Y} r={arrowR} fill="none" stroke={PAL.amber} strokeWidth={5} />
                <line x1={arrowX + Math.cos(ang) * 60} y1={Y + Math.sin(ang) * 60} x2={arrowX + Math.cos(ang) * (arrowR - 14)} y2={Y + Math.sin(ang) * (arrowR - 14)} stroke={PAL.amber} strokeWidth={5} />
                <path d={`M0 0 L-22 -12 L-22 12 Z`} fill={PAL.amber} transform={`translate(${arrowX + Math.cos(ang) * arrowR} ${Y + Math.sin(ang) * arrowR}) rotate(${(ang * 180) / Math.PI})`} />
              </g>
            )}
          </g>
        )}
      />

      {/* the listeners' notes: the same at first, then the real Doppler factor for where each one stands */}
      {f < tagsOut + 20 &&
        listeners.map((l, i) => {
          const lx = l.wx - camX;
          if (lx < -200 || lx > 1280) return null;
          const live = f >= l.from;
          const fac = live ? dopplerFactor(m, world.x(f), Y, l.wx, LISTEN_Y) : 1;
          const tone = fac > 1.03 ? "high" : fac < 0.97 ? "low" : "same";
          const label = tone === "high" ? "más aguda" : tone === "low" ? "más grave" : "igual";
          return (
            <div key={i} style={{ ...blurIn(f, k.llega - 6, { dur: 9 }), position: "absolute", inset: 0 }}>
              <PitchTag x={Math.max(150, Math.min(930, lx))} y={LISTEN_Y + 64} factor={fac} f={f} label={label} tone={tone} opacity={1 - prog(f, tagsOut, 16, ease.in)} />
            </div>
          );
        })}

      {/* a stone in water: the same circles, everyday */}
      {f > k.piedra - 10 && f < k.piedra + 130 && (
        <div style={{ position: "absolute", left: 560, top: 580, width: 460, height: 300, borderRadius: 28, overflow: "hidden", background: PAL.water, boxShadow: "0 20px 60px rgba(0,0,0,0.5)", ...blurIn(f, k.piedra - 10, { dur: 8, scaleFrom: 0.9 }), ...(f > k.piedra + 110 ? blurOut(f, k.piedra + 110) : {}) }}>
          <svg width={460} height={300}>
            <g transform="translate(230 150) scale(1.6)">
              <Ripples age={f - k.piedra} size={170} />
            </g>
          </svg>
        </div>
      )}

      {/* the speed, on the ambulance, once it starts to run */}
      {f >= k.mas - 10 && f < k.sonido + 10 && (
        <div style={{ position: "absolute", left: sx - 220, width: 440, top: Y - 250, textAlign: "center", whiteSpace: "nowrap", ...blurIn(f, k.mas - 10, { dur: 8 }), ...(f > k.sonido - 8 ? blurOut(f, k.sonido - 8, { dur: 14 }) : {}) }}>
          <span style={{ display: "inline-block", padding: "12px 28px", borderRadius: 999, border: `3px solid ${m >= 0.99 ? PAL.amber : "#6E62A8"}`, background: m >= 0.99 ? PAL.amber : "rgba(12,18,34,0.95)", color: m >= 0.99 ? "#1A1206" : PAL.ink, fontFamily: "Inter, sans-serif", fontWeight: 800, fontSize: 46, fontVariantNumeric: "tabular-nums", transform: `scale(${1 + 0.08 * (1 - prog(f, k.velocidad, 12)) * (f >= k.velocidad ? 1 : 0)})` }}>
            {kmh(m)}
          </span>
        </div>
      )}

      {/* "1.225 km/h", riding on the circle it describes */}
      {f >= k.num - 12 && f < k.num + 90 && (
        <div style={{ position: "absolute", left: arrowX + Math.cos(ang) * arrowR * 0.62 - 140, top: Y + Math.sin(ang) * arrowR * 0.62 - 80, width: 280, textAlign: "center", ...pop(f, k.num), opacity: 1 - prog(f, k.num + 70, 20) }}>
          <span style={{ display: "inline-block", whiteSpace: "nowrap", padding: "10px 22px", borderRadius: 999, background: PAL.amber, color: "#1A1206", fontFamily: "Inter, sans-serif", fontWeight: 800, fontSize: 40 }}>1.225 km/h</span>
        </div>
      )}

      {/* the front made straight, then a wall */}
      {f >= k.recta - 6 && f < k.aun + 6 && (
        <div style={{ position: "absolute", left: sx + 36, top: Y - 340, ...blurIn(f, k.recta - 6, { dur: 8 }), ...(f > k.aun - 10 ? blurOut(f, k.aun - 10, { dur: 12 }) : {}) }}>
          <span style={{ display: "inline-block", padding: "10px 22px", borderRadius: 999, border: `3px solid ${PAL.amber}`, color: PAL.amber, background: "rgba(11,7,38,0.85)", fontFamily: "Inter, sans-serif", fontWeight: 800, fontSize: 40 }}>
            {f >= k.pared ? "una pared" : "una línea recta"}
          </span>
        </div>
      )}

      {/* a speedboat's wake: the same V, on water */}
      {f > k.lancha - 22 && f < k.estela2 + 40 && (
        <div style={{ position: "absolute", left: 560, top: 1150, width: 480, height: 300, borderRadius: 28, overflow: "hidden", background: PAL.water, boxShadow: "0 20px 60px rgba(0,0,0,0.5)", ...blurIn(f, k.lancha - 22, { dur: 9, scaleFrom: 0.9 }), ...(f > k.estela2 + 20 ? blurOut(f, k.estela2 + 20) : {}) }}>
          <svg width={480} height={300}>
            <g transform={`translate(${330 + Math.sin(f / 20) * 4} 150) scale(1.4)`}>
              <Boat f={f} mu={mu} len={260} />
            </g>
          </svg>
        </div>
      )}

      {/* "you", and what reaches you */}
      {youSX > -100 && youSX < 1150 && f > k.estela2 - 60 && f < k.golpe + 10 && (
        <div style={{ position: "absolute", left: youSX - 60, top: youY - 130, width: 120, textAlign: "center", ...blurIn(f, k.estela2 - 60, { dur: 8 }) }}>
          <span style={{ display: "inline-block", padding: "6px 16px", borderRadius: 999, background: "#FF7A59", color: "#fff", fontFamily: "Inter, sans-serif", fontWeight: 800, fontSize: 40 }}>tú</span>
        </div>
      )}
      {f >= k.golpe - 2 && (
        <NWave x={Math.max(200, Math.min(880, youSX))} y={youY + 70} p={prog(f, k.golpe, 12, ease.out)} opacity={prog(f, k.golpe - 2, 4) * (1 - prog(f, k.caza + 10, 20))} />
      )}
      {f >= k.golpe && f < k.golpe + 24 && (
        <div style={{ position: "absolute", inset: 0, background: PAL.amber, opacity: 0.18 * (1 - hit) }} />
      )}
    </>
  );
};
