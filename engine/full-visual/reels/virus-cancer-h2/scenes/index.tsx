// Virus contra el cáncer, opening 2: the body of opening 1 (reels/virus-cancer), with this opening's own hook.
import type { SceneMap } from "../../../src/engine/Stage";
import { scenes as base } from "../../virus-cancer/scenes";
import { HookH2 } from "./Hook";

export const scenes: SceneMap = { ...base, hook: HookH2 };
