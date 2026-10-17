// util.mjs: small helpers the Plus scripts share. Imported only.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync, openSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { parseEnv } from 'node:util';
import { FOLDER } from './features.mjs';

export { FOLDER };
export const ENGINE = join(FOLDER, 'engine', 'full-visual');
export const REELS = join(ENGINE, 'reels');
export const PLUS_LIB = join(FOLDER, 'workspace', 'library', 'plus');
export const LOGS = join(FOLDER, '.keyframes', 'plus-logs');

export const isMain = (url) => Boolean(process.argv[1]) && resolve(process.argv[1]) === fileURLToPath(url);

export function readJson(file, fallback = null) {
  try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return fallback; }
}

export function writeJson(file, value) {
  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmp, JSON.stringify(value, null, 2) + '\n');
  renameSync(tmp, file);
}

/** a key from the environment or the folder's .env.local; never printed, never written */
export function envKey(...names) {
  for (const n of names) if (process.env[n]) return process.env[n];
  const file = join(FOLDER, '.env.local');
  if (!existsSync(file)) return '';
  try {
    const env = parseEnv(readFileSync(file, 'utf8'));
    for (const n of names) if (env[n]) return env[n];
  } catch {}
  return '';
}

/** start a Plus script in the background; its output goes to .keyframes/plus-logs/<name>.log */
export function startDetached(name, script, args = [], { cwd = FOLDER, env = {}, nodeArgs = [] } = {}) {
  mkdirSync(LOGS, { recursive: true });
  const log = join(LOGS, `${name}.log`);
  const fd = openSync(log, 'w');
  const child = spawn(process.execPath, [...nodeArgs, script, ...args], { cwd, detached: true, stdio: ['ignore', fd, fd], env: { ...process.env, ...env }, windowsHide: true });
  child.unref();
  return { pid: child.pid, log };
}

export function alive(pid) {
  if (!Number.isInteger(pid) || pid < 1) return false;
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; }
}

/** every reel folder with a caption, newest first */
export function listReels() {
  if (!existsSync(REELS)) return [];
  return readdirSync(REELS, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(REELS, d.name, 'caption.txt')))
    .map((d) => d.name)
    .sort();
}

export const today = () => new Date().toLocaleDateString('en-CA');
