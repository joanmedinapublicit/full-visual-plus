// La IA y la humanidad, opening 2: the body of opening 1 (reels/ia-humanidad), with this opening's own hook.
import type { SceneMap } from "../../../src/engine/Stage";
import { scenes as base } from "../../ia-humanidad/scenes";
import { HookH2 } from "./Hook";

export const scenes: SceneMap = { ...base, hook: HookH2 };
