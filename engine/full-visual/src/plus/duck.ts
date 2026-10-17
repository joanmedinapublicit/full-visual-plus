// Plus, Banda sonora: how loud the music bed is at each frame. Pure, so the tests can read it without a browser.
// The bed sits at `volume` in the silences and ducks to `volume * duck` while a word is spoken, easing down over
// `attack` frames before the word and back up over `release` frames after it, so it breathes with the sentences
// instead of pumping on every word. Short gaps between words stay ducked.

export type DuckWord = { f: number; fe: number };
export type DuckOptions = { volume?: number; duck?: number; attack?: number; release?: number; bridge?: number; fadeIn?: number; fadeOut?: number };

export function duckCurve(words: DuckWord[], frames: number, o: DuckOptions = {}): Float32Array {
  const volume = o.volume ?? 0.22;
  const duck = o.duck ?? 0.35;
  const attack = o.attack ?? 8;
  const release = o.release ?? 18;
  const bridge = o.bridge ?? 24; // a pause shorter than this (frames) keeps the bed down
  const fadeIn = o.fadeIn ?? 12;
  const fadeOut = o.fadeOut ?? 45;
  const speech = new Float32Array(Math.max(0, frames));
  // spans of speech, with the short pauses between them bridged
  const spans: [number, number][] = [];
  for (const w of words) {
    const last = spans[spans.length - 1];
    if (last && w.f - last[1] <= bridge) last[1] = Math.max(last[1], w.fe);
    else spans.push([w.f, w.fe]);
  }
  for (const [a, b] of spans) {
    for (let i = Math.max(0, a - attack); i < Math.min(frames, b + release); i++) {
      const k = i < a ? (i - (a - attack)) / attack : i > b ? 1 - (i - b) / release : 1;
      speech[i] = Math.max(speech[i], smooth(k));
    }
  }
  const out = new Float32Array(Math.max(0, frames));
  for (let i = 0; i < frames; i++) {
    const level = volume * (1 - (1 - duck) * speech[i]);
    const fin = fadeIn > 0 ? Math.min(1, i / fadeIn) : 1;
    const fout = fadeOut > 0 ? Math.min(1, (frames - 1 - i) / fadeOut) : 1;
    out[i] = Math.max(0, level * fin * fout);
  }
  return out;
}

const smooth = (k: number) => {
  const t = Math.min(1, Math.max(0, k));
  return t * t * (3 - 2 * t);
};
