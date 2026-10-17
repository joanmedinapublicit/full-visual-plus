// "Envíaselo a ese amigo que le da las gracias a ChatGPT, por si acaso."
// Above: a ChatGPT chat. Below: Instagram's share sheet. "Envíaselo": the sheet rises with your friends in it.
// "amigo": the cursor picks Dani. "gracias": in the chat, Dani's message "¡Gracias, ChatGPT! 🙏". "ChatGPT": the
// reply starts, from ChatGPT's mark. "acaso": the reply is the AI's eye, winking; the cursor taps Enviar: Enviado.
import React from "react";
import { Cursor, ease, prog, useScene } from "../../../src/engine";
import { Bot, C, Dust, EYE, Face, Glow, KitDefs, clamp01, lerp } from "./kit";
import { Mark } from "./logos";

const FRIENDS = [
  { name: "Lucía", bg: "#FF4F7B", hair: "#2B1A12", skin: "#E9B48F" },
  { name: "Dani", bg: "#2E7AEA", hair: "#3B2417", skin: "#F2C6A0" },
  { name: "Marta", bg: "#8A5CFF", hair: "#C9472A", skin: "#F4CFAE" },
  { name: "Javi", bg: "#3CF0A0", hair: "#1D1D25", skin: "#C98E6B" },
];
const SHEET_Y = 1030;

export const Cta: React.FC = () => {
  const { f, cue, scene } = useScene();
  const k = { envia: cue("Envíaselo"), amigo: cue("amigo"), gracias: cue("gracias"), chatgpt: cue("ChatGPT"), acaso: cue("acaso") };
  const chatIn = prog(f, scene.from - 10, 12, ease.out);
  const sheet = prog(f, k.envia - 6, 14, ease.outHard);
  const picked = f >= k.amigo;
  const msg = prog(f, k.gracias - 6, 10, ease.back);
  const reply = prog(f, k.chatgpt - 4, 10, ease.back);
  const wink = f >= k.acaso ? clamp01(1 - Math.abs(f - k.acaso - 8) / 8) : 0;
  const sent = f >= k.acaso;
  const sentPop = prog(f, k.acaso, 8, ease.back);
  const friendX = (i: number) => 165 + i * 250;

  return (
    <div style={{ position: "absolute", inset: 0, fontFamily: "Inter, sans-serif" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <KitDefs />
        <Glow x={540} y={900} r={620} color={C.violet} opacity={0.35} />
        <Dust f={f} seed={91} />
      </svg>

      {/* the chat */}
      <div style={{ position: "absolute", left: 90, width: 900, top: 545, height: 440, borderRadius: 36, background: "#171717", border: "2px solid #2E2E2E", opacity: chatIn, transform: `translateY(${lerp(60, 0, chatIn)}px)`, overflow: "hidden" }}>
        <div style={{ height: 76, display: "flex", alignItems: "center", gap: 14, padding: "0 28px", borderBottom: "2px solid #2A2A2A", color: "#fff", fontSize: 32, fontWeight: 700 }}>
          <Mark name="openai" size={40} color="#fff" />
          ChatGPT
        </div>
        {msg > 0 && (
          <div style={{ position: "absolute", right: 28, top: 104, maxWidth: 600, background: "#2F2F2F", color: "#fff", fontSize: 44, fontWeight: 600, padding: "18px 30px", borderRadius: 36, opacity: clamp01(msg * 1.5), transform: `scale(${lerp(0.7, 1, msg)})`, transformOrigin: "right center" }}>
            ¡Gracias, ChatGPT! 🙏
          </div>
        )}
        {reply > 0 && (
          <div style={{ position: "absolute", left: 28, top: 236, display: "flex", alignItems: "center", gap: 18, opacity: clamp01(reply * 1.5), transform: `scale(${lerp(0.7, 1, reply)})`, transformOrigin: "left center" }}>
            <div style={{ width: 60, height: 60, borderRadius: 30, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Mark name="openai" size={40} color="#000" />
            </div>
            <div style={{ width: 200, height: 150, borderRadius: 30, background: "#222", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: f >= k.acaso ? `0 0 40px rgba(255,51,85,0.5)` : undefined }}>
              {f < k.acaso ? (
                <div style={{ display: "flex", gap: 12 }}>
                  {[0, 1, 2].map((i) => (
                    <div key={i} style={{ width: 16, height: 16, borderRadius: 8, background: "#999", opacity: 0.4 + 0.6 * Math.abs(Math.sin(f / 8 + i)) }} />
                  ))}
                </div>
              ) : (
                <svg width={200} height={150}>
                  <Bot x={100} y={95} s={0.6} f={f} eye={EYE.red} lid={wink} look={[0.4, 0]} shine={0.9} seed={7} blink={false} antennae={false} />
                </svg>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Instagram's share sheet */}
      <div style={{ position: "absolute", left: 40, right: 40, top: SHEET_Y + lerp(500, 0, sheet), height: 470, borderRadius: "40px 40px 0 0", background: "#262626", opacity: clamp01(sheet * 2), overflow: "hidden" }}>
        <div style={{ width: 90, height: 8, borderRadius: 4, background: "#555", margin: "16px auto 0" }} />
        <div style={{ margin: "20px 30px 0", height: 66, borderRadius: 16, background: "#363636", display: "flex", alignItems: "center", padding: "0 24px", color: "#A8A8A8", fontSize: 32 }}>Buscar</div>
        <div style={{ display: "flex", justifyContent: "space-around", marginTop: 30, padding: "0 10px" }}>
          {FRIENDS.map((p, i) => {
            const me = i === 1 && picked;
            return (
              <div key={p.name} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, width: 200 }}>
                <div style={{ position: "relative" }}>
                  <Face size={130} bg={p.bg} hair={p.hair} skin={p.skin} />
                  {me && (
                    <div style={{ position: "absolute", right: -4, bottom: -4, width: 46, height: 46, borderRadius: 23, background: "#0095F6", border: "4px solid #262626", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${prog(f, k.amigo, 8, ease.back)})` }}>
                      <svg width={24} height={24} viewBox="0 0 24 24">
                        <path d="M5 12l5 5 9-10" stroke="#fff" strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  )}
                </div>
                <div style={{ color: "#fff", fontSize: 30, fontWeight: 600 }}>{p.name}</div>
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: 30, right: 30, bottom: 34, height: 84, borderRadius: 18, background: sent ? "#2E7D32" : picked ? "#0095F6" : "#1E3A5F", color: "#fff", fontSize: 38, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, transform: `scale(${sent ? lerp(0.92, 1, sentPop) : 1})` }}>
          {sent ? "Enviado ✓" : "Enviar"}
        </div>
      </div>

      <Cursor
        path={[
          { f: k.envia + 4, x: 900, y: 1620 },
          { f: k.amigo - 2, x: friendX(1) + 10, y: SHEET_Y + 200 },
          { f: k.amigo + 14, x: friendX(1) + 10, y: SHEET_Y + 200 },
          { f: k.acaso - 2, x: 560, y: SHEET_Y + 400 },
          { f: k.acaso + 30, x: 560, y: SHEET_Y + 400 },
        ]}
      />
    </div>
  );
};
