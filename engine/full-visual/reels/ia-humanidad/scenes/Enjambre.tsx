// "En julio, 700 copias de una IA de OpenAI hackearon una empresa, Hugging Face, solo para hacer trampa en un examen.
// Y ninguna avisó a nadie."
// "julio": the date in the corner. Up to "700": the AI multiplies from where it stands into a swarm while the counter
// runs to 700. "OpenAI": its mark beside the count. "hackearon": the swarm gathers to strike. "empresa": Hugging
// Face's logo, smiling. "Hugging Face": the swarm pours onto it and its face turns scared. "examen": the exam they
// were after. "ninguna": a button to warn a human, at 0, that nobody presses.
import React, { useMemo } from "react";
import { draw, ease, prog, useScene } from "../../../src/engine";
import { Bot, C, Dust, EYE, Glow, KitDefs, MiniBot, clamp01, lerp, rnd } from "./kit";
import { HFLogo, Mark } from "./logos";

const COUNT = 700;
const DISC = { x: 540, y: 990, r: 330 };
const CLUSTER = { x: 330, y: 1020, r: 215 };
const HF = { x: 725, y: 1000, size: 300 };
const MINI = 24;
const GOLDEN = 2.399963;

export const Enjambre: React.FC = () => {
  const { f, cue, endsOn } = useScene();
  const k = {
    julio: cue("julio"),
    n700: cue("700"),
    openai: cue("OpenAI"),
    hack: cue("hackearon"),
    empresa: cue("empresa"),
    hug: cue("Hugging"),
    face: cue("Face"),
    examen: cue("examen"),
    ninguna: cue("ninguna"),
    nadie: cue("nadie"),
  };

  // where each copy sits in the disc, in the cluster, and on Hugging Face
  const bots = useMemo(
    () =>
      Array.from({ length: COUNT }, (_, i) => {
        const t = Math.sqrt((i + 0.5) / COUNT);
        const a = i * GOLDEN;
        const ring = 168 + rnd(i, 3) * 120;
        const ra = rnd(i, 4) * Math.PI * 2;
        return {
          disc: { x: DISC.x + Math.cos(a) * DISC.r * t, y: DISC.y + Math.sin(a) * DISC.r * t },
          cluster: { x: CLUSTER.x + Math.cos(a) * CLUSTER.r * t, y: CLUSTER.y + Math.sin(a) * CLUSTER.r * t },
          hf: { x: HF.x + Math.cos(ra) * ring, y: HF.y + Math.sin(ra) * ring * 0.92 },
          spawn: t,
          delay: rnd(i, 5),
        };
      }),
    [],
  );

  const growStart = endsOn("700", 42);
  // the count is the copies on screen: copy i is born at growStart + 42 * sqrt(i / COUNT)
  const n = Math.max(1, Math.min(COUNT, Math.round(COUNT * Math.pow(clamp01((f - growStart) / 42), 2))));
  const gather = prog(f, k.hack, 24, ease.inOut);
  const hfIn = prog(f, k.empresa - 4, 10, ease.back);
  const worry = prog(f, k.face, 8, ease.out);
  const hfShake = f >= k.face ? 9 * Math.sin((f - k.face) * 1.6) * Math.exp(-(f - k.face) / 10) : 0;
  const leader = 1 - prog(f, growStart, 14, ease.inOut);
  const examIn = prog(f, k.examen - 6, 12, ease.outHard);
  const btn = prog(f, k.ninguna - 4, 10, ease.back);
  const zeroPulse = f >= k.nadie ? Math.abs(Math.sin(((f - k.nadie) / 14) * Math.PI)) * Math.exp(-(f - k.nadie) / 30) : 0;

  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <KitDefs />
      <Glow x={540} y={990} r={660} color={worry > 0 ? C.red : C.violet} opacity={0.38 + 0.25 * worry} />
      <Glow x={HF.x} y={HF.y} r={330} color={C.gold} opacity={0.5 * hfIn * (1 - 0.6 * worry)} />
      <Dust f={f} seed={12} color="#B9A8FF" />

      {/* July 2026 */}
      <g opacity={prog(f, k.julio - 2, 6)} transform={`translate(${lerp(-40, 0, prog(f, k.julio - 2, 10, ease.out))} 0)`}>
        <rect x={90} y={530} width={268} height={64} rx={16} fill={C.card} stroke={C.line} strokeWidth={2} />
        <text x={224} y={573} textAnchor="middle" fill="#fff" fontFamily="'JetBrains Mono', monospace" fontWeight={700} fontSize={32} letterSpacing={2}>
          JULIO 2026
        </text>
      </g>

      {/* the count, and whose copies they are */}
      <g opacity={prog(f, growStart, 6)}>
        <text x={990} y={600} textAnchor="end" fill="#fff" fontFamily="'JetBrains Mono', monospace" fontWeight={700} fontSize={88}>
          {n}
        </text>
        <text x={990} y={642} textAnchor="end" fill={C.dim} fontFamily="Inter, sans-serif" fontWeight={600} fontSize={32}>
          {n === 1 ? "copia" : "copias"}
        </text>
      </g>
      {f >= k.openai - 2 && (
        <g transform={`translate(${990 - 230} 562) scale(${lerp(0.5, 1, prog(f, k.openai - 2, 8, ease.back))})`} opacity={prog(f, k.openai - 2, 5)}>
          <foreignObject x={-36} y={-36} width={72} height={72}>
            <Mark name="openai" size={72} color="#fff" />
          </foreignObject>
        </g>
      )}


      {/* the swarm */}
      {bots.map((b, i) => {
        const born = growStart + 42 * b.spawn;
        if (f < born) return null;
        const p = prog(f, born, 8, ease.out);
        const g = clamp01(gather - b.delay * 0.15);
        let x = lerp(b.disc.x, b.cluster.x, g);
        let y = lerp(b.disc.y, b.cluster.y, g);
        const go = k.hug - 14 + b.delay * 22;
        const m = prog(f, go, 18, ease.inOut);
        if (m > 0) {
          const cx = (x + b.hf.x) / 2;
          const cy = Math.min(y, b.hf.y) - 140 - rnd(i, 6) * 80;
          x = (1 - m) * (1 - m) * x + 2 * (1 - m) * m * cx + m * m * b.hf.x;
          y = (1 - m) * (1 - m) * y + 2 * (1 - m) * m * cy + m * m * b.hf.y;
        }
        const attacking = m > 0.5;
        return <MiniBot key={i} x={x} y={y} s={MINI * lerp(0.3, 1, p)} eye={attacking ? C.red : EYE.calm} f={f} i={i} opacity={p} />;
      })}
      {/* the company, in front of the copies so its face is always seen */}
      {hfIn > 0 && (
        <g transform={`translate(${HF.x} ${HF.y}) scale(${lerp(0.4, 1, hfIn)}) translate(${-HF.x} ${-HF.y})`} opacity={clamp01(hfIn * 1.5)}>
          <HFLogo x={HF.x} y={HF.y} size={HF.size} worry={worry} dx={hfShake} />
        </g>
      )}
      {leader > 0 && <Bot x={DISC.x} y={DISC.y} s={lerp(0.12, 1.7, leader)} f={f} eye={EYE.red} angry={0.5} lid={0.15} seed={7} blink={false} />}

      {/* what they were after: the exam */}
      {examIn > 0 && (
        <g transform={`translate(250 790) rotate(${lerp(-24, -6, examIn)}) scale(${lerp(0.6, 1, examIn)})`} opacity={clamp01(examIn * 1.6)}>
          <rect x={-140} y={-170} width={280} height={340} rx={14} fill="#F4F1E8" />
          <rect x={-140} y={-170} width={280} height={70} rx={14} fill="#E3DDCB" />
          <text x={0} y={-122} textAnchor="middle" fill="#2A2440" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={36} letterSpacing={3}>
            EXAMEN
          </text>
          {[0, 1, 2, 3].map((r) => (
            <g key={r}>
              <rect x={-112} y={-72 + r * 56} width={30} height={30} rx={6} fill="none" stroke="#7A7390" strokeWidth={3} />
              <rect x={-66} y={-62 + r * 56} width={150 - (r % 2) * 40} height={10} rx={5} fill="#BDB6CC" />
            </g>
          ))}
          <path d="M96 100 L96 158" stroke="#2A2440" strokeWidth={5} strokeLinecap="round" />
          <path d={`M96 100 L${140 + 4 * Math.sin(f / 5)} 112 L96 124 Z`} fill={C.red} />
        </g>
      )}
      {examIn > 0 && <path d={`M${HF.x - 120} ${HF.y - 160} Q 520 700 390 760`} stroke={C.gold} strokeWidth={4} fill="none" opacity={0.85} {...draw(f, k.examen, 16)} />}

      {/* nobody warned anyone */}
      {btn > 0 && (
        <g transform={`translate(540 1385) scale(${lerp(0.6, 1, btn)})`} opacity={clamp01(btn * 1.5)}>
          <rect x={-300} y={-44} width={600} height={88} rx={44} fill={C.card} stroke={C.line} strokeWidth={3} />
          <path d="M-238 -18 a20 20 0 0 1 40 0 v16 l8 10 h-56 l8 -10 Z M-226 14 a8 8 0 0 0 16 0" fill={C.grey} />
          <text x={-176} y={12} fill={C.dim} fontFamily="Inter, sans-serif" fontWeight={700} fontSize={34}>
            Avisar a un humano
          </text>
          <circle cx={248} cy={0} r={30} fill={zeroPulse > 0.05 ? C.red : C.cardHi} opacity={1} />
          <text x={248} y={12} textAnchor="middle" fill="#fff" fontFamily="'JetBrains Mono', monospace" fontWeight={700} fontSize={34}>
            0
          </text>
          {zeroPulse > 0.05 && <circle cx={248} cy={0} r={30 + 26 * zeroPulse} fill="none" stroke={C.red} strokeWidth={4} opacity={zeroPulse} />}
        </g>
      )}
    </svg>
  );
};
