// La gravedad y la edad de un astronauta. Plan: ../plan.md.
import type { SceneMap } from "../../../src/engine/Stage";
import { Cta } from "./Cta";
import { Estudio } from "./Estudio";
import { Final } from "./Final";
import { Gps } from "./Gps";
import { Hook } from "./Hook";
import { Peso } from "./Peso";
import { Velocidad } from "./Velocidad";

export const scenes: SceneMap = { hook: Hook, velocidad: Velocidad, gps: Gps, peso: Peso, estudio: Estudio, final: Final, cta: Cta };
