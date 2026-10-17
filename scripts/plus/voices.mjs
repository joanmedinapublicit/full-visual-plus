#!/usr/bin/env node
// voices.mjs: Plus, voices from several services, and exact word timing for any of them.
//   node scripts/plus/voices.mjs languages                     the languages Plus knows, with their status
//   node scripts/plus/voices.mjs list --language ca [--accent x] ElevenLabs library voices in that language (needs its key)
//   node scripts/plus/voices.mjs audition <slug> [--providers elevenlabs,openai,fish,fal] [--voice openai:marin] [--voice fal:<id>] [--yes]
//        the reel's first two sentences in each service with a key -> reels/<slug>/voices/<service>-<voice>.mp3, to pick by ear
//   node scripts/plus/voices.mjs take <slug> --provider fal|elevenlabs|openai|fish [--voice v] [--model x] [--instructions "..."] [--yes]
//        the whole script (script.v3.txt when there is one) in one take -> reels/<slug>/voice.mp3 (the previous take is
//        kept as voice.prev.mp3), then exact word times when "exactTiming" is on
// fal: ElevenLabs voices (Tony, Snap) through fal.ai, paid per use, no subscription, through Joan's fal skill (its caps
// and its ledger ~/fal/gastos.csv). Without --yes nothing is spent: it prints the cost and the month so far, exit 4.
//   node scripts/plus/voices.mjs align <slug> [--no-pad]
//        exact word times for a take from any service: ElevenLabs forced alignment of script.txt against voice.mp3
//        -> voice.alignment.json, which align.py then reads as exact, like an ElevenLabs take
// Switches: "multiVoice" for audition and take, "exactTiming" for align, "languages" for languages and list.
// Keys come from the environment or .env.local and are never printed.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { isOn, requireOn } from './features.mjs';
import { NeedsApproval, approvalLine, falAvailable, falCost, falSpeak } from './fal-voice.mjs';
import { ENGINE, FOLDER, REELS, envKey, isMain, readJson } from './util.mjs';

const LANGS = join(ENGINE, 'languages');
const API = 'https://api.elevenlabs.io/v1';
const DEFAULT_VOICE = { openai: 'marin', elevenlabs: null, fish: null };

export function languages() {
  return readdirSync(LANGS).filter((f) => f.endsWith('.json')).map((f) => readJson(join(LANGS, f))).filter(Boolean);
}

