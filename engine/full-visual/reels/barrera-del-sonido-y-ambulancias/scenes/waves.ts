// The physics of the whole reel, as pure functions of the frame. A source moves to the right at a speed given in
// multiples of the speed of sound (Mach); every `period` frames it emits a circle that grows at `c` px a frame, from the
// spot the source was at when it emitted it. Nothing else is animated: the bunching, the straight front at Mach 1 and
// the cone above it come out of these few lines, so the picture cannot say anything the physics does not.

export type Key = { f: number; m: number };

const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/** Mach at frame f: held between keys, eased from one key to the next */
export function machAt(keys: Key[], f: number): number {
  if (!keys.length) return 0;
  if (f <= keys[0].f) return keys[0].m;
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1], b = keys[i];
    if (f <= b.f) return a.m + (b.m - a.m) * smooth((f - a.f) / Math.max(1, b.f - a.f));
  }
  return keys[keys.length - 1].m;
}

export type World = {
  from: number; // first simulated frame
  to: number;
  c: number;
  x: (f: number) => number; // world x of the source at frame f
  m: (f: number) => number;
  emissions: number[]; // frames at which a circle was emitted
  firstAt: (m: number) => number; // first frame the source reaches this Mach (Infinity if never)
};

/** integrate the source's position once, for every frame of the scene (plus a pre-roll so frame 0 is already full) */
export function makeWorld(o: { keys: Key[]; from: number; to: number; c: number; period: number; startX: number }): World {
  const n = Math.max(1, Math.ceil(o.to - o.from) + 2);
  const xs = new Float64Array(n);
  const ms = new Float64Array(n);
  let x = o.startX;
  for (let i = 0; i < n; i++) {
    const f = o.from + i;
    const m = machAt(o.keys, f);
    ms[i] = m;
    xs[i] = x;
    x += m * o.c;
  }
  const at = (arr: Float64Array, f: number) => {
    const i = Math.max(0, Math.min(n - 1, f - o.from));
    const a = Math.floor(i), k = i - a;
    return a + 1 < n ? arr[a] * (1 - k) + arr[a + 1] * k : arr[a];
  };
  const emissions: number[] = [];
  for (let f = o.from; f <= o.to; f += o.period) emissions.push(f);
  return {
    from: o.from, to: o.to, c: o.c,
    x: (f) => at(xs, f),
    m: (f) => at(ms, f),
    emissions,
    firstAt: (m) => { for (let i = 0; i < n; i++) if (ms[i] >= m) return o.from + i; return Infinity; },
  };
}

/** the circles alive at frame f, in world coordinates */
export function circlesAt(w: World, f: number, rMax: number) {
  const out: { x: number; r: number; age: number }[] = [];
  for (const te of w.emissions) {
    if (te > f) break;
    const r = w.c * (f - te);
    if (r > 0 && r < rMax) out.push({ x: w.x(te), r, age: f - te });
  }
  return out;
}

/** half-angle of the Mach cone (radians): 90° at Mach 1, narrower above; null below Mach 1 */
export const coneAngle = (m: number) => (m < 1 ? null : Math.asin(Math.min(1, 1 / m)));

/** how far behind the source the cone's edge reaches a point `d` px to the side of its path */
export const coneLag = (m: number, d: number) => {
  const mu = coneAngle(m);
  return mu === null ? Infinity : d / Math.tan(mu);
};

/** the pitch a still listener hears, as a multiple of the siren's own: c / (c - v cos θ), θ from the source's heading */
export function dopplerFactor(m: number, sx: number, sy: number, lx: number, ly: number) {
  const dx = lx - sx, dy = ly - sy;
  const d = Math.hypot(dx, dy) || 1;
  const cos = dx / d;
  return 1 / Math.max(0.05, 1 - m * cos);
}

/** the frame at which a source following world `w` has moved past world x `px` by `lag` px (search, monotonic) */
export function frameWhenSourceAt(w: World, px: number) {
  let lo = w.from, hi = w.to;
  if (w.x(hi) < px) return hi;
  for (let k = 0; k < 40; k++) {
    const mid = (lo + hi) / 2;
    if (w.x(mid) < px) lo = mid; else hi = mid;
  }
  return hi;
}
