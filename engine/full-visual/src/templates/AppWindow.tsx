// AppWindow: a real interface redrawn at its own geometry, only the rows the sentence needs. Rows type or arrive on
// their words; a fault happens to the window already on screen (a row turns red, a missing row opens dashed).
import React from "react";
import { Travel, blurIn, ease, mix, pop, prog, typeOn } from "../engine";
import { Asset, Tone, idle, need, useCues, usePalette } from "./kit";

export type WindowRow = {
  text: string;
  on?: string; // arrives on this word (else with the window)
  type?: boolean; // types itself on, character by character
  tone?: Tone;
  label?: string; // a field label on the left, like a form
  missing?: boolean; // the absent thing, drawn as its correction: a red dashed row with a pill
  pill?: string; // the pill's word ("missing", "falta")
  alarmOn?: string; // this row turns red on that word
  okOn?: string; // this row turns green on that word
};
export type AppWindowProps = {
  app: string; // the name in the title bar
  logo?: string; // an image in reels/<slug>/assets/
  url?: string; // an address bar, for a web page
  rows: WindowRow[];
  button?: string; // a primary button at the foot
  clickOn?: string; // a cursor presses the button on this word
};

export const AppWindow: React.FC<{ p: AppWindowProps }> = ({ p }) => {
  const { f, fps, at, enter, scene } = useCues();
  const pal = usePalette();
  const rows = need(p.rows, "rows", scene.id);
  const click = p.clickOn ? at(p.clickOn) : undefined;
  const pressed = click !== undefined && f >= click && f < click + 8;
  return (
    <div style={{ position: "absolute", left: 90, width: 900, top: 520, height: 930, display: "flex", flexDirection: "column", justifyContent: "center" }}>
    <Travel curve="measured" at={enter} from="bottom" dist={300} dur={18}>
      <div style={{ transform: `translateY(${idle(f, 3).toFixed(2)}px)`, background: pal.raised, borderRadius: 30, boxShadow: pal.shadow, border: `1.5px solid ${pal.hairline}`, overflow: "hidden", fontFamily: pal.font.ui }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "22px 30px", borderBottom: `1.5px solid ${pal.hairline}` }}>
          {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
            <span key={c} style={{ width: 20, height: 20, borderRadius: 99, background: c }} />
          ))}
          {p.logo && <Asset src={p.logo} style={{ width: 44, height: 44, marginLeft: 14 }} />}
          <span style={{ fontSize: 36, fontWeight: 700, color: pal.ink, marginLeft: p.logo ? 0 : 14 }}>{p.app}</span>
        </div>
        {p.url && (
          <div style={{ margin: "22px 30px 0", padding: "14px 24px", borderRadius: 16, background: pal.light ? "#F1F2F4" : "rgba(255,255,255,0.06)", fontSize: 32, color: pal.dim, fontFamily: pal.font.mono }}>
            {p.url}
          </div>
        )}
        <div style={{ padding: "18px 30px 30px" }}>
          {rows.map((r, i) => {
            const t0 = r.on ? at(r.on) : enter + 10 + i * 6;
            if (f < t0 - 1) return <div key={i} style={{ height: 0 }} />;
            const grow = prog(f, t0, 10, ease.out);
            const shown = r.type ? typeOn(r.text, f, t0, fps, 30).text : r.text;
            const ink = r.alarmOn && f >= at(r.alarmOn) ? mix(f, at(r.alarmOn), 6, pal.tone(r.tone), pal.roles.alarm)
              : r.okOn && f >= at(r.okOn) ? mix(f, at(r.okOn), 6, pal.tone(r.tone), pal.roles.positive)
              : pal.tone(r.missing ? "alarm" : r.tone);
            return (
              <div key={i} style={{ overflow: "hidden", maxHeight: 130 * grow, marginTop: 14 * grow }}>
                <div
                  style={{
                    display: "flex", alignItems: "center", gap: 22, padding: "18px 24px", borderRadius: 18, fontSize: 40, color: ink,
                    border: r.missing ? `3px dashed ${pal.roles.alarm}` : `1.5px solid ${pal.hairline}`,
                    background: r.missing ? "rgba(215,37,58,0.08)" : "transparent",
                    ...(r.type ? {} : blurIn(f, t0, { dur: 8 })),
                  }}
                >
                  {r.label && <span style={{ color: pal.dim, minWidth: 180 }}>{r.label}</span>}
                  <span style={{ flex: 1, fontWeight: r.missing ? 600 : 500 }}>{shown}</span>
                  {r.missing && (
                    <span style={{ ...pop(f, t0 + 6), fontSize: 32, fontWeight: 700, color: "#fff", background: pal.roles.alarm, borderRadius: 99, padding: "6px 18px" }}>
                      {r.pill ?? "missing"}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
          {p.button && (
            <div style={{ marginTop: 26, padding: "24px", borderRadius: 18, textAlign: "center", fontSize: 40, fontWeight: 700, color: "#fff", background: pal.roles.link, transform: `scale(${pressed ? 0.96 : 1})` }}>
              {p.button}
            </div>
          )}
        </div>
      </div>
    </Travel>
    </div>
  );
};
