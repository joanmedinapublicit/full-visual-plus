#!/usr/bin/env node
// features.mjs: the Plus switches. Every Plus feature reads its switch here before it does anything.
//   node scripts/plus/features.mjs                 the list, on or off, with what each one needs
//   node scripts/plus/features.mjs --json          the same as JSON: { features: [{ id, name, on, saved, blocked, ... }] }
//   node scripts/plus/features.mjs is <id>         exit 0 when on, 1 when off (for scripts and the agent)
//   node scripts/plus/features.mjs on|off <id>     change one switch
// The switches live in workspace/library/plus/features.json, which survives every update of the folder.
// A feature whose requirement is off counts as off, whatever its own switch says.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const FOLDER = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const FILE = ['workspace', 'library', 'plus', 'features.json'];

export const FEATURES = [
  { id: 'templates', group: 'Escenas', name: 'Biblioteca de escenas', on: true,
    what: 'Escenas listas para usar (contador, tarjeta, documento, gráfico, móvil...) que se rellenan con un scenes.json en vez de programarse a mano.' },
  { id: 'aiScenes', group: 'Escenas', name: 'Escenas desde el plan', on: true, needs: ['templates'],
    what: 'El agente convierte el plan visual aprobado en scenes.json usando la biblioteca, y lo valida antes de renderizar.' },
  { id: 'livePreview', group: 'Ver antes', name: 'Vista previa', on: true,
    what: 'Cada reel aparece en Remotion Studio con recarga en vivo, y un borrador rápido a media resolución que se ve en el workspace y en el móvil.' },
  { id: 'languages', group: 'Voz e idioma', name: 'Más idiomas', on: true,
    what: 'Catalán, portugués de Portugal y de Brasil, además de español e inglés: nexos hablados, números en palabras y voz recomendada por idioma.' },
  { id: 'multiVoice', group: 'Voz e idioma', name: 'Voces de varios proveedores', on: true,
    what: 'Audición de la misma frase con ElevenLabs, OpenAI y Fish Audio para elegir de oído.' },
  { id: 'exactTiming', group: 'Voz e idioma', name: 'Sincronía exacta con cualquier voz', on: true,
    what: 'Las voces de OpenAI y Fish se alinean palabra a palabra con la alineación forzada de ElevenLabs, igual de exactas que una voz de ElevenLabs.' },
  { id: 'music', group: 'Sonido y texto', name: 'Banda sonora', on: true,
    what: 'Una música de fondo opcional por reel que baja sola cuando habla la voz. Solo suena si el reel la pide en reel.json.' },
  { id: 'subtitles', group: 'Sonido y texto', name: 'Subtítulos .srt y .vtt', on: true,
    what: 'Cada vídeo entregado lleva sus subtítulos en archivo, para YouTube, LinkedIn o accesibilidad.' },
  { id: 'hookMetrics', group: 'Aprender', name: 'Métricas de ganchos', on: true,
    what: 'Apuntas las cifras de cada gancho publicado y el guion siguiente prioriza los tipos de gancho que mejor te funcionan.' },
  { id: 'ideaBank', group: 'Aprender', name: 'Banco de ideas semanal', on: false,
    what: 'Cada lunes a las 9:00 el agente busca 30 ideas con fuentes y las deja en el workspace. Gasta tokens de Claude cada semana.' },
  { id: 'renderQueue', group: 'Render', name: 'Render en paralelo', on: true,
    what: 'Las 4 aperturas de un reel se renderizan a la vez, con su progreso en el workspace.' },
  { id: 'cloudRender', group: 'Render', name: 'Render en la nube', on: false, needs: ['renderQueue'],
    what: 'Envía los renders a AWS Lambda con Remotion Lambda. Necesita tu cuenta de AWS y cuesta dinero por render.' },
  { id: 'engineTests', group: 'Render', name: 'Tests antes de renderizar', on: true,
    what: 'Antes de cada render se comprueban los tipos y las pruebas del motor; si algo falla, no se renderiza.' },
  { id: 'mobileAccess', group: 'Acceso', name: 'Acceso desde el móvil', on: false,
    what: 'El workspace se abre también desde tu móvil en la misma wifi, con un enlace privado y un código QR.' },
];

