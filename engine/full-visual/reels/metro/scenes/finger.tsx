// A finger, drawn: tip at its origin, pointing along angle (degrees), press 0..1 pushes it into the glass.
import React from "react";

export const Finger: React.FC<{ angle: number; w?: number; length?: number; press?: number }> = ({ angle, w = 136, length = 820, press = 0 }) => {
  const r = w / 2;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, transform: `rotate(${angle}deg) translateY(${(press * 8).toFixed(1)}px)`, transformOrigin: "0 0" }}>
      <svg width={w + 80} height={length + 80} viewBox={`${-r - 40} ${-r * 0.4} ${w + 80} ${length + 80}`} style={{ position: "absolute", left: -r - 40, top: -r * 0.4, overflow: "visible", filter: "drop-shadow(-14px 30px 26px rgba(0,0,0,0.55))" }}>
        <defs>
          <linearGradient id="mt-skin" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#9a6553" />
            <stop offset="0.14" stopColor="#c99582" />
            <stop offset="0.36" stopColor="#ecc6b4" />
            <stop offset="0.5" stopColor="#f2d0bf" />
            <stop offset="0.74" stopColor="#d9a691" />
            <stop offset="0.92" stopColor="#b17866" />
            <stop offset="1" stopColor="#8c5747" />
          </linearGradient>
          <radialGradient id="mt-tip" cx="0.45" cy="0.2" r="0.6">
            <stop offset="0" stopColor="#ffd9c6" stopOpacity="0.5" />
            <stop offset="1" stopColor="#ffd9c6" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="mt-nail" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#d4a394" />
            <stop offset="0.42" stopColor="#f8e6dd" />
            <stop offset="1" stopColor="#c99686" />
          </linearGradient>
          <filter id="mt-crease" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6" /></filter>
        </defs>
        <path d={`M${-r} ${r} C${-r} ${r * 0.1} ${-r * 0.55} ${-r * 0.2} 0 ${-r * 0.2} C${r * 0.55} ${-r * 0.2} ${r} ${r * 0.1} ${r} ${r} L${r * 1.08} ${length} L${-r * 1.08} ${length}Z`} fill="url(#mt-skin)" />
        <ellipse cx={-r * 0.08} cy={r * 0.25} rx={r * 0.8} ry={r * 0.9} fill="url(#mt-tip)" />
        <path d={`M${-r * 0.52} ${r * 0.55} C${-r * 0.52} ${r * 0.15} ${-r * 0.3} ${-r * 0.02} 0 ${-r * 0.02} C${r * 0.3} ${-r * 0.02} ${r * 0.52} ${r * 0.15} ${r * 0.52} ${r * 0.55} L${r * 0.5} ${r * 1.55} C${r * 0.5} ${r * 1.7} ${r * 0.38} ${r * 1.78} 0 ${r * 1.78} C${-r * 0.38} ${r * 1.78} ${-r * 0.5} ${r * 1.7} ${-r * 0.5} ${r * 1.55}Z`} fill="url(#mt-nail)" opacity={0.92} />
        <path d={`M${-r * 0.4} ${r * 0.3} C${-r * 0.2} ${r * 0.12} ${r * 0.2} ${r * 0.12} ${r * 0.4} ${r * 0.3}`} stroke="#fff" strokeOpacity={0.75} strokeWidth={4} fill="none" />
        <path d={`M${-r * 0.42} ${r * 1.5} C${-r * 0.2} ${r * 1.62} ${r * 0.2} ${r * 1.62} ${r * 0.42} ${r * 1.5}`} stroke="#b97d6b" strokeOpacity={0.6} strokeWidth={2.5} fill="none" />
        <g filter="url(#mt-crease)" stroke="#7a4434" strokeOpacity={0.5} strokeWidth={3} fill="none">
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${-r * 0.82} ${r * 3.3 + i * 13} C${-r * 0.3} ${r * 3.18 + i * 13} ${r * 0.3} ${r * 3.18 + i * 13} ${r * 0.82} ${r * 3.3 + i * 13}`} />
          ))}
        </g>
      </svg>
    </div>
  );
};
