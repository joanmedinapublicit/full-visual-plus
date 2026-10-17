// Virus contra el cáncer, opening 4: the body of opening 1 (reels/virus-cancer), with this opening's own hook.
import type { SceneMap } from "../../../src/engine/Stage";
import { scenes as base } from "../../virus-cancer/scenes";
import { HookH4 } from "./Hook";

export const scenes: SceneMap = { ...base, hook: HookH4 };
