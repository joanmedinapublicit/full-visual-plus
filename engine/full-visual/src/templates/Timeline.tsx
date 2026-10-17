// Timeline: dates on one line, a marker travelling to each on its word, the current one lit and the past ones dimmed.
// For a story told in steps, a history that matters, a deadline approaching.
import React from "react";
import { blurIn, ease, mix, prog } from "../engine";
import { idle, need, useCues, usePalette } from "./kit";

export type TimelineEvent = { date: string; text: string; on?: string; alarm?: boolean };
export type TimelineProps = { events: TimelineEvent[] };

export const Timeline: React.FC<{ p: TimelineProps }> = ({ p }) => {
  const { f, at, enter, scene } = useCues();
  const pal = usePalette();
  const events = need(p.events, "events", scene.id);
  const gap = Math.min(220, 820 / Math.max(1, events.length - 1 || 1));
  const top = 1000 - ((events.length - 1) * gap) / 2;
  const times = events.map((e, i) => (e.on ? at(e.on) : enter + 10 + i * 30));
  // the marker: between event i and i+1 it travels over 12 frames ending on the next word
  let my = top;
  for (let i = 1; i < events.length; i++) {
    const k = prog(f, times[i] - 12, 12, ease.inOut);
    if (k > 0) my = top + (i - 1) * gap + gap * k;
  }
  const lineK = prog(f, enter, 20, ease.out);
  return (
    <div style={{ position: "absolute", inset: 0, fontFamily: pal.font.ui, transform: `translateY(${idle(f, 3).toFixed(2)}px)` }}>
      <div style={{ position: "absolute", left: 200, top, width: 6, height: (events.length - 1) * gap * lineK, background: pal.hairline, borderRadius: 3 }} />
      {events.map((e, i) => {
        const t = times[i];
        const now = f >= t && (i === events.length - 1 || f < times[i + 1]);
        const past = i < events.length - 1 && f >= times[i + 1];
        const colour = e.alarm ? pal.roles.alarm : pal.roles.brand;
        return (
          <div key={i} style={{ position: "absolute", left: 140, right: 80, top: top + i * gap - 40, display: "flex", alignItems: "center", gap: 46, opacity: f < t ? 0.3 : past ? 0.5 : 1, ...blurIn(f, enter + i * 5, { dur: 9 }) }}>
            <div style={{ width: 126, textAlign: "center" }}>
              <div style={{ width: 34, height: 34, margin: "0 auto", borderRadius: 99, background: f >= t ? colour : pal.bg, border: `5px solid ${f >= t ? colour : pal.hairline}` }} />
            </div>
            <div>
              <div style={{ fontSize: 40, fontWeight: 800, color: f >= t ? mix(f, t, 6, pal.dim, colour) : pal.dim, fontVariantNumeric: "tabular-nums" }}>{e.date}</div>
              <div style={{ fontSize: now ? 50 : 42, fontWeight: now ? 750 : 550, color: pal.ink, lineHeight: 1.2, marginTop: 4 }}>{e.text}</div>
            </div>
          </div>
        );
      })}
      {f >= times[0] - 12 && <div style={{ position: "absolute", left: 183, top: my - 23, width: 40, height: 40, borderRadius: 99, background: pal.ink, boxShadow: `0 0 0 10px ${pal.light ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.08)"}` }} />}
    </div>
  );
};
