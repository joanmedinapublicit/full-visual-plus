// The wave field: one source on a straight path, every circle it has emitted, and (from Mach 1) the straight front
// and the cone drawn in amber over the circles that make them. The camera follows the source once it reaches `lockX`,
// so a fast source stays on screen and the world (road dashes, people, ground dots) streams past it.
import React from "react";
import { PAL, Ambulance, Jet } from "./cast";
import { circlesAt, coneAngle, type World } from "./waves";

export type FieldProps = {
  f: number;
  world: World;
  y: number; // the source's path, screen y
  lockX: number; // screen x the camera keeps the source at, once it gets there
  jet: number; // 0 ambulance, 1 jet (cross-fade)
  road: number; // opacity of the street
  sourceScale?: number;
  hits?: number[]; // frames something lands hard: the field shakes
  under?: (camX: number) => React.ReactNode; // drawn under the circles (svg)
  over?: (camX: number, sx: number) => React.ReactNode; // drawn over the source (svg)
  rMax?: number;
  roadHalf?: number; // half the street's width
  ink?: number; // how bright the circles are (1 = the body's)
};

const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

export function camAt(world: World, f: number, lockX: number) {
  return Math.max(0, world.x(f) - lockX);
}

export function shakeAt(f: number, hits: number[] = []) {
  let x = 0, y = 0;
  for (const h of hits) {
    if (f < h || f > h + 30) continue;
    const k = Math.exp(-(f - h) / 6);
    x += Math.sin((f - h) * 2.3) * 10 * k;
    y += Math.cos((f - h) * 1.9) * 7 * k;
  }
  return { x, y };
}

export const Field: React.FC<FieldProps> = ({ f, world, y, lockX, jet, road, sourceScale = 1, hits, under, over, rMax = 1700, roadHalf = 92, ink = 1 }) => {
  const camX = camAt(world, f, lockX);
  const sx = world.x(f) - camX;
  const m = world.m(f);
  const circles = circlesAt(world, f, rMax);
  const s = shakeAt(f, hits);
  // the front: from the first frame at (almost) Mach 1, growing with the circles that build it
  const f1 = world.firstAt(0.985);
  const front = f >= f1 ? smooth((m - 0.985) / 0.03) * smooth((f - f1) / 10) : 0;
  const mu = coneAngle(Math.max(1, m)) ?? Math.PI / 2;
  const reach = Math.min(2600, world.c * Math.max(0, f - f1) * (1 + Math.cos(mu) / Math.max(0.2, Math.sin(mu))));
  const ax = -Math.cos(mu) * reach, ay = Math.sin(mu) * reach;
  const dash = 140, dashOff = -(camX % dash);
  const dots = 90, dotOff = -(camX % dots);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <defs>
        <linearGradient id="fadeTop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={0} />
          <stop offset={420 / 1920} stopColor="#fff" stopOpacity={0} />
          <stop offset={640 / 1920} stopColor="#fff" stopOpacity={1} />
          <stop offset={1} stopColor="#fff" stopOpacity={1} />
        </linearGradient>
        <mask id="belowCaption">
          <rect width={1080} height={1920} fill="url(#fadeTop)" />
        </mask>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={10} />
        </filter>
      </defs>
      <g transform={`translate(${s.x.toFixed(2)} ${s.y.toFixed(2)})`} mask="url(#belowCaption)">
        {/* ground: dots that stream past (always), the street (while it is an ambulance) */}
        <g opacity={0.5}>
          {Array.from({ length: 14 }, (_, i) => Array.from({ length: 16 }, (_, j) => (
            <circle key={`${i}-${j}`} cx={dotOff + i * dots} cy={560 + j * dots} r={2} fill="#2A2160" />
          )))}
        </g>
        {road > 0 && (
          <g opacity={road}>
            <rect x={-20} y={y - roadHalf} width={1120} height={roadHalf * 2} fill={PAL.asphalt} />
            <rect x={-20} y={y - roadHalf - 4} width={1120} height={4} fill={PAL.line} />
            <rect x={-20} y={y + roadHalf} width={1120} height={4} fill={PAL.line} />
            {Array.from({ length: 10 }, (_, i) => (
              <rect key={i} x={dashOff + i * dash} y={y - 3} width={70} height={6} rx={3} fill="#4A3F86" />
            ))}
          </g>
        )}
        {under?.(camX)}
        {/* every circle the source has emitted, fainter as it grows */}
        {circles.map((c, i) => {
          const fade = 1 - Math.pow(c.r / rMax, 1.3);
          return <circle key={i} cx={c.x - camX} cy={y} r={c.r} fill="none" stroke="#FFFFFF" strokeOpacity={Math.min(1, 0.5 * ink) * fade} strokeWidth={3.2 * Math.sqrt(ink)} />;
        })}
        {/* Mach 1 and above: the straight front, then the cone */}
        {front > 0 && (
          <g opacity={front}>
            <path d={`M${sx + ax} ${y - ay} L${sx} ${y} L${sx + ax} ${y + ay}`} fill="none" stroke={PAL.amber} strokeWidth={16} opacity={0.45} filter="url(#glow)" />
            <path d={`M${sx + ax} ${y - ay} L${sx} ${y} L${sx + ax} ${y + ay}`} fill="none" stroke={PAL.amber} strokeWidth={7} strokeLinejoin="round" />
          </g>
        )}
        {/* the source */}
        <g transform={`translate(${sx} ${y}) scale(${sourceScale})`}>
          {jet < 1 && (
            <g opacity={1 - jet} transform={`scale(${1 - 0.25 * jet})`} style={{ filter: jet > 0.02 ? `blur(${(jet * 10).toFixed(1)}px)` : undefined }}>
              <Ambulance f={f} />
            </g>
          )}
          {jet > 0 && (
            <g opacity={jet} transform={`scale(${(0.75 + 0.25 * jet) * 0.82})`} style={{ filter: jet < 0.98 ? `blur(${((1 - jet) * 10).toFixed(1)}px)` : undefined }}>
              <Jet f={f} />
            </g>
          )}
        </g>
        {over?.(camX, sx)}
      </g>
    </svg>
  );
};
