// Logos: the real marks of the companies or products named, bare (no tile, no circle), each popping in on its word.
// One can be struck through: the villain, negated. One can be picked: it grows while the others step back.
import React from "react";
import { blurIn, draw, ease, pop, prog, stagger } from "../engine";
import { Asset, idle, need, useCues, usePalette } from "./kit";

export type LogoItem = { src: string; name?: string; on?: string };
export type LogosProps = { logos: LogoItem[]; strike?: string; strikeOn?: string; pick?: string; pickOn?: string; names?: boolean };

export const Logos: React.FC<{ p: LogosProps }> = ({ p }) => {
  const { f, at, enter, scene } = useCues();
  const pal = usePalette();
  const logos = need(p.logos, "logos", scene.id);
  const cols = logos.length <= 4 ? 2 : 3;
  const size = cols === 2 ? 220 : 170;
  const cell = cols === 2 ? 380 : 290;
  const rows = Math.ceil(logos.length / cols);
  const top = 1000 - (rows * cell) / 2;
  const pickAt = p.pickOn ? at(p.pickOn) : undefined;
  const pk = pickAt !== undefined ? prog(f, pickAt, 14, ease.out) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, fontFamily: pal.font.ui, transform: `translateY(${idle(f, 3).toFixed(2)}px)` }}>
      {logos.map((l, i) => {
        const t0 = l.on ? at(l.on) : stagger(enter + 6, i, 6);
        const c = i % cols, r = Math.floor(i / cols);
        const inRow = Math.min(cols, logos.length - r * cols);
        const x = 540 + (c - (inRow - 1) / 2) * cell;
        const y = top + r * cell + cell / 2;
        const picked = p.pick && (l.name === p.pick || l.src === p.pick);
        const struck = p.strike && (l.name === p.strike || l.src === p.strike);
        const s = 1 + (picked ? 0.25 : p.pick ? -0.2 : 0) * pk;
        const strikeAt = struck && p.strikeOn ? at(p.strikeOn) : undefined;
        if (f < t0) {
          // the slot is reserved from the first frame: a late arrival lands in a place that was waiting for it
          return <div key={i} style={{ position: "absolute", left: x - size / 2 - 10, top: y - size / 2 - 30, width: size + 20, height: size + 20, borderRadius: 999, background: pal.light ? "#E9EBEF" : "#1D1E22", ...blurIn(f, stagger(enter, i, 4), { dur: 8, scaleFrom: 0.85 }) }} />;
        }
        return (
          <div key={i} style={{ position: "absolute", left: x - cell / 2, top: y - cell / 2, width: cell, height: cell, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: p.pick && !picked ? 1 - 0.55 * pk : 1 }}>
            <div style={{ ...pop(f, t0, { from: 0.5 }), transform: `${pop(f, t0, { from: 0.5 }).transform} scale(${s.toFixed(4)})` }}>
              <Asset src={l.src} style={{ width: size, height: size }} />
            </div>
            {p.names !== false && l.name && <div style={{ marginTop: 14, fontSize: 36, fontWeight: 650, color: pal.ink, opacity: prog(f, t0 + 4, 8) }}>{l.name}</div>}
            {strikeAt !== undefined && f >= strikeAt && (
              <svg width={cell} height={cell} style={{ position: "absolute", inset: 0 }}>
                <path d={`M ${cell * 0.12} ${cell * 0.88} L ${cell * 0.88} ${cell * 0.12}`} stroke={pal.roles.alarm} strokeWidth={14} strokeLinecap="round" fill="none" {...draw(f, strikeAt, 10)} />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};
