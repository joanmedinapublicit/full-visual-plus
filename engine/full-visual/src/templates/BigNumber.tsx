// BigNumber: a number that runs and lands on its word, at hero size, with what it counts under it and its source
// at the foot. Optionally it multiplies: the unit it counts becomes a field of copies while it runs.
import React from "react";
import { blurIn, countTo, ease, jitter, prog } from "../engine";
import { Source, Tone, idle, need, useCues, useNumber, usePalette } from "./kit";

export type BigNumberProps = {
  value: number;
  land: string; // the word the number lands on
  from?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  label?: string; // what the number counts, under it
  labelOn?: string;
  source?: string;
  tone?: Tone;
  turnOn?: string; // the number recolours to `turnTone` on this word (the state change)
  turnTone?: Tone;
  live?: boolean; // keeps twitching after it lands, like a live counter
  copies?: number; // draw this many dots filling in while it counts (the multiplier)
};

export const BigNumber: React.FC<{ p: BigNumberProps }> = ({ p }) => {
  const { f, fps, at, ends, enter, scene } = useCues();
  const pal = usePalette();
  const fmt = useNumber();
  const value = need(p.value, "value", scene.id);
  const dur = Math.round(0.75 * fps);
  const land = at(need(p.land, "land", scene.id));
  const start = Math.max(enter + 6, ends(p.land, dur));
  const n = countTo(f, start, land - start, p.from ?? 0, value) + (p.live ? jitter(f, land, Math.max(1, value * 0.0004)) : 0);
  const text = `${p.prefix ?? ""}${fmt(n, p.decimals ?? 0)}${p.suffix ?? ""}`;
  const size = Math.max(110, Math.min(230, Math.round(1500 / Math.max(4, text.length))));
  const hit = prog(f, land, 14, ease.out);
  const pulse = f >= land ? 1 + 0.06 * (1 - hit) : 1;
  const base = pal.tone(p.tone);
  const colour = p.turnOn && f >= at(p.turnOn) ? pal.tone(p.turnTone ?? "alarm") : base;
  const labelAt = p.labelOn ? at(p.labelOn) : land + 4;
  const copies = Math.min(400, p.copies ?? 0);
  const filled = copies ? Math.round(copies * prog(f, start, land - start, ease.outHard)) : 0;
  const cols = Math.ceil(Math.sqrt(copies * 1.6));
  return (
    <>
      {copies > 0 && (
        <div style={{ position: "absolute", left: 120, right: 120, top: 1010, display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 10, opacity: 0.9 }}>
          {Array.from({ length: copies }, (_, i) => (
            <div key={i} style={{ aspectRatio: "1", borderRadius: 999, background: i < filled ? colour : pal.hairline, transform: `scale(${i < filled ? 1 : 0.6})` }} />
          ))}
        </div>
      )}
      <div
        style={{
          position: "absolute", left: 0, right: 0, top: copies ? 640 : 760, textAlign: "center",
          fontFamily: pal.font.ui, fontWeight: 800, fontSize: size, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums",
          color: colour, ...blurIn(f, enter, { dur: 10, scaleFrom: 0.9 }),
        }}
      >
        <span style={{ display: "inline-block", transform: `translateY(${idle(f).toFixed(2)}px) scale(${pulse.toFixed(4)})` }}>{text}</span>
      </div>
      {p.label && (
        <div style={{ position: "absolute", left: 90, right: 90, top: (copies ? 640 : 760) + size + 24, textAlign: "center", fontFamily: pal.font.ui, fontSize: 52, fontWeight: 600, color: pal.dim, ...blurIn(f, labelAt, { rise: 16 }) }}>
          {p.label}
        </div>
      )}
      <Source text={p.source} at={land + 10} />
    </>
  );
};
