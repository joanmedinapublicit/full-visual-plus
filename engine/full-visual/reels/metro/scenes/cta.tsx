// cta, 25.8 s to the end: "Envíaselo a ese amigo que le ha apretado el gancho al metro pensando que estaba roto."
// The camera keeps pulling back from the hook until the whole reel is this reel, playing in Instagram's Reels screen on
// a phone (@resultaaquee), the hook still rattling in it. A finger taps the paper plane; the share sheet rises
// (Buscar, friends with their names); on "amigo" it picks Javi; on "roto" it taps Enviar, which turns into "Enviado".
// The first frame of this scene is exactly the last frame of the previous one: the phone starts so close that its
// screen is the whole frame, and the pull back is the camera move. Instagram's layout is the one the PS5 reel redrew at
// its real geometry (iOS, 375 x 812 pt), at 2.1 px a point, with the sheet half open (two rows of friends).
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { arrive, draw, ease, mix, pop, prog, useScene } from "../../../src/engine";
import { FRIENDS, FriendFace } from "./faces";
import { Finger } from "./finger";
import { UI, W, H } from "./kit";
import { MetroWorld } from "./world";

const K = 2.1; // px per point
const SCR = { x: 146, y: -175, w: 375 * K, h: 812 * K, r: 55 * K };
const pt = (x: number, y: number) => ({ x: SCR.x + x * K, y: SCR.y + y * K });
const IG_BLUE = "#0095F6";
const HANDLE = "resultaaquee";
const VIDEO_H = 722; // pt: the reel, above the tab bar
const SHARE = pt(346, 588); // the paper plane
const SHEET_TOP = 960; // frame px: half open, so the reel still shows above it
const COLS = [71, 187, 302];
const ROWS = [100, 221];
const AV = 70 * K;
const avatarAt = (i: number) => ({ x: SCR.x + COLS[i % 3] * K, y: SHEET_TOP + ROWS[Math.floor(i / 3)] * K });
const PICK = 1; // Javi
const SEND = { x: SCR.x + 187.5 * K, y: SCR.y + 812 * K - 34 * K - 22 * K, w: 343 * K, h: 44 * K };
// this reel inside the screen: the whole 1080 x 1920 frame, fitted to the screen's width, centred in the video area
const WS = SCR.w / W;
const WY = (VIDEO_H * K - H * WS) / 2;
// the pull back: from a phone so close that the reel inside it is exactly the frame, to the phone in place
const Z0 = 1 / WS;
const T0 = { x: -Z0 * SCR.x, y: -Z0 * (SCR.y + WY) };
const logo = () => staticFile("metro/cta-rq-logo.png");

type IconKind = "heart" | "comment" | "repost" | "share" | "more" | "home" | "reels" | "search";
const Icon: React.FC<{ kind: IconKind; size?: number }> = ({ kind, size = 28 * K }) => {
  const s = { stroke: "#fff", strokeWidth: 2, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block", overflow: "visible", filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.35))" }}>
      {kind === "heart" && <path d="M12 20.5 4.4 13A4.9 4.9 0 0 1 12 6.6a4.9 4.9 0 0 1 7.6 6.4L12 20.5z" {...s} />}
      {kind === "comment" && <path d="M20.6 16.9A9.2 9.2 0 1 0 17.1 20.4L21.7 21.7l-1.1-4.8z" {...s} />}
      {kind === "repost" && (
        <g {...s}>
          <path d="M4.5 11V8.6a2.6 2.6 0 0 1 2.6-2.6h11.4M15.6 3l3 3-3 3" />
          <path d="M19.5 13v2.4a2.6 2.6 0 0 1-2.6 2.6H5.5M8.4 21l-3-3 3-3" />
        </g>
      )}
      {kind === "share" && (
        <g {...s}>
          <path d="M21.6 2.6 2.6 9.4l7.6 3.9 3.9 7.6 7.5-18.3z" />
          <path d="M21.6 2.6 10.2 13.3" />
        </g>
      )}
      {kind === "more" && (
        <g fill="#fff">
          <circle cx="5" cy="12" r="1.7" />
          <circle cx="12" cy="12" r="1.7" />
          <circle cx="19" cy="12" r="1.7" />
        </g>
      )}
      {kind === "home" && <path d="M3.5 10.6 12 3.5l8.5 7.1V20a.8.8 0 0 1-.8.8h-4.9v-6.2H9.2v6.2H4.3a.8.8 0 0 1-.8-.8z" {...s} />}
      {kind === "reels" && (
        <g>
          <rect x="2.8" y="2.8" width="18.4" height="18.4" rx="5" fill="#fff" />
          <path d="M3 8.2h18M8.4 3l2.6 5.2M14 3l2.6 5.2" stroke="#000" strokeWidth="1.6" />
          <path d="M10 11.4v6l5-3z" fill="#000" />
        </g>
      )}
      {kind === "search" && (
        <g {...s}>
          <circle cx="10.6" cy="10.6" r="7" />
          <path d="m16 16 5 5" />
        </g>
      )}
    </svg>
  );
};

