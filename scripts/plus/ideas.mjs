#!/usr/bin/env node
// ideas.mjs: Plus, Banco de ideas semanal. Every Monday at 9:00 your agent scouts the six research lanes and leaves
// 30 ideas with their sources in workspace/library/full-visual/ideas/<date>-ideas.md. Runs on this Mac through launchd
// and the Claude Code command line, in this folder, with only the tools research needs.
//   node scripts/plus/ideas.mjs install      schedule it (the workspace does this when the switch goes on)
//   node scripts/plus/ideas.mjs remove       unschedule it (and when the switch goes off)
//   node scripts/plus/ideas.mjs status       scheduled or not, the last run, the idea files
//   node scripts/plus/ideas.mjs run          run it now, in the background; its log is .keyframes/plus-logs/ideas.log
//   node scripts/plus/ideas.mjs parse <file> the ideas of one file as JSON (what the workspace lists)
// Every run spends Claude usage. Nothing is posted and no account is read.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { homedir } from 'node:os';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { isOn, requireOn } from './features.mjs';
import { FOLDER, LOGS, alive, isMain, readJson, startDetached, today, writeJson } from './util.mjs';

const IDEAS = join(FOLDER, 'workspace', 'library', 'full-visual', 'ideas');
const LAST = join(LOGS, 'ideas-last.json');
const LABEL = `com.keyframes-plus.ideas.${createHash('sha1').update(FOLDER).digest('hex').slice(0, 8)}`;
const PLIST = join(homedir(), 'Library', 'LaunchAgents', `${LABEL}.plist`);

export function claudeBin() {
  const found = spawnSync('/bin/zsh', ['-lc', 'command -v claude'], { encoding: 'utf8' }).stdout.trim();
  return found || [join(homedir(), '.local', 'bin', 'claude'), '/opt/homebrew/bin/claude', '/usr/local/bin/claude'].find(existsSync) || null;
}

export function prompt(date = today()) {
  return [
    `Banco de ideas semanal de Full Visual, ${date}. Trabaja solo en esta carpeta y sin subagentes.`,
    'Lee .agents/skills/research/SKILL.md y .agents/skills/full-visual/references/04-research-lanes.md, y si existen workspace/library/full-visual.preferences.md, workspace/library/full-visual/profile.json y workspace/library/plus/hooks-report.md.',
    'Recorre los seis carriles uno tras otro con búsquedas web, abre cada fuente y comprueba cada cifra hoy. Nada inventado, ninguna persona privada con nombre.',
    `Escribe workspace/library/full-visual/ideas/${date}-ideas.md en el idioma del creador (español de España si no hay preferencias). Formato exacto, una idea por bloque:`,
    '### <título del gancho con una cifra, menos de 60 caracteres>',
    'Carril: <carril> · Cobertura: <viral | algo | casi nada>',
    '<la historia en 2 o 3 frases con las cifras>',
    'Qué se dibuja: <una línea>',
    'Fuentes: <1 o 2 URLs abiertas hoy>',
    'Pon primero las 8 mejores ordenadas por: cifra en el gancho, lo dibujable que es y lo poco contada que está. 30 en total. No toques ningún otro archivo.',
  ].join('\n');
}

