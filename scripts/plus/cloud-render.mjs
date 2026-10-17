#!/usr/bin/env node
// cloud-render.mjs: Plus, Render en la nube. One reel rendered on AWS Lambda with Remotion Lambda, downloaded into
// engine/full-visual/output/<date>/ like a local render. Used by render-queue.mjs when the switch is on.
//   node scripts/plus/cloud-render.mjs <slug>
//   node scripts/plus/cloud-render.mjs --check      what is missing before a first cloud render
// Needs, once, in .env.local (on the keys page, never in chat): REMOTION_AWS_ACCESS_KEY_ID and
// REMOTION_AWS_SECRET_ACCESS_KEY of an AWS user with Remotion's policy, and the role "remotion-lambda-role"
// (Remotion's Lambda setup guide, remotion.dev/docs/lambda/setup). REMOTION_AWS_REGION is optional (eu-west-1).
// AWS bills every render to that account. NOT YET VERIFIED against a real AWS account in this folder.
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { isOn, requireOn } from './features.mjs';
import { ENGINE, REELS, envKey, isMain, today } from './util.mjs';
import { stagePublic } from './preview.mjs';

const SITE = 'keyframes-plus';

function credentials() {
  const id = envKey('REMOTION_AWS_ACCESS_KEY_ID', 'AWS_ACCESS_KEY_ID');
  const secret = envKey('REMOTION_AWS_SECRET_ACCESS_KEY', 'AWS_SECRET_ACCESS_KEY');
  const region = envKey('REMOTION_AWS_REGION') || 'eu-west-1';
  // Remotion Lambda reads its credentials from the environment
  if (id) process.env.REMOTION_AWS_ACCESS_KEY_ID = id;
  if (secret) process.env.REMOTION_AWS_SECRET_ACCESS_KEY = secret;
  return { ok: Boolean(id && secret), region };
}

export function cloudCheck() {
  const c = credentials();
  const missing = [];
  if (!isOn('cloudRender')) missing.push('Render en la nube está desactivado en Ajustes');
  if (!c.ok) missing.push('REMOTION_AWS_ACCESS_KEY_ID y REMOTION_AWS_SECRET_ACCESS_KEY en .env.local (página de claves)');
  if (!existsSync(join(ENGINE, '..', '..', 'node_modules', '@remotion', 'lambda'))) missing.push('el paquete @remotion/lambda (npm install)');
  return { ready: missing.length === 0, region: c.region, missing };
}

export async function renderOnLambda(slug, onProgress = () => {}) {
  requireOn('cloudRender');
  const c = credentials();
  if (!c.ok) throw Error('Faltan las claves de AWS (REMOTION_AWS_ACCESS_KEY_ID y REMOTION_AWS_SECRET_ACCESS_KEY) en .env.local.');
  const lambda = await import('@remotion/lambda');
  const { isOn: on } = await import('./features.mjs');
  const reel = join(REELS, slug);
  const data = JSON.parse(readFileSync(join(reel, 'words.json'), 'utf8'));
  const config = existsSync(join(reel, 'reel.json')) ? JSON.parse(readFileSync(join(reel, 'reel.json'), 'utf8')) : {};
  stagePublic(slug);
  const voice = readdirSync(reel).find((f) => /^voice\.(mp3|wav|m4a)$/.test(f));
  const { bucketName } = await lambda.getOrCreateBucket({ region: c.region });
  const fns = await lambda.getFunctions({ region: c.region, compatibleOnly: true });
  const functionName = fns[0]?.functionName ?? (await lambda.deployFunction({ region: c.region, timeoutInSeconds: 240, memorySizeInMb: 2048, diskSizeInMb: 2048, createCloudWatchLogGroup: true })).functionName;
  const { serveUrl } = await lambda.deploySite({ entryPoint: join(ENGINE, 'src', 'index.ts'), bucketName, region: c.region, siteName: SITE, options: { publicDir: join(ENGINE, 'public') } });
  const inputProps = { slug, data, config, audio: voice ? `${slug}/${voice}` : null, plus: { templates: on('templates'), music: on('music') } };
  const { renderId } = await lambda.renderMediaOnLambda({ region: c.region, functionName, serveUrl, composition: 'FullVisual', inputProps, codec: 'h264', crf: 16, pixelFormat: 'yuv420p', privacy: 'private' });
  for (;;) {
    await new Promise((r) => setTimeout(r, 2000));
    const p = await lambda.getRenderProgress({ renderId, bucketName, functionName, region: c.region });
    if (p.fatalErrorEncountered) throw Error(p.errors?.[0]?.message ?? 'Lambda render failed');
    onProgress(p.overallProgress ?? 0);
    if (p.done) break;
  }
  const dir = join(ENGINE, 'output', today());
  mkdirSync(dir, { recursive: true });
  const n = new Set(readdirSync(dir).map((f) => f.slice(0, 2))).size + 1;
  const outPath = join(dir, `${String(n).padStart(2, '0')}-${slug}.mp4`);
  await lambda.downloadMedia({ region: c.region, bucketName, renderId, outPath });
  return outPath;
}

if (isMain(import.meta.url)) {
  const [arg] = process.argv.slice(2);
  if (arg === '--check') console.log(JSON.stringify(cloudCheck(), null, 2));
  else if (arg) renderOnLambda(arg, (p) => process.stdout.write(`\r${Math.round(p * 100)}%`)).then((f) => console.log(`\n${f}`), (e) => { console.error(e.message); process.exit(1); });
  else { console.error('usage: cloud-render.mjs <slug> | --check'); process.exit(2); }
}
