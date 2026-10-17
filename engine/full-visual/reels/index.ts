// Every reel registers itself: the bundler finds each reels/<slug>/scenes/index.tsx and keys it by the folder name.
// Generated for the Keyframes folder, so a reel is its own folder and an update of the format never touches yours.
// Plus: a reel may also describe its scenes as data in reels/<slug>/scenes.json (the template library), and every reel
// with a words.json is listed for the preview (Remotion Studio shows each one as its own composition).
import type { SceneMap } from "../src/engine/Stage";
import type { ReelConfig, ReelData } from "../src/engine/timeline";
import type { ScenesFile } from "../src/templates";

// @ts-ignore: require.context is the bundler's, not Node's
const found = require.context("./", true, /^\.\/[^/]+\/scenes\/index\.tsx$/);
export const reels: Record<string, SceneMap> = Object.fromEntries(
  (found.keys() as string[]).map((k) => [k.split("/")[1], (found(k) as { scenes: SceneMap }).scenes]),
);

// @ts-ignore: require.context is the bundler's, not Node's
const data = require.context("./", true, /^\.\/[^/]+\/(scenes|words|reel)\.json$/);
const pick = (name: string) =>
  Object.fromEntries(
    (data.keys() as string[]).filter((k) => k.endsWith(`/${name}.json`)).map((k) => [k.split("/")[1], data(k)]),
  );

/** scenes described as data, per reel (Plus: Biblioteca de escenas) */
export const jsonScenes: Record<string, ScenesFile> = pick("scenes");
/** every reel that has been aligned, with its settings: what the preview lists */
export const reelData: Record<string, { data: ReelData; config: ReelConfig }> = (() => {
  const words = pick("words") as Record<string, ReelData>;
  const configs = pick("reel") as Record<string, ReelConfig>;
  return Object.fromEntries(Object.entries(words).map(([slug, d]) => [slug, { data: d, config: configs[slug] ?? {} }]));
})();
