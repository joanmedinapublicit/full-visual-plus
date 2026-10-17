// Phone: a conversation or notifications on a phone, each bubble arriving on its word. For the moment someone
// texted, the DM that arrives, the notification that gives it away.
import React from "react";
import { Travel, pop, typeOn } from "../engine";
import { Asset, idle, need, useCues, usePalette } from "./kit";

export type PhoneMessage = { text: string; on?: string; from?: "them" | "me"; type?: boolean };
export type PhoneProps = { title: string; avatar?: string; messages: PhoneMessage[]; style?: "messages" | "notifications" };

const W = 560, H = 920;

export const Phone: React.FC<{ p: PhoneProps }> = ({ p }) => {
  const { f, fps, at, enter, scene } = useCues();
  const pal = usePalette();
  const msgs = need(p.messages, "messages", scene.id);
  const notif = p.style === "notifications";
  return (
    <Travel curve="measured" at={enter} from="bottom" dist={320} dur={18} style={{ position: "absolute", left: (1080 - W) / 2, top: 525, width: W, height: H }}>
      <div style={{ width: W, height: H, borderRadius: 86, background: "#0A0A0B", padding: 18, boxSizing: "border-box", boxShadow: pal.shadow, transform: `translateY(${idle(f, 3).toFixed(2)}px)` }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 70, overflow: "hidden", background: notif ? "linear-gradient(160deg,#3B4C7A,#7A4E7E 60%,#C77A63)" : "#FFFFFF", fontFamily: pal.font.ui }}>
          <div style={{ position: "absolute", top: 18, left: "50%", width: 170, height: 46, marginLeft: -85, borderRadius: 30, background: "#000" }} />
          {!notif && (
            <div style={{ position: "absolute", top: 86, left: 0, right: 0, textAlign: "center", borderBottom: "1.5px solid #ECECEF", paddingBottom: 18 }}>
              {p.avatar && <Asset src={p.avatar} style={{ width: 84, height: 84, borderRadius: 99, objectFit: "cover" }} />}
              <div style={{ fontSize: 34, fontWeight: 650, color: "#111", marginTop: 6 }}>{p.title}</div>
            </div>
          )}
          {notif && <div style={{ position: "absolute", top: 110, left: 0, right: 0, textAlign: "center", fontSize: 120, fontWeight: 300, color: "rgba(255,255,255,0.92)" }}>9:41</div>}
          <div style={{ position: "absolute", left: 26, right: 26, top: notif ? 300 : 280, display: "flex", flexDirection: "column", gap: 18 }}>
            {msgs.map((m, i) => {
              const t0 = m.on ? at(m.on) : enter + 16 + i * 14;
              if (f < t0) return null;
              const text = m.type ? typeOn(m.text, f, t0, fps, 28).text : m.text;
              if (notif) {
                return (
                  <div key={i} style={{ ...pop(f, t0, { from: 0.85 }), background: "rgba(245,245,247,0.82)", borderRadius: 34, padding: "22px 26px", display: "flex", gap: 18, alignItems: "center" }}>
                    {p.avatar && <Asset src={p.avatar} style={{ width: 70, height: 70, borderRadius: 18 }} />}
                    <div>
                      <div style={{ fontSize: 32, fontWeight: 700, color: "#111" }}>{p.title}</div>
                      <div style={{ fontSize: 32, color: "#222", lineHeight: 1.25 }}>{text}</div>
                    </div>
                  </div>
                );
              }
              const me = m.from === "me";
              return (
                <div key={i} style={{ alignSelf: me ? "flex-end" : "flex-start", maxWidth: "82%", transformOrigin: me ? "right bottom" : "left bottom", ...pop(f, t0, { from: 0.7 }) }}>
                  <div style={{ background: me ? "#0A84FF" : "#E9E9EB", color: me ? "#fff" : "#111", fontSize: 38, lineHeight: 1.28, padding: "20px 28px", borderRadius: 36 }}>{text}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Travel>
  );
};
