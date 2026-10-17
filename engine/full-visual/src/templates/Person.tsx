// Person: who did it or who said it. A real portrait, the name typing on, the job under it, and optionally the
// line they said. Never initials or a grey placeholder: with no photo, the person is drawn as a silhouette.
import React from "react";
import { Travel, blurIn, pop, typeOn } from "../engine";
import { Asset, idle, need, useCues, usePalette } from "./kit";

export type PersonProps = { name: string; role?: string; photo?: string; on?: string; quote?: string; quoteOn?: string; badge?: string; badgeOn?: string };

export const Person: React.FC<{ p: PersonProps }> = ({ p }) => {
  const { f, fps, at, enter, scene } = useCues();
  const pal = usePalette();
  const name = need(p.name, "name", scene.id);
  const t0 = p.on ? at(p.on) : enter;
  const typed = typeOn(name, f, t0 + 6, fps, 34);
  const q = p.quote ? at(p.quoteOn ?? "", t0 + 30) : 0;
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 600, textAlign: "center", fontFamily: pal.font.ui, transform: `translateY(${idle(f, 3).toFixed(2)}px)` }}>
      <div style={{ position: "relative", display: "inline-block", ...pop(f, Math.min(t0, enter + 4), { from: 0.8 }) }}>
        <div style={{ width: 360, height: 360, borderRadius: 999, overflow: "hidden", boxShadow: pal.shadow, background: pal.light ? "#E7E8EB" : "#24262B" }}>
          {p.photo ? (
            <Asset src={p.photo} style={{ width: 360, height: 360, objectFit: "cover" }} />
          ) : (
            <svg width="360" height="360" viewBox="0 0 100 100">
              <circle cx="50" cy="39" r="17" fill={pal.dim} />
              <path d="M16 96c3-20 17-30 34-30s31 10 34 30z" fill={pal.dim} />
            </svg>
          )}
        </div>
        {p.badge && f >= at(p.badgeOn ?? "", t0 + 20) && (
          <div style={{ position: "absolute", right: -10, bottom: 14, ...pop(f, at(p.badgeOn ?? "", t0 + 20)), background: pal.roles.brand, color: "#fff", fontSize: 34, fontWeight: 800, padding: "10px 22px", borderRadius: 99 }}>{p.badge}</div>
        )}
      </div>
      <div style={{ fontSize: 64, fontWeight: 800, color: pal.ink, marginTop: 40, minHeight: 78 }}>{typed.text}</div>
      {p.role && <div style={{ fontSize: 42, color: pal.dim, marginTop: 8, ...blurIn(f, t0 + 14) }}>{p.role}</div>}
      {p.quote && f >= q && (
        <Travel curve="measured" at={q} from="bottom" dist={120} dur={14}>
          <div style={{ marginTop: 44, padding: "30px 36px", borderRadius: 28, background: pal.raised, boxShadow: pal.shadow, fontSize: 42, lineHeight: 1.3, color: pal.ink, fontStyle: "italic" }}>“{p.quote}”</div>
        </Travel>
      )}
    </div>
  );
};
