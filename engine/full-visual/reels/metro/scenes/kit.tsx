// Small pure helpers every part of the metro reel shares: numbers, colours, the 3D camera path and its projection,
// and the dust in the air.
import React from "react";
import * as THREE from "three";

export type V3 = [number, number, number];

export const FONT = "Figtree, sans-serif";
export const UI = "Inter, sans-serif";

export const C = {
  gold: "#E0B25E", // the gold of the reference reels: what we point at
  glass: "#8EF3EA", // zero and the answer, as in the style reel
  glassDeep: "#0B3B38",
  red: "#E5383B",
  white: "#FFFFFF",
};

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const clamp01 = (k: number) => Math.max(0, Math.min(1, k));
/** smootherstep: starts and stops with no jolt */
export const smooth = (k: number) => {
  const x = clamp01(k);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
export const ramp = (f: number, a: number, b: number) => smooth((f - a) / Math.max(1, b - a));
/** fast out of the start, long settle: a thing with weight arriving */
export const settle = (f: number, a: number, dur: number) => {
  const x = clamp01((f - a) / Math.max(1, dur));
  return 1 - Math.pow(1 - x, 3);
};
/** accelerating: a thing falling or being pulled */
export const fall = (f: number, a: number, dur: number) => Math.pow(clamp01((f - a) / Math.max(1, dur)), 2.2);
/** a damped knock after an impact at frame `at` */
export const knock = (f: number, at: number, amp: number, decay = 6, freq = 1.25) =>
  f < at ? 0 : amp * Math.exp(-(f - at) / decay) * Math.sin((f - at) * freq);
export const rnd = (i: number, k = 0) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mixHex = (a: string, b: string, k: number) => {
  const x = hex(a);
  const y = hex(b);
  return "#" + x.map((v, i) => Math.round(lerp(v, y[i], clamp01(k))).toString(16).padStart(2, "0")).join("");
};

export type Cam = { pos: V3; at: V3; fov: number };
/** the camera at frame f between keyed shots: each move eases in and out, and a key holds until the next one starts */
export function camPath(f: number, keys: [number, number, Cam][]): Cam {
  // keys: [start, end, shot]: the move towards `shot` runs from start to end
  let c = keys[0][2];
  for (const [a, b, shot] of keys) {
    if (f <= a) break;
    const k = smooth((f - a) / Math.max(1, b - a));
    c = { pos: lerp3(c.pos, shot.pos, k), at: lerp3(c.at, shot.at, k), fov: lerp(c.fov, shot.fov, k) };
  }
  return c;
}

export const W = 1080;
export const H = 1920;
/** the same camera the 3D canvas uses, so a 2D mark lands exactly on the 3D thing it points at */
export function makeCamera(c: Cam) {
  const cam = new THREE.PerspectiveCamera(c.fov, W / H, 0.1, 400);
  cam.position.set(...c.pos);
  cam.lookAt(...c.at);
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  return cam;
}
export function project(cam: THREE.PerspectiveCamera, p: V3) {
  const v = new THREE.Vector3(...p).project(cam);
  return { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H };
}

/** dust in the warm light: slow, never still */
export const Dust: React.FC<{ f: number; n?: number }> = ({ f, n = 38 }) => (
  <svg style={{ position: "absolute", left: 0, top: 0 }} width={W} height={H}>
    {[...Array(n)].map((_, i) => {
      const x = (rnd(i, 1) * W + f * (0.12 + rnd(i, 2) * 0.25) + Math.sin(f / (40 + rnd(i, 3) * 50) + i) * 18) % W;
      const y = 560 + ((rnd(i, 4) * 980 - f * (0.08 + rnd(i, 5) * 0.18) + 980 * 4) % 980);
      const r = 1.2 + rnd(i, 6) * 2.4;
      const o = 0.15 + 0.35 * rnd(i, 7) * (0.6 + 0.4 * Math.sin(f / 23 + i));
      return <circle key={i} cx={x} cy={y} r={r} fill="#FFE9C7" opacity={o} />;
    })}
  </svg>
);