const byId = new Map(FEATURES.map((f) => [f.id, f]));
const path = (root) => join(root, ...FILE);

export function readSaved(root = FOLDER) {
  try {
    const value = JSON.parse(readFileSync(path(root), 'utf8'));
    return value && typeof value.features === 'object' && value.features ? value.features : {};
  } catch { return {}; }
}

/** Every feature with its saved switch and whether it is really on (its requirements on too). */
export function readFeatures(root = FOLDER) {
  const saved = readSaved(root);
  const own = (id) => (typeof saved[id] === 'boolean' ? saved[id] : byId.get(id).on);
  const effective = (id, seen = new Set()) => {
    if (seen.has(id)) return false;
    seen.add(id);
    return own(id) && (byId.get(id).needs ?? []).every((n) => effective(n, seen));
  };
  return FEATURES.map((f) => {
    const blocked = (f.needs ?? []).filter((n) => !effective(n));
    return { id: f.id, group: f.group, name: f.name, what: f.what, needs: f.needs ?? [], saved: own(f.id), on: effective(f.id), blocked, default: f.on };
  });
}

export function isOn(id, root = FOLDER) {
  if (!byId.has(id)) throw Error(`Unknown Plus feature "${id}". Known: ${FEATURES.map((f) => f.id).join(', ')}`);
  return readFeatures(root).find((f) => f.id === id).on;
}

export function setFeature(id, on, root = FOLDER) {
  if (!byId.has(id)) throw Error(`Unknown Plus feature "${id}".`);
  if (typeof on !== 'boolean') throw Error('A switch is on or off.');
  const saved = readSaved(root);
  saved[id] = on;
  const file = path(root);
  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify({ version: 1, features: saved, updatedAt: new Date().toISOString() }, null, 2) + '\n');
  renameSync(tmp, file);
  return readFeatures(root);
}

/** Thrown when a switched-off feature is asked for. Scripts print its one plain line; the workspace shows it. */
export class FeatureOff extends Error {
  constructor(feature, message) { super(message); this.feature = feature; this.code = 'FEATURE_OFF'; }
}

/** Every Plus entry point calls this first: it throws FeatureOff when the switch (or what it needs) is off. */
export function requireOn(id, root = FOLDER) {
  const f = readFeatures(root).find((x) => x.id === id);
  if (!f) throw Error(`Unknown Plus feature "${id}".`);
  if (f.on) return;
  const why = f.saved ? `necesita ${f.blocked.map((n) => byId.get(n).name).join(' y ')}` : 'está desactivada en Ajustes';
  throw new FeatureOff(id, `"${f.name}" ${why}. Actívala en el workspace (Plus, Ajustes) o con: node scripts/plus/features.mjs on ${id}`);
}

function main() {
  const [cmd, id] = process.argv.slice(2);
  if (cmd === '--json') return console.log(JSON.stringify({ features: readFeatures() }, null, 2));
  if (cmd === 'is') return process.exit(isOn(id) ? 0 : 1);
  if (cmd === 'on' || cmd === 'off') {
    const list = setFeature(id, cmd === 'on');
    const f = list.find((x) => x.id === id);
    return console.log(`${f.name}: ${f.on ? 'activada' : f.saved ? `guardada como activada, pero necesita ${f.blocked.join(', ')}` : 'desactivada'}`);
  }
  if (cmd) { console.error('usage: features.mjs [--json | is <id> | on <id> | off <id>]'); process.exit(2); }
  let group = '';
  for (const f of readFeatures()) {
    if (f.group !== group) { group = f.group; console.log(`\n${group}`); }
    console.log(`  ${f.on ? '[x]' : '[ ]'} ${f.id.padEnd(13)} ${f.name}${f.saved && !f.on ? `  (necesita: ${f.blocked.join(', ')})` : ''}`);
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(); } catch (error) { console.error(error.message); process.exit(2); }
}
// The folder exists check keeps an import from a test folder honest.
export const featuresFile = (root = FOLDER) => (existsSync(path(root)) ? path(root) : null);
