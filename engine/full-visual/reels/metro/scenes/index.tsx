// Por qué el gancho del metro está suelto: one tape measure in 3D, one continuous shot.
// Every scene draws the same world (world.tsx) from the reel's clock; the handovers are cuts
// that cannot be seen. The last scene pulls back until that world is this reel in Instagram (cta.tsx).
import type { SceneMap } from "../../../src/engine/Stage";
import { MetroWorld } from "./world";
import { Share } from "./cta";

const Hook = () => <MetroWorld />;
const Grosor = () => <MetroWorld />;
const Tabla = () => <MetroWorld />;
const Pared = () => <MetroWorld />;
const Medida = () => <MetroWorld />;
const Aprieta = () => <MetroWorld />;
const Proposito = () => <MetroWorld />;

export const scenes: SceneMap = { hook: Hook, grosor: Grosor, tabla: Tabla, pared: Pared, medida: Medida, aprieta: Aprieta, proposito: Proposito, cta: Share };
