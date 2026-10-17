// Opening 1: "Una IA amenazó a un ingeniero con contar su infidelidad si la cambiaban por otra."
// Read without a single sentence on screen (the creator: striking, impossible to skip, understood at once).
// Frame 0: the AI's red eye filling the frame, looking around. "amenazó": it narrows, the frame jolts, a red pulse.
// "ingeniero": the view pulls back: the AI is a giant, and in front of it sits a tiny engineer at his desk, sweating.
// "contar": its hand thrusts a phone at him with a red ENVIAR A TODOS button. "infidelidad": the photo on the phone
// clears: him, kissing someone, a heart. "otra": the new model appears beside him, blue; the eye snaps to it.
import React from "react";
import { ease, prog, useScene } from "../../../src/engine";
import { BLUEBOT, Bot, C, Dust, EYE, Glow, KitDefs, Label, Person, VIOLET, clamp01, lerp } from "./kit";

const AI = { x: 580, y: 880, s: 2.35 };
const EYEP = { x: AI.x, y: AI.y - 10 * AI.s }; // the eye, in page space
const CENTRE = { x: 540, y: 980 }; // where the eye sits in the close view
const Z = 2.35; // the close view's magnification
const WIDE = 1.1; // the wide view's
const ENG = { x: 330, y: 1150 }; // the engineer's head
const PH = { x: 862, y: 1160, w: 252, h: 430, rot: -7 }; // the phone the AI holds out

const HAIR = "#3B2417";

/** the photo on its phone: him (short dark hair) kissing someone (long red hair), a heart above */
const Photo: React.FC<{ w: number; h: number; clear: number; f: number }> = ({ w, h, clear, f }) => (
  <g>
    <rect x={0} y={0} width={w} height={h} rx={16} fill="#3A1D4F" />
    <rect x={0} y={0} width={w} height={h} rx={16} fill="url(#ph-bar)" opacity={0.9} />
    <g filter={clear < 0.98 ? "url(#ph-blur)" : undefined} opacity={0.35 + 0.65 * clear}>
      <Person x={w * 0.36} y={h * 0.6} s={0.62} hair={HAIR} shirt="#2E7AEA" tilt={14} look={[1, 0]} />
      <Person x={w * 0.66} y={h * 0.6} s={0.6} hair="#C9472A" long skin="#F4CFAE" shirt="#E8446A" tilt={-14} look={[-1, 0]} />
      <path
        transform={`translate(${w / 2} ${h * 0.24}) scale(${(1 + 0.08 * Math.sin(f / 7)) * Math.max(0.01, clear)})`}
        d="M0 14 C-22 -6 -34 -18 -20 -30 C-10 -38 0 -30 0 -22 C0 -30 10 -38 20 -30 C34 -18 22 -6 0 14 Z"
        fill="#FF3D6E"
      />
    </g>
  </g>
);

