// Opening 2: "Imagina tener una infidelidad, y que una IA amenace con contarlo si la cambias por otra."
// Your phone, so close it fills the frame. Frame 0: it is falling into the frame, tilted, and hits on frame 4 with a
// shock ring; the notification slams down onto it: "Sé lo tuyo. 💔". "infidelidad": a huge heart pops over the screen,
// splits in two and the glass cracks. "IA": the glass bursts towards you and the AI comes out of the screen, grips the
// notification and stares at you with its red eye. "amenace": the eye narrows, the card
// burns red. "contarlo": the card opens: "Se lo cuento a todos." and your people light up under it.
// "otra": a blue "Nuevo modelo" banner drops at the top; the red eye snaps up to it.
import React from "react";
import { blurIn, draw, ease, mix, prog, Travel, useScene } from "../../../src/engine";
import { BLUEBOT, Bot, C, Dust, EYE, Face, Glow, KitDefs, clamp01, lerp, rnd } from "../../ia-humanidad/scenes/kit";

const PHONE = { x: 34, y: 520, w: 1012, r: 150 };
const SCREEN = { x: PHONE.x + 22, y: PHONE.y + 22, w: PHONE.w - 44 };
const CARD = { x: 84, y: 1060, w: 912 }; // page space
const AI = { x: 540, y: 968, s: 2.35 };

const AppIcon: React.FC<{ f: number; eye: string; open: number; blue?: boolean; seed: number; size?: number }> = ({ f, eye, open, blue, seed, size = 112 }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.24, background: blue ? "linear-gradient(160deg,#25407F,#0F1E4A)" : "linear-gradient(160deg,#2A1A63,#120B33)", overflow: "hidden", flex: "none", boxShadow: "0 4px 14px rgba(0,0,0,0.35)" }}>
    <svg width={size} height={size} viewBox="0 0 92 92">
      <Bot x={46} y={60} s={0.36} f={f} eye={eye} lid={1 - open} body={blue ? BLUEBOT : undefined} shine={0.8} seed={seed} antennae={false} blink={false} />
    </svg>
  </div>
);

