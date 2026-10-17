// Document: the real document a claim comes from (a ruling, a paper, a release note), scrolled Apple-smooth to the
// line that matters, which is then marked as it is said. Fewer lines, bigger: type under 32 px is texture.
import React from "react";
import { Travel, blurIn, ease, prog } from "../engine";
import { Asset, idle, need, useCues, usePalette } from "./kit";

export type DocumentProps = {
  title: string;
  meta?: string; // the issuer and the date, under the title
  logo?: string;
  lines: string[];
  highlight?: number; // index into lines: the line that matters
  scrollOn?: string; // the scroll to it ends on this word
  markOn?: string; // the marker sweeps across it on this word
};

export const DocumentPage: React.FC<{ p: DocumentProps }> = ({ p }) => {
  const { f, fps, at, ends, enter, scene } = useCues();
  const pal = usePalette();
  const lines = need(p.lines, "lines", scene.id);
  const hi = p.highlight ?? -1;
  const LINE = 64;
  const viewTop = 640, viewH = 760;
  const dur = Math.round(0.8 * fps);
  const scrollStart = p.scrollOn ? ends(p.scrollOn, dur) : enter + 20;
  const target = hi >= 0 ? Math.max(0, 230 + hi * LINE - viewH / 2 + LINE) : 0;
  const y = -target * prog(f, scrollStart, dur, ease.inOut);
  const mark = p.markOn ? at(p.markOn) : scrollStart + dur + 4;
  const sweep = prog(f, mark, 14, ease.out);
  return (
    <Travel curve="measured" at={enter} from="bottom" dist={280} dur={18} style={{ position: "absolute", left: 100, top: viewTop, width: 880, height: viewH }}>
      <div style={{ position: "relative", height: viewH, overflow: "hidden", borderRadius: 26, background: pal.light ? "#FFFFFF" : "#F7F7F5", boxShadow: pal.shadow, transform: `translateY(${idle(f, 3).toFixed(2)}px)` }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: y, padding: "52px 58px", fontFamily: "Georgia, 'Times New Roman', serif", color: "#16181D" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            {p.logo && <Asset src={p.logo} style={{ width: 64, height: 64 }} />}
            <div>
              <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.15 }}>{p.title}</div>
              {p.meta && <div style={{ fontSize: 32, color: "#6B7078", marginTop: 8, fontFamily: pal.font.ui }}>{p.meta}</div>}
            </div>
          </div>
          <div style={{ height: 2, background: "#E3E4E7", margin: "34px 0 22px" }} />
          {lines.map((line, i) => (
            <div key={i} style={{ position: "relative", fontSize: 38, lineHeight: `${LINE}px`, color: i === hi ? "#0B0C0E" : "#4A4F57", fontWeight: i === hi ? 600 : 400 }}>
              {i === hi && f >= mark && (
                <span style={{ position: "absolute", left: -10, top: 8, bottom: 8, width: `calc(${(sweep * 100).toFixed(2)}% + 20px)`, background: "rgba(255, 214, 10, 0.55)", borderRadius: 6, zIndex: 0 }} />
              )}
              <span style={{ position: "relative" }}>{line}</span>
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 120, background: "linear-gradient(transparent, rgba(255,255,255,0.95))", ...blurIn(f, enter) }} />
      </div>
    </Travel>
  );
};
