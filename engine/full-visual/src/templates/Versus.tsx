// Versus: two things compared, side by side at the same size, until the word that decides it. The winner grows and
// goes green; the loser dims and is struck through in the reel's one red stroke.
import React from "react";
import { blurIn, ease, mix, pop, prog } from "../engine";
import { Asset, idle, need, useCues, usePalette } from "./kit";

export type Side = { name: string; logo?: string; value?: string; note?: string; on?: string };
export type VersusProps = { left: Side; right: Side; winner?: "left" | "right"; decideOn?: string; strikeLoser?: boolean };

export const Versus: React.FC<{ p: VersusProps }> = ({ p }) => {
  const { f, at, enter, scene } = useCues();
  const pal = usePalette();
  const sides = [need(p.left, "left", scene.id), need(p.right, "right", scene.id)];
  const decide = p.decideOn ? at(p.decideOn) : undefined;
  const k = decide !== undefined ? prog(f, decide, 14, ease.out) : 0;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 660, display: "flex", gap: 40, fontFamily: pal.font.ui, transform: `translateY(${idle(f, 3).toFixed(2)}px)` }}>
      {sides.map((s, i) => {
        const side = i === 0 ? "left" : "right";
        const won = p.winner === side, lost = p.winner && !won;
        const t0 = enter + i * 8;
        const lit = s.on ? prog(f, at(s.on), 8, ease.out) : 1;
        const scale = 1 + (won ? 0.06 : lost ? -0.06 : 0) * k;
        const border = won && decide !== undefined ? mix(f, decide, 8, pal.hairline, pal.roles.positive) : pal.hairline;
        return (
          <div key={i} style={{ flex: 1, ...blurIn(f, t0, { dur: 9, rise: 30 }) }}>
            <div style={{ position: "relative", transform: `scale(${scale.toFixed(4)})`, opacity: (lost ? 1 - 0.45 * k : 1) * (0.55 + 0.45 * lit), background: pal.raised, borderRadius: 34, border: `4px solid ${border}`, boxShadow: pal.shadow, padding: "54px 30px", textAlign: "center", minHeight: 520, boxSizing: "border-box" }}>
              {s.logo && <Asset src={s.logo} style={{ width: 150, height: 150 }} />}
              <div style={{ fontSize: 52, fontWeight: 800, color: pal.ink, marginTop: 26 }}>{s.name}</div>
              {s.value && <div style={{ fontSize: 76, fontWeight: 800, color: won && f >= (decide ?? Infinity) ? pal.roles.positive : pal.ink, marginTop: 22, fontVariantNumeric: "tabular-nums" }}>{s.value}</div>}
              {s.note && <div style={{ fontSize: 36, color: pal.dim, marginTop: 14, lineHeight: 1.25 }}>{s.note}</div>}
              {won && decide !== undefined && f >= decide && (
                <div style={{ position: "absolute", top: -34, right: -18, ...pop(f, decide + 4), background: pal.roles.positive, color: "#fff", fontSize: 40, fontWeight: 800, borderRadius: 99, width: 76, height: 76, display: "grid", placeItems: "center" }}>✓</div>
              )}
              {lost && p.strikeLoser !== false && decide !== undefined && f >= decide && (
                <div style={{ position: "absolute", left: -10, right: -10, top: "50%", height: 8, borderRadius: 4, background: pal.roles.alarm, transform: `rotate(-12deg) scaleX(${prog(f, decide + 2, 10, ease.out)})` }} />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