const opt = (args, name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const all = (args, name) => args.flatMap((a, i) => (a === name ? [args[i + 1]] : []));
const keyFor = { elevenlabs: () => envKey('ELEVENLABS_API_KEY'), openai: () => envKey('OPENAI_API_KEY'), fish: () => envKey('FISH_API_KEY', 'FISH_AUDIO_API_KEY'), fal: () => falAvailable() };

function reelVoice(slug) {
  const rj = readJson(join(REELS, slug, 'reel.json'), {});
  return rj.voice?.id ?? null;
}

/** the reel's language for a voice service ("es-ES" -> "es"), and its default fal voice (languages/<code>.json) */
function reelLanguage(slug) {
  return readJson(join(REELS, slug, 'reel.json'), {}).language ?? 'en-US';
}
function falDefaults(slug) {
  const rj = readJson(join(REELS, slug, 'reel.json'), {});
  const lang = reelLanguage(slug);
  const def = languages().find((l) => l.code === lang)?.defaultVoice;
  const voice = rj.voice?.id ?? (def?.provider === 'fal' ? def.id : null);
  return { voice, lang: lang.split('-')[0], stability: rj.voice?.stability ?? def?.stability ?? null };
}

/** an ElevenLabs request with the reel's own model and voice settings (reel.json "voice"), as voice.py would send */
function elevenFromReel(slug) {
  const v = readJson(join(REELS, slug, 'reel.json'), {}).voice ?? {};
  const settings = { voice_settings: { ...(v.stability !== undefined ? { stability: v.stability } : {}), ...(v.similarity !== undefined ? { similarity_boost: v.similarity } : {}), ...(v.style !== undefined ? { style: v.style } : {}), ...(v.speed !== undefined ? { speed: v.speed } : {}), use_speaker_boost: true } };
  return { ...(v.model ? { model: v.model } : {}), settings };
}

/** what the voice performs: script.v3.txt (numbers in words, spellings the voice needs) when the reel has one */
function performed(reel) {
  const v3 = join(reel, 'script.v3.txt');
  return readFileSync(existsSync(v3) ? v3 : join(reel, 'script.txt'), 'utf8').trim().replace(/\n{2,}/g, '\n\n');
}

function narrate(provider, voice, text, out, extra = {}) {
  const dir = join(tmpdir(), `plus-voice-${process.pid}-${Date.now()}`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'text.txt'), text);
  const config = { provider, ...(voice ? { voice } : {}), ...(extra.model ? { model: extra.model } : {}), ...(extra.settings ? { settings: extra.settings } : {}) };
  writeFileSync(join(dir, 'voice.json'), JSON.stringify(config));
  rmSync(out, { force: true });
  rmSync(`${out}.narration.json`, { force: true });
  try {
    execFileSync(process.execPath, [join(ENGINE, 'scripts', 'narrate.mjs'), '--root', FOLDER, '--config', join(dir, 'voice.json'), '--text-file', join(dir, 'text.txt'), '--out', out], { cwd: ENGINE, stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (e) {
    const msg = String(e.stderr || e.stdout || e.message);
    const said = (msg.match(/"error":"([^"]+)"/) || [, msg.slice(0, 300)])[1];
    // ElevenLabs answers a free plan asking for a library voice with 402 (or 400 "creator tier"): say what it means
    const plan = provider === 'elevenlabs' && /HTTP 402|HTTP 400/.test(said)
      ? ` ${voice}: el plan gratuito de ElevenLabs no permite voces de la biblioteca por la API. Usa una voz prediseñada, pásate a Creator o añade 5 $ de crédito.` : '';
    throw Error(`${provider}: ${said}${plan}`);
  } finally { rmSync(dir, { recursive: true, force: true }); }
  return out;
}

export function audition(slug, args = []) {
  requireOn('multiVoice');
  const reel = join(REELS, slug);
  const first = performed(reel).split(/(?<=[.?!])\s+/).slice(0, 2).join(' ');
  const providers = (opt(args, '--providers') ?? `elevenlabs,openai,fish${falAvailable() ? ',fal' : ''}`).split(',');
  const spend = args.includes('--yes');
  // --voice service:id, as many times as wanted: several voices of one service are auditioned side by side
  const chosen = {};
  for (const v of all(args, '--voice')) { const [p, id] = v.split(/:(.*)/s); (chosen[p] ??= []).push(id); }
  // fal costs money: every fal voice of this audition is priced first, and nothing at all is made without --yes
  const fal = falDefaults(slug);
  const falVoices = providers.includes('fal') && falAvailable() ? (chosen.fal ?? [fal.voice]).filter(Boolean) : [];
  if (falVoices.length && !spend) throw new NeedsApproval(approvalLine(`audición de ${falVoices.length} ${falVoices.length === 1 ? 'voz' : 'voces'} (${[...first].length * falVoices.length} caracteres)`, falCost(falVoices.map(() => first))), falCost(falVoices.map(() => first)));
  mkdirSync(join(reel, 'voices'), { recursive: true });
  const made = [], skipped = [];
  for (const voice of falVoices) {
    try {
      const r = falSpeak(first, voice, { lang: fal.lang, stability: fal.stability, name: `plus-${slug}-audicion-${String(voice).slice(0, 8)}-${Date.now().toString(36)}`, spend: true });
      const out = join(reel, 'voices', `fal-${String(voice).replace(/[^a-z0-9]+/gi, '-').toLowerCase().slice(0, 40)}.mp3`);
      copyFileSync(r.mp3, out);
      made.push(`${out}  (${r.usd.toFixed(3)} $, en tu libro de gastos de fal: ${r.batch})`);
    } catch (e) { skipped.push(e.message); }
  }
  if (providers.includes('fal') && !falAvailable()) skipped.push('fal: the fal skill is not on this Mac');
  else if (providers.includes('fal') && !falVoices.length) skipped.push('fal: name a voice with --voice fal:<id> (or set the reel\'s voice)');
  for (const p of providers.filter((x) => x !== 'fal')) {
    if (!keyFor[p]) { skipped.push(`${p}: unknown service`); continue; }
    if (!keyFor[p]()) { skipped.push(`${p}: no key in .env.local (add it on the keys page)`); continue; }
    const list = chosen[p] ?? [p === 'elevenlabs' ? reelVoice(slug) : DEFAULT_VOICE[p]];
    for (const voice of list) {
      if (!voice && p !== 'openai') { skipped.push(`${p}: name a voice with --voice ${p}:<id>`); continue; }
      const extra = p === 'openai' ? { settings: { instructions: 'Lively, fast, curious, like telling a friend something surprising. Never flat.' } } : p === 'elevenlabs' ? elevenFromReel(slug) : {};
      try {
        const name = `${p}-${String(voice).replace(/[^a-z0-9]+/gi, '-').toLowerCase().slice(0, 40)}`;
        made.push(narrate(p, voice, first, join(reel, 'voices', `${name}.mp3`), extra));
      } catch (e) { skipped.push(e.message); }
    }
  }
  return { made, skipped };
}

export function take(slug, args = []) {
  requireOn('multiVoice');
  const provider = opt(args, '--provider');
  if (!keyFor[provider]) throw Error('--provider fal, elevenlabs, openai or fish');
  const reel = join(REELS, slug);
  const script = performed(reel);
  const out = join(reel, 'voice.mp3');
  const next = join(reel, 'voice.next.mp3');
  const instructions = opt(args, '--instructions');
  const base = provider === 'elevenlabs' ? elevenFromReel(slug) : {};
  let record = null;
  if (provider === 'fal') {
    if (!falAvailable()) throw Error('fal: the fal skill is not on this Mac (~/.claude/skills/fal/gen.py)');
    const fal = falDefaults(slug);
    const voice = opt(args, '--voice') ?? fal.voice;
    if (!voice) throw Error('fal: name a voice with --voice <id>, or set "voice": { "id" } in reel.json');
    if (!args.includes('--yes')) throw new NeedsApproval(approvalLine(`toma completa de ${slug} (${[...script].length} caracteres)`, falCost([script])), falCost([script]));
    const r = falSpeak(script, voice, { lang: fal.lang, stability: fal.stability, name: `plus-${slug}-toma-${Date.now().toString(36)}`, spend: true });
    copyFileSync(r.mp3, next);
    record = { provider: 'fal', voice, model: 'eleven_v3', batch: r.batch, usd: Number(r.usd.toFixed(4)) };
  } else {
    narrate(provider, opt(args, '--voice') ?? (provider === 'elevenlabs' ? reelVoice(slug) : DEFAULT_VOICE[provider]), script, next, { ...base, ...(opt(args, '--model') ? { model: opt(args, '--model') } : {}), ...(instructions ? { settings: { instructions } } : {}) });
  }
  if (existsSync(out)) renameSync(out, join(reel, 'voice.prev.mp3'));
  renameSync(next, out);
  rmSync(`${next}.narration.json`, { force: true });
  // a new take makes the old times wrong: they are removed so nothing aligns against them
  for (const f of ['voice.alignment.json', 'voice.raw.mp3', 'voice.alignment.raw.json']) rmSync(join(reel, f), { force: true });
  writeFileSync(join(reel, 'voice.json'), JSON.stringify(record ?? { provider, voice: opt(args, '--voice') ?? (provider === 'elevenlabs' ? reelVoice(slug) : DEFAULT_VOICE[provider]), model: opt(args, '--model') ?? base.model ?? null }, null, 2) + '\n');
  return out;
}

/** ElevenLabs forced alignment: the known script timed against any take. Same shape as a "with timestamps" take. */
export async function forceAlign(slug, { pad = true } = {}) {
  requireOn('exactTiming');
  const key = envKey('ELEVENLABS_API_KEY');
  if (!key) throw Error('Exact timing uses ElevenLabs forced alignment: add ELEVENLABS_API_KEY on the keys page.');
  const reel = join(REELS, slug);
  const mp3 = join(reel, 'voice.mp3');
  if (!existsSync(mp3)) throw Error(`no voice.mp3 in reels/${slug}`);
  const text = readFileSync(join(reel, 'script.txt'), 'utf8').trim().replace(/\n{2,}/g, '\n\n');
  if (pad && !readJson(join(reel, 'voice.json'), {})?.padded) {
    // the same 0.7 s tail voice.py gives an ElevenLabs take, so the last frame holds before the loop
    const tmp = join(reel, 'voice.pad.mp3');
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', mp3, '-af', 'apad=pad_dur=0.7', '-c:a', 'libmp3lame', '-b:a', '192k', tmp]);
    copyFileSync(tmp, mp3);
    rmSync(tmp);
    const vj = readJson(join(reel, 'voice.json'), {});
    writeFileSync(join(reel, 'voice.json'), JSON.stringify({ ...vj, padded: true }, null, 2) + '\n');
  }
  const form = new FormData();
  form.append('text', text);
  form.append('file', new Blob([readFileSync(mp3)], { type: 'audio/mpeg' }), 'voice.mp3');
  const res = await fetch(`${API}/forced-alignment`, { method: 'POST', headers: { 'xi-api-key': key }, body: form, signal: AbortSignal.timeout(300000) });
  if (!res.ok) throw Error(`ElevenLabs forced alignment refused (${res.status}): ${(await res.text()).slice(0, 300)}`);
  const chars = (await res.json()).characters;
  const alignment = { characters: chars.map((c) => c.text), character_start_times_seconds: chars.map((c) => c.start), character_end_times_seconds: chars.map((c) => c.end) };
  const voice = readJson(join(reel, 'voice.json'), { provider: 'unknown' });
  writeFileSync(join(reel, 'voice.alignment.json'), JSON.stringify({ voice, alignment, by: 'elevenlabs forced alignment (Plus)' }));
  return { chars: chars.length, file: join(reel, 'voice.alignment.json') };
}

export async function libraryVoices(language, accent) {
  requireOn('languages');
  const key = envKey('ELEVENLABS_API_KEY');
  if (!key) throw Error('Listing library voices needs ELEVENLABS_API_KEY.');
  const q = new URLSearchParams({ page_size: '30', language, ...(accent ? { accent } : {}) });
  const res = await fetch(`${API}/shared-voices?${q}`, { headers: { 'xi-api-key': key } });
  if (!res.ok) throw Error(`ElevenLabs refused (${res.status}): ${(await res.text()).slice(0, 200)}`);
  return (await res.json()).voices ?? [];
}

async function main() {
  const [cmd, slug, ...rest] = process.argv.slice(2);
  const args = process.argv.slice(2);
  if (cmd === 'languages') {
    requireOn('languages');
    for (const l of languages()) console.log(`${l.code.padEnd(6)} ${l.name.padEnd(24)} ${l.status}`);
    return;
  }
  if (cmd === 'list') {
    const v = await libraryVoices(opt(args, '--language') ?? 'es', opt(args, '--accent'));
    for (const x of v) console.log(`${x.voice_id}  ${x.name}  ·  ${[x.gender, x.age, x.accent, x.use_case].filter(Boolean).join(', ')}${x.description ? `  ·  ${String(x.description).slice(0, 80)}` : ''}`);
    if (!v.length) console.log('no library voices for that language and accent');
    return;
  }
  if (!slug || !existsSync(join(REELS, slug))) { console.error('usage: voices.mjs languages | list --language <code> | audition <slug> | take <slug> --provider p --voice v | align <slug>'); process.exit(2); }
  if (cmd === 'audition') {
    const { made, skipped } = audition(slug, rest);
    made.forEach((m) => console.log(m));
    skipped.forEach((s) => console.log(`skipped  ${s}`));
    if (!made.length) process.exit(1);
    return;
  }
  if (cmd === 'take') {
    console.log(take(slug, rest));
    // a take from any service has no exact times of its own: time it now when the switch and the key allow
    if (isOn('exactTiming') && envKey('ELEVENLABS_API_KEY')) { const r = await forceAlign(slug); console.log(`${r.file}: ${r.chars} characters timed exactly`); }
    else console.log('Times: align.py will time this take by speech recognition ("Sincronía exacta" is off or there is no ElevenLabs key).');
    return;
  }
  if (cmd === 'align') {
    const r = await forceAlign(slug, { pad: !args.includes('--no-pad') });
    return console.log(`${r.file}: ${r.chars} characters timed exactly. Next: node ../../scripts/py.mjs scripts/align.py ${slug} (from engine/full-visual)`);
  }
  console.error(`unknown command ${cmd}`);
  process.exit(2);
}
if (isMain(import.meta.url)) main().catch((e) => { console.error(e.message); process.exit(e.code === 'NEEDS_APPROVAL' ? 4 : 1); });
