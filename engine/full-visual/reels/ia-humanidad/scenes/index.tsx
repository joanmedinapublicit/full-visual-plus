// La IA y la humanidad: the reel (opening 1, the creator's pick). Plan: ../plan.md.
// reels/ia-humanidad-h2 (opening 2, not chosen) reuses these scenes with its own hook.
import type { SceneMap } from "../../../src/engine/Stage";
import { Avion } from "./Avion";
import { Barcos } from "./Barcos";
import { Cta } from "./Cta";
import { Encuesta } from "./Encuesta";
import { Enjambre } from "./Enjambre";
import { Hook } from "./Hook";
import { Llaves } from "./Llaves";
import { Malvada } from "./Malvada";
import { Otras } from "./Otras";
import { Premios } from "./Premios";
import { Prueba } from "./Prueba";
import { Trampa } from "./Trampa";

export const scenes: SceneMap = {
  hook: Hook,
  prueba: Prueba,
  premios: Premios,
  barcos: Barcos,
  trampa: Trampa,
  enjambre: Enjambre,
  otras: Otras,
  llaves: Llaves,
  encuesta: Encuesta,
  avion: Avion,
  malvada: Malvada,
  cta: Cta,
};
