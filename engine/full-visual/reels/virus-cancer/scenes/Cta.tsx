// Scene `cta`: "Envíaselo a ese amigo que cree que todos los virus son malos."
// This reel, playing in Instagram on a phone: Beata in her lab, a flask of her viruses in her hand. "Envíaselo": a
// finger taps the paper plane and the share sheet rises with four friends. "amigo": it picks one. "virus": his
// picture grows: a grumpy green virus. "malos": Enviar, and the sheet says Enviado.
import React from "react";
import { ease, prog, useScene } from "../../../src/engine";
import { Backdrop, Beata, C, FONT, KitDefs, Lab, Measles, PointHand } from "./kit";

const PH = { x: 230, y: 520, w: 620, h: 1260, r: 72, bezel: 11 };
const SC = { x: PH.x + PH.bezel, y: PH.y + PH.bezel, w: PH.w - 2 * PH.bezel, h: PH.h - 2 * PH.bezel };
const NAV = 92;
const K = SC.w / 1080;
const AREA_Y = SC.y + SC.h - NAV - 1920 * K;
const IG_BLUE = "#0095F6";
const SHARE = { x: SC.x + SC.w - 50, y: SC.y + 880 };
const SHEET_TOP = SC.y + 520;
const FRIENDS = ["Marcos", "Lucía", "Dani", "Ana"];
const friendAt = (i: number) => ({ x: SC.x + 82 + i * 142, y: SHEET_TOP + 210 });
const SEND = { x: SC.x + SC.w / 2, y: SHEET_TOP + 560 };

const Icon: React.FC<{ kind: "heart" | "comment" | "repost" | "share"; x: number; y: number }> = ({ kind, x, y }) => {
  const s = { stroke: "#fff", strokeWidth: 3.4, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <g transform={`translate(${x - 26} ${y - 26}) scale(1.08)`}>
      {kind === "heart" && <path d="M24 40 C10 30 6 22 8 16 C10 9 19 8 24 15 C29 8 38 9 40 16 C42 22 38 30 24 40Z" {...s} />}
      {kind === "comment" && <path d="M40 24 A16 15 0 1 0 33 37 L41 40 L38 33 A15 15 0 0 0 40 24Z" {...s} />}
      {kind === "repost" && (
        <g {...s}>
          <path d="M10 22 V18 Q10 14 14 14 H36 M31 9 L36 14 L31 19" />
          <path d="M38 26 V30 Q38 34 34 34 H12 M17 39 L12 34 L17 29" />
        </g>
      )}
      {kind === "share" && <path d="M42 8 L6 20 L21 26 L27 42Z M21 26 L42 8" {...s} />}
    </g>
  );
};

/** a friend's picture: a drawn face, or for the first one a grumpy virus */
const Avatar: React.FC<{ i: number; x: number; y: number; r: number; f: number }> = ({ i, x, y, r, f }) => {
  const bg = ["#2E5BD8", "#E0548A", "#F0A030", "#3DBE8A"][i];
  const hair = ["#000", "#5A3826", "#1E1E1E", "#C8923E"][i];
  const skin = ["#000", "#F2C3A0", "#B97E5A", "#F4B48E"][i];
  return (
    <g>
      <defs>
        <clipPath id={`av-${i}`}>
          <circle cx={x} cy={y} r={r} />
        </clipPath>
      </defs>
      <circle cx={x} cy={y} r={r} fill={bg} />
      <g clipPath={`url(#av-${i})`}>
        {i === 0 ? (
          <Measles x={x} y={y + r * 0.1} r={r * 0.62} f={f} seed={5} glow={0} spikes={14} face="grumpy" />
        ) : (
          <g>
            <ellipse cx={x} cy={y + r * 1.05} rx={r * 0.8} ry={r * 0.55} fill={["", "#7B4DE0", "#2EA6A0", "#FF6F61"][i]} />
            <ellipse cx={x} cy={y + r * 0.05} rx={r * 0.42} ry={r * 0.48} fill={skin} />
            <path d={`M ${x - r * 0.45} ${y - r * 0.05} Q ${x - r * 0.5} ${y - r * 0.62} ${x} ${y - r * 0.6} Q ${x + r * 0.5} ${y - r * 0.62} ${x + r * 0.45} ${y - r * 0.05} Q ${x + r * 0.3} ${y - r * 0.35} ${x} ${y - r * 0.36} Q ${x - r * 0.3} ${y - r * 0.35} ${x - r * 0.45} ${y - r * 0.05} Z`} fill={hair} />
            <circle cx={x - r * 0.16} cy={y + r * 0.05} r={r * 0.06} fill="#1A1238" />
            <circle cx={x + r * 0.16} cy={y + r * 0.05} r={r * 0.06} fill="#1A1238" />
            <path d={`M ${x - r * 0.14} ${y + r * 0.24} Q ${x} ${y + r * 0.32} ${x + r * 0.14} ${y + r * 0.24}`} stroke="#7A3A3A" strokeWidth={r * 0.05} fill="none" strokeLinecap="round" />
          </g>
        )}
      </g>
    </g>
  );
};

