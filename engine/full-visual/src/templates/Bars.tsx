// Bars: values side by side, each bar growing to finish on its own word while its number runs, one of them the
// point (the brand colour). The scale is the largest value, so the comparison is honest.
import React from "react";
import { blurIn, countTo, ease, prog, stagger } from "../engine";
import { Asset, Source, idle, need, useCues, useNumber, usePalette } from "./kit";

export type Bar = { label: string; value: number; on?: string; highlight?: boolean; logo?: string };
export type BarsProps = { title?: string; bars: Bar[]; prefix?: string; suffix?: string; decimals?: number; source?: string };

export const Bars: React.FC<{ p: BarsProps }> = ({ p }) => {
  const { f, fps, at, ends, enter, scene } = useCues();
  const pal = usePalette();
  const fmt = useNumber();
  const bars = need(p.bars, "bars", scene.id);
  const max = Math.max(...bars.map((b) => Math.abs(b.value)), 1);
  const rowH = bars.length > 5 ? 128 : 180;
  const top = 1000 - (bars.length * rowH) / 2;
  const dur = Math.round(0.55 * fps);
  let lastLand = enter;
  return (
    <div style={{ position: "absolute", left: 100, width: 880, top: 0, fontFamily: pal.font.ui, transform: `translateY(${idle(f, 3).toFixed(2)}px)` }}>
      {p.title && <div style={{ position: "absolute", top: top - 110, fontSize: 44, fontWeight: 700, color: pal.dim, ...blurIn(f, enter) }}>{p.title}</div>}
      {bars.map((b, i) => {
        const land = b.on ? at(b.on) : stagger(enter + dur, i, 10);
        const start = b.on ? ends(b.on, dur) : land - dur;
        lastLand = Math.max(lastLand, land);
        const k = prog(f, start, land - start, ease.outHard);
        const colour = b.highlight ? pal.roles.brand : pal.light ? "#C9CDD4" : "#3A3D44";
        const w = 600 * (Math.abs(b.value) / max) * k;
        return (
          <div key={i} style={{ position: "absolute", top: top + i * rowH, left: 0, right: 0, ...blurIn(f, Math.min(start, enter + i * 5), { dur: 8 }) }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 46, fontWeight: b.highlight ? 750 : 550, color: b.highlight ? pal.ink : pal.dim }}>
              {b.logo && <Asset src={b.logo} style={{ width: 50, height: 50 }} />}
              {b.label}
            </div>
            <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 22 }}>
              <div style={{ height: 64, width: Math.max(8, w), borderRadius: 16, background: colour }} />
              <span style={{ fontSize: 54, fontWeight: 800, color: b.highlight ? pal.roles.brand : pal.ink, fontVariantNumeric: "tabular-nums", opacity: prog(f, start, 6) }}>
                {p.prefix ?? ""}
                {fmt(countTo(f, start, land - start, 0, b.value), p.decimals ?? 0)}
                {p.suffix ?? ""}
              </span>
            </div>
          </div>
        );
      })}
      <Source text={p.source} at={lastLand + 12} />
    </div>
  );
};
