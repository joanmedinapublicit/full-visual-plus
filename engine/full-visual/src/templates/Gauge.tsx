// Gauge: a limit being crossed. The arc fills to finish on its word, and it flips colour on the frame the value
// crosses the threshold, not on a word: colour follows the data.
import React from "react";
import { blurIn, countTo, mix } from "../engine";
import { Source, idle, need, useCues, useNumber, usePalette } from "./kit";

export type GaugeProps = { value: number; max: number; land: string; threshold?: number; label?: string; unit?: string; decimals?: number; source?: string };

export const Gauge: React.FC<{ p: GaugeProps }> = ({ p }) => {
  const { f, fps, at, ends, enter, scene } = useCues();
  const pal = usePalette();
  const fmt = useNumber();
  const max = need(p.max, "max", scene.id);
  const value = need(p.value, "value", scene.id);
  const land = at(need(p.land, "land", scene.id));
  const dur = Math.round(0.9 * fps);
  const start = Math.max(enter + 6, ends(p.land, dur));
  const v = countTo(f, start, land - start, 0, value);
  const k = Math.min(1, v / max);
  const over = p.threshold !== undefined && v >= p.threshold;
  // the frame the value crossed: recolour from there over 5 frames
  let crossed = Infinity;
  if (p.threshold !== undefined) for (let i = start; i <= land; i++) if (countTo(i, start, land - start, 0, value) >= p.threshold) { crossed = i; break; }
  const colour = Number.isFinite(crossed) ? mix(f, crossed, 5, pal.roles.link, pal.roles.alarm) : pal.roles.link;
  const R = 330, cx = 540, cy = 1060, sw = 54;
  const arc = (t: number) => {
    const a = Math.PI * (1 - t);
    return [cx + R * Math.cos(a), cy - R * Math.sin(a)];
  };
  const [x1, y1] = arc(0), [x2, y2] = arc(Math.max(0.0001, k));
  const thresholdAt = p.threshold !== undefined ? arc(Math.min(1, p.threshold / max)) : null;
  return (
    <div style={{ position: "absolute", inset: 0, ...blurIn(f, enter, { dur: 10, scaleFrom: 0.94 }) }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, transform: `translateY(${idle(f, 3).toFixed(2)}px)` }}>
        <path d={`M ${x1} ${y1} A ${R} ${R} 0 0 1 ${cx + R} ${cy}`} fill="none" stroke={pal.hairline} strokeWidth={sw} strokeLinecap="round" />
        <path d={`M ${x1} ${y1} A ${R} ${R} 0 0 1 ${x2} ${y2}`} fill="none" stroke={colour} strokeWidth={sw} strokeLinecap="round" />
        {thresholdAt && <circle cx={thresholdAt[0]} cy={thresholdAt[1]} r={16} fill={over ? pal.roles.alarm : pal.dim} />}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: cy - 190, textAlign: "center", fontFamily: pal.font.ui, fontWeight: 800, fontSize: 150, color: over ? colour : pal.ink, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.03em" }}>
        {fmt(v, p.decimals ?? 0)}
        {p.unit && <span style={{ fontSize: 70, marginLeft: 8 }}>{p.unit}</span>}
      </div>
      {p.label && <div style={{ position: "absolute", left: 90, right: 90, top: cy + 50, textAlign: "center", fontFamily: pal.font.ui, fontSize: 48, fontWeight: 600, color: pal.dim }}>{p.label}</div>}
      <Source text={p.source} at={land + 10} />
    </div>
  );
};
