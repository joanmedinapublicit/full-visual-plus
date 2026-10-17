// Opening 2: the body of reels/barrera-del-sonido-y-ambulancias with its own hook.
import type { SceneMap } from "../../../src/engine/Stage";
import { scenes as base } from "../../barrera-del-sonido-y-ambulancias/scenes";
import { Hook2 } from "../../barrera-del-sonido-y-ambulancias/scenes/Hooks";

export const scenes: SceneMap = { ...base, hook: Hook2 };
