// La barrera del sonido y la ambulancia, opening 1. Plan: ../plan.md. Openings 2-4 (reels/<slug>-h2..h4) reuse every
// scene here and bring their own hook.
import type { SceneMap } from "../../../src/engine/Stage";
import { Hook1 } from "./Hooks";
import { Ondas } from "./Ondas";

export const scenes: SceneMap = { hook: Hook1, ondas: Ondas };
