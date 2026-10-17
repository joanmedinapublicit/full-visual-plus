// Plus, Banda sonora: the music bed under the voice, ducked while words are spoken. Only when the reel asks for it
// in reel.json "music" and the switch is on. The voice stays the only clock: the bed never moves a cue.
import React, { useMemo } from "react";
import { Audio, staticFile } from "remotion";
import { useReel } from "../engine/context";
import type { MusicConfig } from "../engine/timeline";
import { duckCurve } from "./duck";

export const Music: React.FC<{ music?: MusicConfig }> = ({ music }) => {
  const { tl, slug, plus } = useReel();
  const curve = useMemo(
    () =>
      music
        ? duckCurve(tl.words, tl.frames, {
            volume: music.volume,
            duck: music.duck,
            fadeIn: Math.round((music.fadeIn ?? 0.2) * tl.fps),
            fadeOut: Math.round((music.fadeOut ?? 0.8) * tl.fps),
          })
        : new Float32Array(0),
    [music, tl],
  );
  if (!music?.file || !slug || plus?.music === false) return null;
  return (
    <Audio
      src={staticFile(`${slug}/${music.file}`)}
      trimBefore={Math.round((music.start ?? 0) * tl.fps)}
      volume={(f) => curve[Math.min(curve.length - 1, Math.max(0, f))] ?? 0}
      loop
    />
  );
};
