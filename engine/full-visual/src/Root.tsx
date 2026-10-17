import React from "react";
import { Composition, Folder } from "remotion";
import { Reel, type ReelProps } from "./Reel";
import { theme, withOverrides, W, H } from "./theme";
import { reelData } from "../reels";

const empty: ReelProps = { slug: "", audio: null, config: {}, data: { duration: 1, silences: [], scenes: [{ id: "none", ground: "dark", firstWord: 0 }], blocks: [], words: [] } };

const metadata = ({ props }: { props: Record<string, unknown> }) => {
  const p = props as unknown as ReelProps;
  const fps = withOverrides(theme, p.config.theme).fps;
  return { fps, durationInFrames: Math.max(1, Math.ceil(p.data.duration * fps)) };
};

export const Root: React.FC = () => (
  <>
    <Composition
      id="FullVisual"
      component={Reel as unknown as React.FC<Record<string, unknown>>}
      width={W}
      height={H}
      fps={theme.fps}
      durationInFrames={60}
      defaultProps={empty as unknown as Record<string, unknown>}
      calculateMetadata={metadata}
    />
    {/* Plus, Vista previa: every aligned reel as its own composition, so Remotion Studio plays it with live reload.
        scripts/plus/preview.mjs copies each reel's voice and assets into public/ before the Studio opens. */}
    <Folder name="reels">
      {Object.entries(reelData)
        .filter(([slug]) => /^[a-zA-Z0-9-]+$/.test(slug))
        .map(([slug, r]) => (
          <Composition
            key={slug}
            id={slug}
            component={Reel as unknown as React.FC<Record<string, unknown>>}
            width={W}
            height={H}
            fps={theme.fps}
            durationInFrames={60}
            defaultProps={{ slug, data: r.data, config: r.config, audio: `${slug}/voice.mp3`, plus: {} } as unknown as Record<string, unknown>}
            calculateMetadata={metadata}
          />
        ))}
    </Folder>
  </>
);