export const Cta: React.FC = () => {
  const { f, cue, scene } = useScene();
  const t = { send: cue("Envíaselo"), amigo: cue("amigo"), virus: cue("virus"), malos: cue("malos") };
  const sheet = prog(f, t.send + 7, 12, ease.out);
  const picked = f >= t.amigo + 2;
  const grow = prog(f, t.virus - 2, 12, ease.out);
  const sent = f >= t.malos + 4;

  // the finger: resting below the share button as the scene opens, a tap on each word
  const stops = [
    { f: scene.from - 6, x: SHARE.x + 30, y: SHARE.y + 330 },
    { f: t.send + 2, ...SHARE },
    { f: t.amigo - 4, ...friendAt(0) },
    { f: t.malos - 4, ...SEND },
  ];
  let i = 0;
  while (i < stops.length - 2 && f > stops[i + 1].f) i++;
  const a = stops[i];
  const b = stops[Math.min(i + 1, stops.length - 1)];
  const seg = prog(f, a.f + (i === 0 ? 0 : 6), Math.max(1, b.f - a.f - (i === 0 ? 0 : 6)), ease.inOut);
  const fx = a.x + (b.x - a.x) * seg;
  const fy = a.y + (b.y - a.y) * seg - Math.sin(seg * Math.PI) * 30;
  const taps = [t.send + 5, t.amigo, t.malos];
  const press = Math.max(...taps.map((w) => (f >= w - 3 && f < w + 9 ? (f < w ? prog(f, w - 3, 3) : 1 - prog(f, w + 2, 7)) : 0)));

  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <KitDefs />
      <Backdrop f={f} seed={81} cells={9} membrane={false} />
      <defs>
        <clipPath id="cta-screen">
          <rect x={SC.x} y={SC.y} width={SC.w} height={SC.h} rx={PH.r - PH.bezel} />
        </clipPath>
        <linearGradient id="cta-phone" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3A3B40" />
          <stop offset="0.4" stopColor="#121214" />
          <stop offset="1" stopColor="#2A2B2F" />
        </linearGradient>
      </defs>
      {/* the phone */}
      <rect x={PH.x} y={PH.y + 30} width={PH.w} height={PH.h} rx={PH.r} fill="#000" opacity={0.4} />
      <rect x={PH.x} y={PH.y} width={PH.w} height={PH.h} rx={PH.r} fill="url(#cta-phone)" stroke="#4A4B50" strokeWidth={2} />
      <g clipPath="url(#cta-screen)">
        <rect x={SC.x} y={SC.y} width={SC.w} height={SC.h} fill="#000" />
        {/* this reel, playing */}
        <g transform={`translate(${SC.x} ${AREA_Y}) scale(${K.toFixed(5)})`}>
          <Backdrop f={f} seed={14} cells={0} membrane={false} />
          <Lab f={f} k={1} />
          <Beata x={520} y={1000} s={1.25} f={f} look={[0, 0.05]} rightHand={[-300, 330]} flask={1} leftHand={[250, 700]} glow={{ x: 118, y: 300, r: 30, color: "#9BFF5A", o: 1 }} />
        </g>
        <rect x={SC.x} y={SC.y + SC.h - 360} width={SC.w} height={360} fill="url(#vc-captionfade)" opacity={0} />
        {/* Instagram's reel screen */}
        <text x={SC.x + 24} y={SC.y + 56} fontFamily="Inter, sans-serif" fontWeight={700} fontSize={32} fill="#fff">
          Reels
        </text>
        {(["heart", "comment", "repost", "share"] as const).map((kind, j) => (
          <Icon key={kind} kind={kind} x={SC.x + SC.w - 50} y={SC.y + 616 + j * 88} />
        ))}
        <circle cx={SC.x + 52} cy={SC.y + 1010} r={26} fill="#2A1554" stroke="#fff" strokeWidth={2} />
        <text x={SC.x + 92} y={SC.y + 1019} fontFamily="Inter, sans-serif" fontWeight={700} fontSize={26} fill="#fff">
          resultaaquee
        </text>
        <text x={SC.x + 26} y={SC.y + 1070} fontFamily="Inter, sans-serif" fontWeight={500} fontSize={24} fill="#fff" opacity={0.9}>
          Esta viróloga se inyectó en su propio tumor… {/* texture */}
        </text>
        <rect x={SC.x} y={SC.y + SC.h - NAV} width={SC.w} height={NAV} fill="#000" />
        {[0, 1, 2, 3, 4].map((j) => (
          <rect key={j} x={SC.x + 46 + j * 118} y={SC.y + SC.h - NAV + 28} width={34} height={34} rx={j === 4 ? 17 : 8} fill="none" stroke="#fff" strokeWidth={3} opacity={j === 1 ? 1 : 0.8} />
        ))}

        {/* the share sheet */}
        {sheet > 0 && (
          <g>
            <rect x={SC.x} y={SC.y} width={SC.w} height={SC.h} fill="#000" opacity={0.45 * sheet} />
            <g transform={`translate(0 ${((1 - sheet) * 800).toFixed(1)})`}>
              <rect x={SC.x} y={SHEET_TOP} width={SC.w} height={SC.h} rx={30} fill="#262626" />
              <rect x={SC.x + SC.w / 2 - 30} y={SHEET_TOP + 14} width={60} height={6} rx={3} fill="#5A5A5A" />
              <rect x={SC.x + 22} y={SHEET_TOP + 44} width={SC.w - 44} height={56} rx={14} fill="#363636" />
              <text x={SC.x + 44} y={SHEET_TOP + 82} fontFamily="Inter, sans-serif" fontSize={26} fill="#A8A8A8">
                Buscar
              </text>
              {FRIENDS.map((name, j) => {
                const c = friendAt(j);
                const sel = picked && j === 0;
                const big = j === 0 ? 1 + 0.75 * grow : 1;
                return (
                  <g key={name}>
                    <g transform={`translate(${c.x} ${c.y}) scale(${big.toFixed(3)}) translate(${-c.x} ${-c.y})`}>
                      {sel && <circle cx={c.x} cy={c.y} r={57} fill="none" stroke={IG_BLUE} strokeWidth={5} />}
                      <Avatar i={j} x={c.x} y={c.y} r={52} f={f} />
                      {sel && (
                        <g>
                          <circle cx={c.x + 38} cy={c.y + 38} r={18} fill={IG_BLUE} stroke="#262626" strokeWidth={3} />
                          <path d={`M ${c.x + 30} ${c.y + 38} L ${c.x + 36} ${c.y + 44} L ${c.x + 46} ${c.y + 32}`} stroke="#fff" strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                        </g>
                      )}
                    </g>
                    <text x={c.x} y={c.y + 92} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={600} fontSize={24} fill="#fff" opacity={j === 0 ? 1 - grow : 1}>
                      {name} {/* texture */}
                    </text>
                  </g>
                );
              })}
              <rect x={SC.x + 22} y={SEND.y - 36} width={SC.w - 44} height={72} rx={14} fill={sent ? "#363636" : IG_BLUE} opacity={picked ? 1 : 0.45} />
              {sent && <path d={`M ${SEND.x - 86} ${SEND.y} L ${SEND.x - 76} ${SEND.y + 10} L ${SEND.x - 60} ${SEND.y - 10}`} stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
              <text x={SEND.x + (sent ? 14 : 0)} y={SEND.y + 11} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={700} fontSize={32} fill="#fff" opacity={picked ? 1 : 0.6}>
                {sent ? "Enviado" : "Enviar"}
              </text>
            </g>
          </g>
        )}
      </g>
      {/* the finger */}
      <PointHand x={fx} y={fy} s={0.62} press={press} o={prog(f, scene.from + 2, 6)} />
    </svg>
  );
};