export const HookH2: React.FC = () => {
  const { f, cue } = useScene();
  const k = { inf: cue("infidelidad"), ia: cue("IA"), amen: cue("amenace"), cont: cue("contarlo"), otra: cue("otra") };

  // it shakes hard from the first frame, and again when each notification lands
  const amp = (from: number, len: number) => (f >= from && f < from + len ? 1 - (f - from) / len : 0);
  // a phone vibrates in bursts: one as the notification lands, then every 0.8 s until the AI comes out of it
  const bursts = [-12, 36, 84, 132].filter((t) => t < k.ia - 8).map((t, i) => (i ? 0.7 : 1) * amp(t, i ? 22 : 42));
  const buzz = Math.max(0, ...bursts.slice(1), amp(4, 30), 0.7 * amp(k.inf, 16), amp(k.otra - 2, 16));
  const bx = buzz * 14 * Math.sin(f * 2.4);
  const brot = buzz * 1.1 * Math.sin(f * 1.9);
  // frame 0: the phone is still falling into the frame, tilted; it hits on frame 4
  const LAND = 4;
  const fallP = (fr: number) => prog(fr, -16, LAND + 16, ease.in);
  const fallY = -700 * (1 - fallP(f));
  const fallV = Math.abs(fallY - -700 * (1 - fallP(f - 1)));
  const fallRot = -13 * (1 - fallP(f));
  const impact = f >= LAND ? Math.exp(-(f - LAND) / 7) : 0;
  const squash = 1 - 0.035 * impact * Math.cos((f - LAND) * 0.9);
  // "infidelidad": a huge heart pops over the screen and splits in two
  const hIn = prog(f, k.inf - 8, 8, ease.back);
  const split = prog(f, k.inf + 3, 22, ease.in);
  // "IA": the glass bursts and the AI comes out
  const burst = prog(f, k.ia - 7, 24, ease.out);

  // the AI rises from inside the screen on "IA"
  const rise = prog(f, k.ia - 8, 11, ease.back);
  const threat = prog(f, k.amen, 6, ease.outHard);
  const grow = prog(f, k.cont - 18, 16, ease.out);
  const up = prog(f, k.otra + 2, 7, ease.out);
  const look: [number, number] = [lerp(Math.sin(f / 10) * 0.25, -0.2, up), lerp(lerp(0.15, 0.35, threat), -0.55, up)];
  const heart = f >= k.inf ? 1 + 0.9 * Math.exp(-(f - k.inf) / 7) : 1;
  const cardBorder = mix(f, k.amen, 8, "rgba(255,255,255,0.14)", C.red);
  const cardH = lerp(206, 400, grow);
  const people = [
    { name: "Pareja", bg: "#FF4F7B", hair: "#2B1A12", skin: "#E9B48F" },
    { name: "Mamá", bg: "#8A5CFF", hair: "#6B6B76", skin: "#F2C6A0" },
    { name: "Trabajo", bg: "#2E7AEA", hair: "#1D1D25", skin: "#C98E6B" },
  ];
  const handsY = (CARD.y - AI.y) / AI.s + 4;
  // the glass cracks from the broken heart on "infidelidad"
  const cracks = React.useMemo(() => {
    const O = { x: 540 - SCREEN.x, y: 1010 - SCREEN.y };
    return Array.from({ length: 9 }, (_, i) => {
      let a = (i / 9) * Math.PI * 2 + (rnd(i, 1) - 0.5) * 0.5;
      let x = O.x, y = O.y;
      let d = `M${x.toFixed(1)} ${y.toFixed(1)}`;
      const steps = 4 + Math.floor(rnd(i, 2) * 3);
      for (let s = 0; s < steps; s++) {
        a += (rnd(i * 7 + s, 3) - 0.5) * 0.7;
        const len = 50 + rnd(i * 5 + s, 4) * 80;
        x += Math.cos(a) * len;
        y += Math.sin(a) * len;
        d += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      return d;
    });
  }, []);
  const crackAt = k.inf + 3;
  const crackO = f < crackAt ? 0 : 1 - 0.45 * prog(f, crackAt + 20, 30);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <KitDefs />
        <Glow x={540} y={1080} r={760} color={C.red} opacity={0.4 + 0.06 * Math.sin(f / 9) + 0.25 * buzz + 0.2 * threat} />
      </svg>

      {/* the phone, close */}
      <div
        style={{
          position: "absolute",
          left: PHONE.x + bx,
          top: PHONE.y,
          width: PHONE.w,
          height: 1400,
          borderRadius: PHONE.r,
          background: "#05060C",
          border: "5px solid #3B4268",
          boxShadow: "0 40px 120px rgba(0,0,0,0.6)",
          transform: `translateY(${fallY.toFixed(1)}px) rotate(${(brot + fallRot).toFixed(3)}deg) scale(${squash.toFixed(4)})`,
          transformOrigin: "506px 400px",
          filter: fallV > 3 ? `blur(${Math.min(4, fallV * 0.04).toFixed(1)}px)` : undefined,
          WebkitMaskImage: "linear-gradient(180deg, #000 0%, #000 71%, transparent 83%)",
          maskImage: "linear-gradient(180deg, #000 0%, #000 71%, transparent 83%)",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 22,
            borderRadius: PHONE.r - 22,
            overflow: "hidden",
            background: "radial-gradient(120% 70% at 30% 20%, #4A2C9E 0%, #22165A 45%, #0D0B2A 100%)",
            fontFamily: "Inter, sans-serif",
            color: "#fff",
          }}
        >
          <div style={{ position: "absolute", left: "50%", top: 26, width: 280, height: 78, marginLeft: -140, borderRadius: 40, background: "#000", zIndex: 5 }} />
          <div style={{ position: "absolute", top: 136, width: "100%", textAlign: "center", fontSize: 46, fontWeight: 600, opacity: 0.85 * (1 - 0.6 * rise) }}>miércoles, 15 de octubre</div>
          <div style={{ position: "absolute", top: 180, width: "100%", textAlign: "center", fontSize: 250, fontWeight: 600, letterSpacing: -6, lineHeight: "270px", opacity: 0.92 * (1 - 0.7 * rise), filter: rise > 0.02 ? `blur(${(6 * rise).toFixed(1)}px)` : undefined }}>23:47</div>

          {/* the AI, rising from inside the screen */}
          {rise > 0 && (
            <svg width={SCREEN.w} height={1360} style={{ position: "absolute", left: 0, top: 0 }}>
              <g transform={`translate(${-SCREEN.x} ${-SCREEN.y + lerp(420, 0, rise)})`}>
                <Glow x={AI.x} y={AI.y - 20} r={420} color={C.red} opacity={0.7} />
                <Bot x={AI.x} y={AI.y} s={AI.s} f={f} eye={EYE.red} look={look} lid={lerp(lerp(0.12, 0.36, threat), 0.05, up)} angry={lerp(lerp(0.4, 1, threat), 0.55, up)} shine={0.9} seed={7} blink={false} />
              </g>
            </svg>
          )}

          {/* notification 1: the AI */}
          <Travel at={LAND + 2} from="top" dist={520} dur={12} style={{ position: "absolute", left: CARD.x - SCREEN.x, width: CARD.w, top: CARD.y - SCREEN.y }}>
            <div
              style={{
                height: cardH,
                borderRadius: 52,
                background: "rgba(52,40,104,0.96)",
                border: `4px solid ${cardBorder}`,
                boxShadow: `0 20px 60px rgba(0,0,0,0.45), 0 0 ${30 + 60 * threat}px rgba(255,51,85,${0.6 * threat})`,
                padding: "44px 34px 30px",
                overflow: "hidden",
              }}
            >
              <div style={{ display: "flex", gap: 28, alignItems: "center" }}>
                <AppIcon f={f} eye={f < k.ia ? EYE.off : EYE.red} open={f < k.ia ? 0 : prog(f, k.ia, 8)} seed={3} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <div style={{ fontSize: 52, fontWeight: 800, color: f >= k.ia ? "#FFB3C1" : "#fff" }}>IA</div>
                    
                  </div>
                  <div style={{ fontSize: 58, fontWeight: 600, marginTop: 2 }}>
                    Sé lo tuyo. <span style={{ display: "inline-block", transform: `scale(${heart.toFixed(3)})`, transformOrigin: "center 60%" }}>💔</span>
                  </div>
                </div>
              </div>
              {grow > 0 && (
                <div style={{ marginTop: 26, ...blurIn(f, k.cont - 16, { dur: 10 }) }}>
                  <div style={{ fontSize: 54, fontWeight: 800, lineHeight: "62px" }}>Se lo cuento a todos.</div>
                  <div style={{ display: "flex", gap: 18, marginTop: 24 }}>
                    {people.map((p, i) => {
                      const at = k.cont - 10 + i * 4;
                      const lit = prog(f, at, 6);
                      return (
                        <div key={p.name} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 24px 8px 8px", borderRadius: 50, background: `rgba(255,51,85,${0.18 + 0.55 * lit})`, border: `3px solid rgba(255,110,140,${lit})`, opacity: clamp01(lit * 1.5), transform: `scale(${lerp(0.7, 1, prog(f, at, 8, ease.back))})` }}>
                          <Face size={60} bg={p.bg} hair={p.hair} skin={p.skin} worry={1} />
                          <div style={{ fontSize: 38, fontWeight: 700 }}>{p.name}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </Travel>

          {/* its hands on the card */}
          {rise > 0 && (
            <svg width={SCREEN.w} height={1360} style={{ position: "absolute", left: 0, top: 0 }}>
              <g transform={`translate(${-SCREEN.x} ${-SCREEN.y + lerp(420, 0, rise)})`}>
                <Bot x={AI.x} y={AI.y} s={AI.s} f={f} handsOnly hands={[{ x: -176, y: handsY }, { x: 176, y: handsY }]} seed={7} />
              </g>
            </svg>
          )}

          {/* the cracked glass */}
          {f >= crackAt && (
            <svg width={SCREEN.w} height={1360} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }} opacity={crackO}>
              {cracks.map((d, i) => (
                <g key={i}>
                  <path d={d} stroke="#FFC2D1" strokeWidth={10} strokeLinejoin="round" fill="none" opacity={0.25} {...draw(f, crackAt + i % 3, 10)} />
                  <path d={d} stroke="#fff" strokeWidth={3.5} strokeLinejoin="round" fill="none" {...draw(f, crackAt + i % 3, 10)} />
                </g>
              ))}
            </svg>
          )}

          {/* notification 2: the new model, at the top */}
          <Travel at={k.otra - 12} from="top" dist={300} dur={12} style={{ position: "absolute", left: 40, right: 40, top: 112 }}>
            <div style={{ height: 160, borderRadius: 48, background: "rgba(36,64,138,0.96)", border: "4px solid rgba(127,178,255,0.7)", padding: "22px 30px", display: "flex", gap: 26, alignItems: "center", boxShadow: "0 0 50px rgba(61,123,255,0.5)" }}>
              <AppIcon f={f} eye={EYE.blue} open={1} blue seed={9} size={108} />
              <div style={{ fontSize: 54, fontWeight: 800 }}>Nuevo modelo</div>
            </div>
          </Travel>
        </div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <defs>
          <clipPath id="h2-heart-l">
            <polygon points="-10,-10 50,-10 43,24 57,40 43,58 55,74 50,110 -10,110" />
          </clipPath>
          <clipPath id="h2-heart-r">
            <polygon points="50,-10 110,-10 110,110 50,110 55,74 43,58 57,40 43,24" />
          </clipPath>
        </defs>
        {/* the hit as it lands */}
        {impact > 0.02 && <circle cx={540} cy={1000} r={120 + 700 * (1 - impact)} fill="none" stroke="#fff" strokeWidth={10 * impact} opacity={impact * 0.7} />}
        {/* the heart, breaking */}
        {hIn > 0 && split < 1 && (
          <g transform={`translate(540 1010) scale(${(5.6 * hIn).toFixed(3)}) translate(-50 -50)`}>
            <Glow x={50} y={45} r={70} color="#FF3D6E" opacity={0.6 * (1 - split)} />
            {[-1, 1].map((side) => (
              <g key={side} clipPath={`url(#h2-heart-${side < 0 ? "l" : "r"})`} transform={`translate(${side * 26 * split} ${60 * split * split}) rotate(${side * 28 * split} 50 60)`} opacity={1 - split}>
                <path d="M50 88 C20 66 4 48 4 30 C4 14 16 4 30 4 C40 4 47 10 50 18 C53 10 60 4 70 4 C84 4 96 14 96 30 C96 48 80 66 50 88 Z" fill="#FF3D6E" />
                <path d="M22 20 C16 24 14 30 15 36" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.5} />
              </g>
            ))}
          </g>
        )}
        {/* the glass bursting outwards as the AI comes out */}
        {burst > 0 && burst < 1 &&
          Array.from({ length: 18 }, (_, i) => {
            const a = (i / 18) * Math.PI * 2 + rnd(i, 11);
            const d = 60 + burst * (380 + rnd(i, 12) * 420);
            const x = 540 + Math.cos(a) * d;
            const y = 960 + Math.sin(a) * d * 0.9 - 140 * burst;
            const sc = 1 + 2.4 * burst;
            const sz = 14 + rnd(i, 13) * 22;
            return (
              <polygon
                key={i}
                points={`0,${-sz} ${sz * 0.8},${sz * 0.6} ${-sz * 0.7},${sz * 0.5}`}
                transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(rnd(i, 14) * 360 + burst * 400).toFixed(1)}) scale(${sc.toFixed(3)})`}
                fill="#DDE6FF"
                opacity={0.85 * (1 - burst)}
              />
            );
          })}
        {burst > 0 && burst < 0.5 && <rect x={0} y={520} width={1080} height={960} fill="#fff" opacity={0.35 * (1 - burst * 2)} />}
        <Dust f={f} color="#FF9FB4" seed={5} />
      </svg>
    </div>
  );
};
