// fal-voice.mjs: Plus, ElevenLabs voices through fal.ai, paid per use with no subscription. A free ElevenLabs plan
// cannot use library voices (Tony, Snap) through ElevenLabs' own API; fal.ai can, at its price per 1,000 characters.
// Every call goes through Joan's own fal script (~/.claude/skills/fal/gen.py, the "fal" skill), so its caps per batch
// and per month hold and every spend is written in its ledger (~/fal/gastos.csv). This file never reads the fal key.
// Nothing is spent without approval: a call without `spend` only asks gen.py for the cost (--dry).
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { FOLDER, readJson } from './util.mjs';

// Joan's own fal skill on his Mac; a copy of it ships in scripts/plus/fal/ so the same calls work in a cloud session.
const SKILL_SCRIPT = join(homedir(), '.claude', 'skills', 'fal', 'gen.py');
const REPO_SCRIPT = join(FOLDER, 'scripts', 'plus', 'fal', 'gen.py');
export const FAL_SCRIPT = existsSync(SKILL_SCRIPT) ? SKILL_SCRIPT : REPO_SCRIPT;
// The ledger: ~/fal/gastos.csv on the Mac; in a cloud session (no ~/fal) it is kept in the folder, so it is committed.
const falEnv = () => (process.env.FAL_HOME || existsSync(join(homedir(), 'fal')) ? {} : { FAL_HOME: join(FOLDER, 'workspace', 'library', 'plus', 'fal') });
const MODEL = 'elevenlabs-v3';

export const falAvailable = () => existsSync(FAL_SCRIPT);

/** dollars per 1,000 characters, from the fal skill's own price list */
export function falPrice() {
  return readJson(join(dirname(FAL_SCRIPT), 'precios.json'), {})?.voz?.[MODEL]?.usd_1k ?? 0.1;
}

/** what a set of texts would cost, in dollars, as gen.py counts it (characters of each text) */
export const falCost = (texts) => texts.reduce((sum, t) => sum + (falPrice() * [...t].length) / 1000, 0);

/** Thrown when a spend needs Joan's yes: carries the estimate and the month so far, never spends. */
export class NeedsApproval extends Error {
  constructor(message, estimate) { super(message); this.code = 'NEEDS_APPROVAL'; this.estimate = estimate; }
}

/** the month so far and the caps, as gen.py reports them on a dry run */
export function falBudget(sampleText = 'x') {
  const r = run(sampleText, 'Brian', { dry: true });
  const m = r.out.match(/gastado este mes: \$([\d.]+) de \$([\d.]+)/);
  return m ? { month: Number(m[1]), monthlyCap: Number(m[2]) } : { month: null, monthlyCap: null };
}

function run(text, voice, { lang, stability, name, dry }) {
  if (!falAvailable()) throw Error('The fal skill is not on this Mac (~/.claude/skills/fal/gen.py).');
  const dir = mkdtempSync(join(tmpdir(), 'plus-fal-'));
  try {
    writeFileSync(join(dir, 'text.txt'), text);
    const args = [FAL_SCRIPT, 'voz', '-m', MODEL, '-t', `@${join(dir, 'text.txt')}`, '--voice', voice, ...(lang ? ['--lang', lang] : []), ...(stability !== undefined && stability !== null ? ['--stability', String(stability)] : []), ...(name ? ['--name', name] : []), dry ? '--dry' : '--yes'];
    const r = spawnSync('python3', args, { cwd: FOLDER, encoding: 'utf8', timeout: 10 * 60 * 1000, env: { ...process.env, ...falEnv() } });
    const out = `${r.stdout ?? ''}\n${r.stderr ?? ''}`;
    const cap = out.match(/(Supera el tope[^\n]*|Superaria el tope[^\n]*)/);
    if (cap) throw Error(`fal.ai: ${cap[1]}`);
    return { status: r.status, out };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

/**
 * One voice line through fal.ai. Without `spend` it only reports the cost; with it, it spends (gen.py writes the
 * ledger line) and returns the mp3 gen.py made, under ~/fal/out/<batch>/voz.mp3.
 */
export function falSpeak(text, voice, { lang, stability, name, spend = false } = {}) {
  const usd = falCost([text]);
  if (!spend) return { usd, spent: false };
  const r = run(text, voice, { lang, stability, name, dry: false });
  const mp3 = r.out.match(/voz en (\S+voz\.mp3)/)?.[1];
  if (/Exhausted balance|User is locked/i.test(r.out)) throw Error('fal.ai: tu saldo de fal está agotado y no se ha cobrado nada. Recárgalo en fal.ai/dashboard/billing y vuelve a lanzar el mismo comando.');
  if (r.status !== 0 || !mp3 || !existsSync(mp3)) throw Error(`fal.ai: ${r.out.trim().split('\n').filter(Boolean).slice(-2).join(' ').slice(0, 300) || `exit ${r.status}`}`);
  return { usd, spent: true, mp3, batch: dirname(mp3).split('/').pop() };
}

/** the line the agent says before a spend: what, how much, and the month so far */
export function approvalLine(what, usd) {
  const b = falBudget();
  const month = b.month === null ? '' : ` Este mes llevas ${b.month.toFixed(2)} $ de ${b.monthlyCap.toFixed(2)} $ en fal.`;
  return `fal.ai: ${what}, unos ${usd.toFixed(3)} $.${month} Nada gastado: repite el mismo comando con --yes cuando Joan diga que sí.`;
}

