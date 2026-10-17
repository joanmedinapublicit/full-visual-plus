// Quote: a sentence someone really wrote or said, large, its key words marked one by one as the voice reaches them,
// with who said it under it. For the line that turns the argument.
import React from "react";
import { blurIn, ease, prog } from "../engine";
import { Asset, idle, need, useCues, usePalette } from "./kit";

export type QuoteProps = { text: string; marks?: { word: string; on?: string }[]; by?: string; byPhoto?: string };

export const Quote: React.FC<{ p: QuoteProps }> = ({ p }) => {
  const { f, at, enter, scene } = useCues();
  const pal = usePalette();
  const text = need(p.text, "text", scene.id);
  const t0 = enter;
  const size = text.length > 120 ? 54 : text.length > 70 ? 64 : 76;
  const marks = (p.marks ?? []).map((m) => ({ word: m.word.toLowerCase(), at: m.on ? at(m.on) : t0 + 20 }));
  const tokens = text.split(/(\s+)/);
  return (
    <div style={{ position: "absolute", left: 100, right: 100, top: 640, fontFamily: "Georgia, 'Times New Roman', serif", transform: `translateY(${idle(f, 3).toFixed(2)}px)`, ...blurIn(f, t0, { dur: 10, rise: 24 }) }}>
      <div style={{ fontSize: 160, lineHeight: 0.6, color: pal.roles.brand, height: 70 }}>“</div>
      <div style={{ fontSize: size, lineHeight: 1.25, color: pal.ink }}>
        {tokens.map((tok, i) => {
          const m = marks.find((x) => tok.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "") === x.word.replace(/[^\p{L}\p{N}]/gu, ""));
          if (!m || f < m.at) return <span key={i}>{tok}</span>;
          const k = prog(f, m.at, 10, ease.out);
          return (
            <span key={i} style={{ position: "relative" }}>
              <span style={{ position: "absolute", left: -4, right: -4, bottom: 4, height: "38%", background: pal.roles.brand, opacity: 0.35, transformOrigin: "left", transform: `scaleX(${k})`, borderRadius: 4 }} />
              <span style={{ position: "relative", fontWeight: 700 }}>{tok}</span>
            </span>
          );
        })}
      </div>
      {p.by && (
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 40, fontFamily: pal.font.ui, ...blurIn(f, t0 + 16) }}>
          {p.byPhoto && <Asset src={p.byPhoto} style={{ width: 80, height: 80, borderRadius: 99, objectFit: "cover" }} />}
          <span style={{ fontSize: 40, fontWeight: 650, color: pal.dim }}>{p.by}</span>
        </div>
      )}
    </div>
  );
};
