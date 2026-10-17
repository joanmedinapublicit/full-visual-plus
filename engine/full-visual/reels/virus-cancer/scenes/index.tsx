// Virus contra el cáncer: the reel the creator kept (opening 1, hook v2). Plan: ../plan.md.
// reels/virus-cancer-h2..h4 reuse these scenes with their own hooks; the creator chose this opening.
import type { SceneMap } from "../../../src/engine/Stage";
import { Alarma } from "./Alarma";
import { Anos } from "./Anos";
import { Aviso } from "./Aviso";
import { Calendario } from "./Calendario";
import { Celula } from "./Celula";
import { Cta } from "./Cta";
import { Encoge } from "./Encoge";
import { Hook } from "./Hook";
import { Presenta } from "./Presenta";

export const scenes: SceneMap = { hook: Hook, beata: Presenta, celula: Celula, alarma: Alarma, calendario: Calendario, encoge: Encoge, anos: Anos, aviso: Aviso, cta: Cta };