export const Hook: React.FC = () => {
  const { f, cue } = useScene();
  const k = { amen: cue("amenazó"), ing: cue("ingeniero"), contar: cue("contar"), inf: cue("infidelidad"), otra: cue("otra") };

  // the pull-back, landing on "ingeniero": from the eye filling the frame to the whole scene
  const zs = k.ing - 14;
  const zd = 22;
  const zp = prog(f, zs, zd, ease.inOut);
  // in the close view the eye keeps creeping closer, so the first second is never still
  const creep = (fr: number) => Z * (1 + 0.09 * prog(fr, -12, zs + 12, ease.inOut));
  const sc = lerp(creep(f), WIDE, zp);
  const ax = lerp(CENTRE.x, EYEP.x, zp);
  const ay = lerp(CENTRE.y, EYEP.y, zp);
  const sc1 = lerp(creep(f - 1), WIDE, prog(f - 1, zs, zd, ease.inOut));
  const zBlur = Math.min(10, Math.abs(sc - sc1) * 90);
  // the threat: a jolt and a red pulse on "amenazó"
  const hit = f >= k.amen ? Math.exp(-(f - k.amen) / 8) : 0;
  const jolt = f >= k.amen ? 22 * Math.sin((f - k.amen) * 1.3) * Math.exp(-(f - k.amen) / 5) : 0;
  const threat = prog(f, k.amen, 6, ease.outHard);

  // where the eye looks: around (close view), at the engineer (wide), at the new model ("otra")
  const darting: [number, number] = [Math.sin(f / 9) * 0.7, Math.cos(f / 13) * 0.4];
  const atHim: [number, number] = [-0.85, 0.75];
  const atNew: [number, number] = [-1, 0.45];
  const turn1 = prog(f, k.amen, 8, ease.out);
  const turn2 = prog(f, k.otra + 2, 7, ease.out);
  const look: [number, number] = [lerp(lerp(darting[0], atHim[0], turn1), atNew[0], turn2), lerp(lerp(darting[1], atHim[1], turn1), atNew[1], turn2)];

  // the phone: out on "contar", its photo clears on "infidelidad"
  const phIn = prog(f, k.contar - 10, 14, ease.outHard);
  const phX = lerp(PH.x + 260, PH.x, phIn);
  const phY = lerp(PH.y - 160, PH.y, phIn);
  const phRot = lerp(-34, PH.rot, phIn);
  const phBlur = f >= k.contar - 10 && phIn < 0.97 ? (1 - phIn) * 14 : 0;
  const clear = prog(f, k.inf - 10, 12, ease.out);
  const press = prog(f, k.otra + 4, 10, ease.out);
  const btnGlow = 0.45 + 0.25 * Math.sin(f / 5) + 0.5 * press;

  const worry = Math.max(0.2, prog(f, k.ing + 4, 10), prog(f, k.inf, 8));
  const sweat = prog(f, k.inf + 4, 30);
  const engLook: [number, number] = f < k.otra ? [0.9, -0.6] : [-0.9, 0];
  const nw = prog(f, k.otra - 10, 12, ease.outHard);

  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <KitDefs />
      <defs>
        <filter id="hk-zoom" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={zBlur.toFixed(2)} />
        </filter>
        <filter id="ph-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={(14 * (1 - clear)).toFixed(2)} />
        </filter>
        <filter id="ph-move" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={phBlur.toFixed(2)} />
        </filter>
        <linearGradient id="hk-fade" gradientUnits="userSpaceOnUse" x1="0" y1="505" x2="0" y2="1520">
          <stop offset="0" stopColor="#fff" stopOpacity={0} />
          <stop offset="0.06" stopColor="#fff" stopOpacity={1} />
          <stop offset="0.93" stopColor="#fff" stopOpacity={1} />
          <stop offset="1" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
        <mask id="hk-band" maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
          <rect x={0} y={505} width={1080} height={1015} fill="url(#hk-fade)" />
        </mask>
        <linearGradient id="ph-bar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FF9A5A" stopOpacity={0.35} />
          <stop offset="1" stopColor="#2A0F3A" stopOpacity={0.2} />
        </linearGradient>
      </defs>
      <Glow x={540} y={940} r={720} color={C.red} opacity={0.5 + 0.06 * Math.sin(f / 9) + 0.45 * hit} />

      <g mask="url(#hk-band)">
      <g transform={`translate(${(jolt + ax).toFixed(2)} ${ay.toFixed(2)}) scale(${sc.toFixed(4)}) translate(${-EYEP.x} ${-EYEP.y})`} filter={zBlur > 0.3 ? "url(#hk-zoom)" : undefined}>
        {/* the giant */}
        <Bot x={AI.x} y={AI.y} s={AI.s} f={f} blink={false} eye={EYE.red} look={look} lid={lerp(0.14, 0.36, threat)} angry={lerp(0.45, 1, threat)} shine={0.8 + 0.4 * hit} seed={7} />

        {/* the engineer at his desk, small in front of it */}
        <Person x={ENG.x} y={ENG.y} s={0.95} hair={HAIR} worry={worry} sweat={sweat} look={engLook} f={f} />
        <rect x={120} y={1300} width={560} height={30} rx={10} fill="#2C3672" />
        <rect x={120} y={1300} width={560} height={6} rx={3} fill="#4C58A6" />
        <path d="M140 1330 L660 1330 L640 1470 L160 1470 Z" fill="#161C45" />
        <rect x={200} y={1268} width={64} height={34} rx={8} fill="#E9EDF7" />
        <path d="M264 1276 q16 0 16 12 q0 12 -16 12" stroke="#E9EDF7" strokeWidth={6} fill="none" />

        {/* the replacement, floating in beside him */}
        {f >= k.otra - 10 && (
          <g opacity={clamp01(nw * 1.4)} transform={`translate(${lerp(-220, 0, nw)} 0)`}>
            <Glow x={235} y={950} r={190} color={C.blue} opacity={0.9} />
            <Bot x={235} y={950} s={0.78} f={f} eye={EYE.blue} body={BLUEBOT} look={[0.7, 0.5]} seed={21} shine={0.7} blink={false} />
          </g>
        )}
        <Label x={400} y={1405} text="INGENIERO" size={28} o={clamp01(prog(f, k.ing + 2, 8))} />
        {f >= k.otra && <Label x={235} y={815} text="NUEVO MODELO" size={26} o={clamp01(prog(f, k.otra + 2, 8))} />}

        {/* the phone in its hand */}
        {f >= k.contar - 10 && (
          <g transform={`translate(${phX} ${phY}) rotate(${phRot})`} filter={phBlur > 0.3 ? "url(#ph-move)" : undefined}>
            <rect x={-PH.w / 2 - 10} y={-PH.h / 2 - 10} width={PH.w + 20} height={PH.h + 20} rx={44} fill="#0A0B14" stroke="#4A5280" strokeWidth={4} />
            <g transform={`translate(${-PH.w / 2 + 8} ${-PH.h / 2 + 30})`}>
              <Photo w={PH.w - 16} h={300} clear={clear} f={f} />
            </g>
            <g transform={`translate(0 ${PH.h / 2 - 64}) scale(${1 - 0.06 * Math.sin(Math.PI * clamp01((f - k.otra - 4) / 10))})`}>
              <rect x={-PH.w / 2 + 14} y={-38} width={PH.w - 28} height={76} rx={38} fill={C.red} />
              <rect x={-PH.w / 2 + 14} y={-38} width={PH.w - 28} height={76} rx={38} fill="none" stroke="#FF9AAE" strokeWidth={3} opacity={btnGlow} />
              <text x={0} y={11} textAnchor="middle" fill="#fff" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={26} letterSpacing={0.5}>
                ENVIAR A TODOS
              </text>
            </g>
            {/* its hand round the phone */}
            <ellipse cx={-PH.w / 2 - 8} cy={40} rx={30} ry={40} fill={VIOLET[1]} />
            {[0, 1, 2].map((i) => (
              <ellipse key={i} cx={-PH.w / 2 + 10} cy={10 + i * 26} rx={12} ry={11} fill={VIOLET[1]} />
            ))}
          </g>
        )}
      </g>
      </g>
      <Dust f={f} color="#FF8FA6" seed={3} opacity={0.9} />
    </svg>
  );
};
