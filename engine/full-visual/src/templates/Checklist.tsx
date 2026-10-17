// Checklist: stages or items lighting in order, one per word, each ticked as it is said. The last one breaks the
// skeleton on purpose (bigger, in the brand colour), and an item can be struck through: the villain, negated.
import React from "react";
import { blurIn, draw, ease, mix, pop, prog, stagger } from "../engine";
import { Asset, idle, need, useCues, usePalette } from "./kit";

export type ChecklistItem = { text: string; on?: string; icon?: string; strikeOn?: string; note?: string };
export type ChecklistProps = { title?: string; items: ChecklistItem[]; mark?: "check" | "number"; lastStandsOut?: boolean };

export const Checklist: React.FC<{ p: ChecklistProps }> = ({ p }) => {
  const { f, at, enter, scene } = useCues();
  const pal = usePalette();
  const items = need(p.items, "items", scene.id);
  const gap = items.length > 5 ? 124 : 170;
  const top = 1000 - ((items.length - 1) * gap) / 2 - (p.title ? 40 : 0);
  return (
    <div style={{ position: "absolute", left: 120, width: 840, top: 0, fontFamily: pal.font.ui, transform: `translateY(${idle(f, 3).toFixed(2)}px)` }}>
      {p.title && <div style={{ position: "absolute", top: top - 120, left: 0, fontSize: 44, fontWeight: 700, color: pal.dim, ...blurIn(f, enter) }}>{p.title}</div>}
      {items.map((it, i) => {
        const t0 = it.on ? at(it.on) : stagger(enter + 8, i, 8);
        const last = p.lastStandsOut !== false && i === items.length - 1 && items.length > 2;
        const lit = prog(f, t0, 8, ease.out);
        const colour = last ? mix(f, t0, 8, pal.dim, pal.roles.brand) : mix(f, t0, 8, pal.dim, pal.ink);
        const strike = it.strikeOn ? at(it.strikeOn) : undefined;
        return (
          <div key={i} style={{ position: "absolute", top: top + i * gap, left: 0, right: 0, display: "flex", alignItems: "center", gap: 28, opacity: 0.35 + 0.65 * lit, ...blurIn(f, Math.min(t0, enter + i * 4), { dur: 9 }) }}>
            <div style={{ width: 92, height: 92, borderRadius: 26, flex: "none", display: "grid", placeItems: "center", background: f >= t0 ? (last ? pal.roles.brand : pal.ink) : "transparent", border: `3px solid ${f >= t0 ? "transparent" : pal.hairline}`, ...(f >= t0 ? pop(f, t0) : {}) }}>
              {it.icon ? (
                <Asset src={it.icon} style={{ width: 46, height: 46 }} />
              ) : p.mark === "number" ? (
                <span style={{ fontSize: 40, fontWeight: 800, color: f >= t0 ? pal.bg : pal.dim }}>{i + 1}</span>
              ) : (
                <svg width="46" height="46" viewBox="0 0 24 24">
                  <path d="m5 12.5 4.2 4.2L19 7" fill="none" stroke={pal.bg} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" {...draw(f, t0 + 2, 10)} />
                </svg>
              )}
            </div>
            <div style={{ position: "relative" }}>
              <div style={{ fontSize: last ? 70 : 60, fontWeight: last ? 800 : 650, color: colour, lineHeight: 1.1 }}>{it.text}</div>
              {it.note && <div style={{ fontSize: 34, color: pal.dim, marginTop: 6 }}>{it.note}</div>}
              {strike !== undefined && f >= strike && (
                <div style={{ position: "absolute", left: -8, right: -8, top: "52%", height: 6, background: pal.roles.alarm, borderRadius: 3, transformOrigin: "left", transform: `scaleX(${prog(f, strike, 10, ease.out)})` }} />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