/** the account's profile picture: the "Resulta que" logo */
const Avatar: React.FC<{ size: number; ring?: boolean }> = ({ size, ring }) => (
  <Img src={logo()} style={{ display: "block", width: size, height: size, borderRadius: size / 2, boxShadow: ring ? "0 0 0 2px #fff" : undefined }} />
);

export const Share: React.FC = () => {
  const { f, cue, scene } = useScene();
  const t = { from: scene.from, envia: cue("Envíaselo"), amigo: cue("amigo"), roto: cue("roto") };

  // the pull back, one move, eased in and out
  const pull = prog(f, t.from - 2, 24, ease.inOut);
  const z = Z0 + (1 - Z0) * pull;
  const tx = T0.x * (1 - pull);
  const ty = T0.y * (1 - pull);
  const ui = prog(f, t.from + 10, 12, ease.out); // Instagram's own layer, once the phone reads as a phone

  // the taps: the press lands on its word
  const tapShare = t.envia + 22;
  const tapPick = t.amigo + 8;
  const tapSend = t.roto + 1;
  const pressAt = (w: number) => (f >= w - 4 && f < w + 10 ? (f < w ? prog(f, w - 4, 4, ease.out) : 1 - prog(f, w + 3, 7, ease.inOut)) : 0);
  const press = Math.max(pressAt(tapShare), pressAt(tapPick), pressAt(tapSend));
  const sheet = arrive(f, tapShare + 2, 20);
  const dim = prog(f, tapShare + 2, 14, ease.out);
  const picked = f >= tapPick;
  const footer = arrive(f, tapPick + 4, 16);
  const sent = prog(f, tapSend + 1, 8, ease.inOut);
  const ripple = (w: number) => (f >= w && f < w + 22 ? (f - w) / 22 : -1);

  // the finger: in from the lower right as the phone settles, then onto each thing it touches
  const pick = avatarAt(PICK);
  const stops = [
    { f: t.from + 6, x: SHARE.x + 300, y: SHARE.y + 820 },
    { f: tapShare - 3, x: SHARE.x, y: SHARE.y + 4 },
    { f: tapShare + 10, x: SHARE.x + 8, y: SHARE.y + 40 },
    { f: tapPick - 3, x: pick.x + 6, y: pick.y + 8 },
    { f: tapPick + 14, x: pick.x + 30, y: pick.y + 60 },
    { f: t.roto - 26, x: SEND.x + 160, y: SEND.y + 70 },
    { f: tapSend - 3, x: SEND.x + 130, y: SEND.y + 6 },
    { f: tapSend + 12, x: SEND.x + 150, y: SEND.y + 40 },
    { f: tapSend + 46, x: SEND.x + 620, y: SEND.y + 760 },
  ];
  let si = 0;
  while (si < stops.length - 2 && f > stops[si + 1].f) si++;
  const a = stops[si];
  const b = stops[si + 1];
  const k = prog(f, a.f, b.f - a.f, si === stops.length - 2 ? ease.in : ease.inOut);
  const tip = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k - Math.sin(Math.PI * k) * Math.min(60, Math.hypot(b.x - a.x, b.y - a.y) * 0.12) };
  const breathe = Math.sin(f * 0.11) * 3;
  const fingerOn = f >= t.from + 6 && f < tapSend + 46;
  const fingerIn = prog(f, t.from + 6, 14, ease.out);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${z.toFixed(5)})` }}>
        {/* the phone's shadow and body appear as it moves away */}
        <div style={{ opacity: pull }}>
          <div style={{ position: "absolute", left: SCR.x - 60, top: SCR.y + SCR.h - 120, width: SCR.w + 120, height: 220, borderRadius: "50%", background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0.75), transparent 70%)", filter: "blur(18px)" }} />
          <div style={{ position: "absolute", left: SCR.x - 16, top: SCR.y - 16, width: SCR.w + 32, height: SCR.h + 32, borderRadius: SCR.r + 16, background: "linear-gradient(100deg, #4b4c52 0%, #1a1b1e 7%, #0d0d0f 50%, #1a1b1e 93%, #4b4c52 100%)", boxShadow: "inset 0 0 0 2px #5d5e64, inset 0 0 0 5px #121214, 0 30px 80px rgba(0,0,0,0.6)" }} />
          <div style={{ position: "absolute", left: SCR.x - 20, top: 640, width: 6, height: 150, borderRadius: 3, background: "linear-gradient(90deg, #2a2b2f, #5a5b61)" }} />
          <div style={{ position: "absolute", left: SCR.x + SCR.w + 14, top: 560, width: 6, height: 220, borderRadius: 3, background: "linear-gradient(90deg, #5a5b61, #2a2b2f)" }} />
        </div>

        {/* the screen */}
        <div style={{ position: "absolute", left: SCR.x, top: SCR.y, width: SCR.w, height: SCR.h, borderRadius: SCR.r, overflow: "hidden", background: `rgba(16,16,16,${pull.toFixed(3)})` }}>
          {/* this reel, playing: the same tape, its hook still rattling */}
          <div style={{ position: "absolute", left: 0, top: WY, width: W, height: H, transformOrigin: "0 0", transform: `scale(${WS.toFixed(5)})` }}>
            <div style={{ position: "absolute", inset: 0, opacity: pull, backgroundImage: "linear-gradient(rgba(255,255,255,0.022) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.022) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
            <MetroWorld maskK={1 - pull} />
          </div>
          <div style={{ position: "absolute", left: 0, top: 0, width: SCR.w, height: VIDEO_H * K, background: "linear-gradient(to bottom, transparent 62%, rgba(0,0,0,0.5))", opacity: ui }} />

          {/* Instagram's Reels screen, over the video */}
          <div style={{ position: "absolute", inset: 0, opacity: ui }}>
            {(["heart", "comment", "repost", "share", "more"] as const).map((kind, j) => {
              const c = pt(346, [385, 452, 519, 588, 654][j]);
              const hitK = kind === "share" ? pressAt(tapShare) : 0;
              return (
                <div key={kind} style={{ position: "absolute", left: c.x - SCR.x - 14 * K, top: c.y - SCR.y - 14 * K, transform: `scale(${(1 - 0.14 * hitK).toFixed(3)})` }}>
                  <Icon kind={kind} />
                </div>
              );
            })}
            <div style={{ position: "absolute", left: (346 - 12) * K, top: (697 - 12) * K, width: 24 * K, height: 24 * K, borderRadius: 6 * K, overflow: "hidden", boxShadow: "0 0 0 2px #fff" }}>
              <Avatar size={24 * K} />
            </div>
            <div style={{ position: "absolute", left: 14 * K, top: (657 - 16) * K, display: "flex", alignItems: "center", gap: 10 * K }}>
              <Avatar size={32 * K} ring />
              <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 30, color: "#fff" }}>{HANDLE}</div> {/* texture */}
              <div style={{ height: 28 * K, padding: `0 ${12 * K}px`, borderRadius: 8 * K, border: "2px solid rgba(255,255,255,0.7)", display: "flex", alignItems: "center", fontFamily: UI, fontWeight: 600, fontSize: 28, color: "#fff" }}>Seguir</div> {/* texture */}
            </div>
            <div style={{ position: "absolute", left: 56 * K, top: 676 * K, display: "flex", alignItems: "center", gap: 10, fontFamily: UI, fontWeight: 500, fontSize: 26, color: "rgba(255,255,255,0.92)" }}> {/* texture */}
              <svg width={24} height={24} viewBox="0 0 24 24"><path d="M9 18V5l11-2v13" stroke="#fff" strokeWidth="2.2" fill="none" /><circle cx="6.5" cy="18" r="2.8" fill="#fff" /><circle cx="17.5" cy="16" r="2.8" fill="#fff" /></svg>
              {HANDLE} · Audio original
            </div>
            {/* the tab bar */}
            <div style={{ position: "absolute", left: 0, right: 0, top: VIDEO_H * K, bottom: 0, background: "#000" }}>
              {(["home", "reels", "share", "search"] as const).map((kind, j) => (
                <div key={kind} style={{ position: "absolute", left: [38, 113, 187, 262][j] * K - 13 * K, top: (756 - VIDEO_H - 13) * K }}>
                  <Icon kind={kind} size={26 * K} />
                </div>
              ))}
              <div style={{ position: "absolute", left: 336 * K - 13 * K, top: (756 - VIDEO_H - 13) * K }}>
                <Avatar size={26 * K} />
              </div>
            </div>
          </div>

          {/* the share sheet: the reel dims behind it */}
          {dim > 0 && <div style={{ position: "absolute", inset: 0, background: "#000", opacity: 0.45 * dim }} />}
          {sheet > 0 && (
            <div style={{ position: "absolute", left: 0, top: SHEET_TOP - SCR.y + (1 - sheet) * 900, width: SCR.w, height: SCR.h - (SHEET_TOP - SCR.y), borderRadius: `${16 * K}px ${16 * K}px 0 0`, background: "#262626", boxShadow: "0 -10px 40px rgba(0,0,0,0.5)" }}>
              <div style={{ position: "absolute", left: SCR.w / 2 - 18 * K, top: 5 * K, width: 36 * K, height: 5 * K, borderRadius: 3 * K, background: "#5b5b5b" }} />
              <div style={{ position: "absolute", left: 13 * K, top: 20 * K, width: 282 * K, height: 40 * K, borderRadius: 12 * K, background: "#363636", display: "flex", alignItems: "center", gap: 8 * K, paddingLeft: 12 * K }}>
                <svg width={17 * K} height={17 * K} viewBox="0 0 24 24"><circle cx="10.6" cy="10.6" r="7" stroke="#a8a8a8" strokeWidth="2.4" fill="none" /><path d="m16 16 5 5" stroke="#a8a8a8" strokeWidth="2.4" strokeLinecap="round" /></svg>
                <div style={{ fontFamily: UI, fontWeight: 400, fontSize: 36, color: "#a8a8a8" }}>Buscar</div>
              </div>
              <div style={{ position: "absolute", left: (340 - 20) * K, top: 20 * K, width: 40 * K, height: 40 * K, borderRadius: 20 * K, background: "#363636", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width={20 * K} height={20 * K} viewBox="0 0 24 24" fill="none" stroke="#f5f5f5" strokeWidth="2" strokeLinecap="round"><circle cx="9" cy="8" r="3.6" /><path d="M2.5 20c.6-3.8 3.2-6 6.5-6s5.9 2.2 6.5 6" /><path d="M18.5 8v6M15.5 11h6" /></svg>
              </div>
              {FRIENDS.slice(0, 6).map((p, i) => {
                const c = avatarAt(i);
                const isPick = i === PICK;
                const sel = isPick && picked;
                const tapK = isPick ? pressAt(tapPick) : 0;
                return (
                  <div key={p.name} style={{ position: "absolute", left: c.x - SCR.x - 75, top: c.y - SHEET_TOP - AV / 2, width: 150, textAlign: "center" }}>
                    <div style={{ position: "relative", width: AV, height: AV, margin: "0 auto", transform: `scale(${(1 - 0.06 * tapK).toFixed(3)})` }}>
                      <FriendFace p={p} size={AV} id={`metro-${i}`} />
                      {sel && <div style={{ position: "absolute", inset: -9, borderRadius: "50%", border: `5px solid ${IG_BLUE}`, ...pop(f, tapPick, { dur: 9, from: 0.86 }) }} />}
                      {sel && (
                        <div style={{ position: "absolute", right: -8, bottom: -6, width: 52, height: 52, borderRadius: 26, background: IG_BLUE, border: "5px solid #262626", display: "flex", alignItems: "center", justifyContent: "center", ...pop(f, tapPick + 2, { dur: 9 }) }}>
                          <svg width={28} height={28} viewBox="0 0 20 20"><path d="M4 10.5 L8.5 15 L16 6" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" {...draw(f, tapPick + 3, 8)} /></svg>
                        </div>
                      )}
                    </div>
                    <div style={{ marginTop: 14, fontFamily: UI, fontWeight: sel ? 700 : 400, fontSize: 30, color: "#f5f5f5" }}>{p.name}</div> {/* texture */}
                  </div>
                );
              })}
              {/* picked: the Enviar button comes up from the bottom */}
              {footer > 0 && (
                <div style={{ position: "absolute", left: 0, right: 0, top: SEND.y - SEND.h / 2 - 16 * K - SHEET_TOP + (1 - footer) * 320, height: 400, background: "#262626", borderTop: "2px solid #363636" }}>
                  <div
                    style={{
                      position: "absolute",
                      left: SEND.x - SCR.x - SEND.w / 2,
                      top: 16 * K,
                      width: SEND.w,
                      height: SEND.h,
                      borderRadius: 12 * K,
                      overflow: "hidden",
                      background: mix(f, tapSend + 1, 8, IG_BLUE, "#363636"),
                      transform: `scale(${(1 - 0.03 * pressAt(tapSend)).toFixed(3)})`,
                    }}
                  >
                    {ripple(tapSend) >= 0 && (
                      <div style={{ position: "absolute", left: 130 + SEND.w / 2 - 700 * ripple(tapSend), top: SEND.h / 2 - 700 * ripple(tapSend), width: 1400 * ripple(tapSend), height: 1400 * ripple(tapSend), borderRadius: "50%", background: `rgba(255,255,255,${(0.3 * (1 - ripple(tapSend))).toFixed(2)})` }} />
                    )}
                    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: UI, fontWeight: 600, fontSize: 36, color: "#fff", opacity: 1 - sent, transform: `translateY(${(-16 * sent).toFixed(1)}px)` }}>Enviar</div>
                    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: UI, fontWeight: 600, fontSize: 36, color: "#fff", opacity: sent, transform: `translateY(${(16 * (1 - sent)).toFixed(1)}px)` }}>
                      <svg width={34} height={34} viewBox="0 0 34 34"><path d="M6 18 L13.5 25.5 L28 9" stroke="#fff" strokeWidth="4.2" fill="none" strokeLinecap="round" strokeLinejoin="round" {...draw(f, tapSend + 4, 10)} /></svg>
                      Enviado
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          {/* the home indicator and the glass */}
          <div style={{ position: "absolute", left: SCR.w / 2 - 67 * K, top: SCR.h - 9 * K, width: 134 * K, height: 5 * K, borderRadius: 3 * K, background: "#fff", opacity: 0.9 * ui }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, rgba(255,255,255,0.05), transparent 35%, transparent 70%, rgba(255,255,255,0.025))", opacity: pull, pointerEvents: "none" }} />
        </div>

        {/* the touch: a ring where the finger lands */}
        {[tapShare, tapPick].map((w) => {
          const r = ripple(w);
          if (r < 0) return null;
          const c = w === tapShare ? SHARE : pick;
          return <div key={w} style={{ position: "absolute", left: c.x - 40 - 70 * r, top: c.y - 40 - 70 * r, width: 80 + 140 * r, height: 80 + 140 * r, borderRadius: "50%", border: `${(4 * (1 - r)).toFixed(1)}px solid rgba(255,255,255,${(0.7 * (1 - r)).toFixed(2)})` }} />;
        })}
        {/* the finger */}
        {fingerOn && (
          <div style={{ position: "absolute", left: tip.x, top: tip.y + breathe * (1 - press), opacity: fingerIn, transform: `scale(${(1.04 - 0.04 * press).toFixed(3)})`, transformOrigin: "0 0" }}>
            <Finger angle={-24} w={118} length={900} press={press} />
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