export function install() {
  requireOn('ideaBank');
  if (process.platform !== 'darwin') throw Error('The weekly schedule uses launchd, which is macOS only. On this system run "ideas.mjs run" from your own scheduler.');
  const claude = claudeBin();
  if (!claude) throw Error('The Claude Code command line (claude) is not on this Mac.');
  mkdirSync(LOGS, { recursive: true });
  mkdirSync(dirname(PLIST), { recursive: true });
  const path = [dirname(claude), dirname(process.execPath), '/opt/homebrew/bin', '/usr/local/bin', '/usr/bin', '/bin'].join(':');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>${LABEL}</string>
  <key>ProgramArguments</key><array><string>${process.execPath}</string><string>${join(FOLDER, 'scripts', 'plus', 'ideas.mjs')}</string><string>run-foreground</string></array>
  <key>WorkingDirectory</key><string>${FOLDER}</string>
  <key>EnvironmentVariables</key><dict><key>PATH</key><string>${path}</string></dict>
  <key>StartCalendarInterval</key><dict><key>Weekday</key><integer>1</integer><key>Hour</key><integer>9</integer><key>Minute</key><integer>0</integer></dict>
  <key>StandardOutPath</key><string>${join(LOGS, 'ideas.log')}</string>
  <key>StandardErrorPath</key><string>${join(LOGS, 'ideas.log')}</string>
</dict></plist>
`;
  writeFileSync(PLIST, xml);
  const uid = process.getuid();
  spawnSync('launchctl', ['bootout', `gui/${uid}/${LABEL}`], { stdio: 'ignore' });
  const r = spawnSync('launchctl', ['bootstrap', `gui/${uid}`, PLIST], { encoding: 'utf8' });
  if (r.status !== 0) throw Error(`launchctl could not schedule it: ${(r.stderr || r.stdout).trim()}`);
  return { label: LABEL, plist: PLIST, when: 'lunes a las 9:00' };
}

export function remove() {
  if (process.platform === 'darwin') spawnSync('launchctl', ['bootout', `gui/${process.getuid()}/${LABEL}`], { stdio: 'ignore' });
  rmSync(PLIST, { force: true });
}

export function scheduled() {
  if (!existsSync(PLIST)) return false;
  return spawnSync('launchctl', ['print', `gui/${process.getuid()}/${LABEL}`], { stdio: 'ignore' }).status === 0;
}

/** the ideas of one file: "### title" blocks */
export function parseIdeas(text) {
  return text.split(/^###\s+/m).slice(1).map((block) => {
    const [title, ...body] = block.split('\n');
    const rest = body.join('\n').trim();
    const field = (name) => (rest.match(new RegExp(`^${name}:\\s*(.+)$`, 'mi')) || [])[1]?.trim() ?? null;
    const story = rest.split('\n').filter((l) => l.trim() && !/^(Carril|Qué se dibuja|Fuentes):/i.test(l.trim())).join(' ').trim();
    return { title: title.trim(), lane: field('Carril')?.split('·')[0].trim() ?? null, story, draw: field('Qué se dibuja'), sources: (field('Fuentes') ?? '').match(/https?:\/\/\S+/g) ?? [] };
  }).filter((i) => i.title);
}

export function ideaFiles() {
  if (!existsSync(IDEAS)) return [];
  return readdirSync(IDEAS).filter((f) => /^\d{4}-\d{2}-\d{2}-ideas\.md$/.test(f)).sort().reverse().map((f) => `workspace/library/full-visual/ideas/${f}`);
}

export function lastRun() {
  const s = readJson(LAST, null);
  if (s?.state === 'running' && !alive(s.pid)) return { ...s, state: 'failed', error: 'The run stopped before it finished.' };
  return s;
}

export function runNow() {
  requireOn('ideaBank');
  const s = lastRun();
  if (s?.state === 'running') return s;
  const { pid } = startDetached('ideas', join(FOLDER, 'scripts', 'plus', 'ideas.mjs'), ['run-foreground']);
  const status = { state: 'running', pid, startedAt: new Date().toISOString() };
  writeJson(LAST, status);
  return status;
}

function runForeground() {
  if (!isOn('ideaBank')) { console.log('Banco de ideas desactivado en Ajustes: no se busca nada.'); return; }
  const claude = claudeBin();
  const date = today();
  writeJson(LAST, { state: 'running', pid: process.pid, startedAt: new Date().toISOString() });
  console.log(`[${new Date().toISOString()}] ideas ${date} with ${claude}`);
  try {
    execFileSync(claude, ['-p', prompt(date), '--permission-mode', 'acceptEdits', '--allowedTools', 'Read,Write,Edit,Glob,Grep,WebSearch,WebFetch'], { cwd: FOLDER, stdio: 'inherit', timeout: 60 * 60 * 1000 });
    const file = `workspace/library/full-visual/ideas/${date}-ideas.md`;
    const ok = existsSync(join(FOLDER, file));
    const count = ok ? parseIdeas(readFileSync(join(FOLDER, file), 'utf8')).length : 0;
    writeJson(LAST, { state: ok ? 'done' : 'failed', startedAt: lastRun()?.startedAt, finishedAt: new Date().toISOString(), file: ok ? file : null, count, error: ok ? null : 'The run ended without writing the ideas file.' });
  } catch (e) {
    writeJson(LAST, { state: 'failed', finishedAt: new Date().toISOString(), error: String(e.message).slice(0, 300) });
    process.exitCode = 1;
  }
}

function main() {
  const [cmd, arg] = process.argv.slice(2);
  if (cmd === 'install') { const r = install(); return console.log(`Programado: ${r.when} (${r.plist})`); }
  if (cmd === 'remove') { remove(); return console.log('Banco de ideas: sin programar.'); }
  if (cmd === 'status') return console.log(JSON.stringify({ on: isOn('ideaBank'), scheduled: scheduled(), claude: claudeBin(), last: lastRun(), files: ideaFiles() }, null, 2));
  if (cmd === 'run') { const s = runNow(); return console.log(`Buscando ideas en segundo plano (pid ${s.pid}). Registro: .keyframes/plus-logs/ideas.log`); }
  if (cmd === 'run-foreground') return runForeground();
  if (cmd === 'parse') return console.log(JSON.stringify(parseIdeas(readFileSync(join(FOLDER, arg), 'utf8')), null, 2));
  console.error('usage: ideas.mjs install | remove | status | run | parse <file>');
  process.exit(2);
}
if (isMain(import.meta.url)) { try { main(); } catch (e) { console.error(e.message); process.exit(1); } }
