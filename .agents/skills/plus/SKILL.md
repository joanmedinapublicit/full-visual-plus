---
name: plus
description: "Internal. The Plus features of this folder and their switches: the scene template library and scenes.json, scenes from the approved plan, previews (Remotion Studio, fast drafts, mock timing before a voice exists), more languages, voices from several services, exact word timing for any voice, a music bed, .srt and .vtt subtitles, hook metrics, the weekly idea bank, parallel and cloud rendering, engine tests before a render, and access from the phone. Read it before using any of them, and whenever the buyer mentions Plus, Ajustes, a switch, the phone, previews, subtitles, music, hook numbers or ideas."
---

# Plus

Plus adds features on top of Full Visual. Every one has its own switch in the workspace (Plus, Ajustes), saved in
`workspace/library/plus/features.json`. **A feature that is off is not used, mentioned as a step or offered as a
shortcut.** Read the switches before a video and again before each stage that could use one:

```bash
node scripts/plus/features.mjs --json      # on/off per feature; "on" already accounts for what each one needs
node scripts/plus/features.mjs is music    # exit 0 when on
```

Every Plus script refuses with one plain line when its switch is off. Never turn a switch on yourself: say which
switch the buyer can turn on in Ajustes, in one line, and carry on without it. With every switch off, the format runs
exactly as `full-visual` describes.

The method does not change: the eight rules, the bar, the stages, the checks and the review passes of `full-visual`
apply to everything Plus makes, templates included.

## Escenas (`templates`, `aiScenes`)

- The library is in `engine/full-visual/src/templates/`, described in `src/templates/catalog.json`. Print it with
  `node scripts/plus/scenes.mjs --catalog` before writing a plan.
- A reel can describe scenes as data in `reels/<slug>/scenes.json`: `{ "scenes": { "<scene id>": { "template":
  "BigNumber", "props": { ... } } } }`. Several templates in one scene: `"layers": [ ... ]`. A scene written by hand in
  `scenes/index.tsx` always wins over the same id in `scenes.json`; scenes not in either render as caption over ground.
- Cues in props are words spoken in that scene, exactly as in `caption.txt` (`"2023."`, `"it#2"`). See them with
  `node scripts/plus/scenes.mjs <slug> --words`.
- Validate before any pixel: `node scripts/plus/scenes.mjs <slug>` must exit 0 (templates, required props, cues,
  assets). Then `check.py plan` as always: it counts `scenes.json` scenes as built.
- With `aiScenes` on, stage 4 of `full-visual` ends with `scenes.json`: every sentence whose real thing a template can
  draw gets that template, filled with the plan's real copy, real numbers and real assets fetched into
  `reels/<slug>/assets/`. Write by hand only what no template can draw, above all the hook: a hook must still pass the
  bar in `taste.md`, and a template hook that reads flatter than the references is rebuilt by hand. The buyer approves
  the plan in words; `scenes.json` is how it is built, not a second thing to approve.

## Ver antes (`livePreview`)

- Before a voice exists: `node scripts/plus/mock-timing.mjs <slug>` writes `words.json` on mock times
  (`"mock": true`) so stills, Studio and drafts work. `align.py` replaces it once the voice exists. A reel on mock
  times is never delivered (`render-queue.mjs` refuses it).
- `node scripts/plus/preview.mjs --draft <slug>`: a half-size draft in under a minute, at
  `workspace/library/plus/previews/<slug>.mp4`, shown on the workspace's Vista previa page and on the phone. A draft
  is a look, not a delivery: the review passes and checks still run on the real render.
- `node scripts/plus/preview.mjs --studio`: Remotion Studio at http://127.0.0.1:3005 with every aligned reel as its own
  composition and live reload, bound to this Mac only. `--stop-studio` when done.

## Voz e idioma (`languages`, `multiVoice`, `exactTiming`)

- `engine/full-visual/languages/<code>.json` (es-ES, en-US, ca-ES, pt-PT, pt-BR): the spoken glue, how numbers are
  written in the caption and spoken in `script.v3.txt`, the ask, the comment box text, and the language's status.
  Read the reel's language file before writing its script; set `"language"` in `reel.json`. Catalan and Portuguese
  are new: say so once, and listen to the whole take before building anything on it.
- `node scripts/plus/voices.mjs list --language ca`: ElevenLabs library voices in a language.
- `node scripts/plus/voices.mjs audition <slug>`: the first two sentences in every service with a key, into
  `reels/<slug>/voices/`, for the buyer to pick by ear. `take <slug> --provider openai --voice marin` makes the whole
  take with another service (one untouched take, as always).
- **Tony and Snap without a subscription: fal.ai.** A free ElevenLabs plan cannot use library voices through its own
  API (HTTP 402). Through fal.ai they work, paid per use (about 0.10 $ per 1,000 characters: a whole one-minute take
  is about 0.13 $). `--providers fal` / `--provider fal` go through Joan's own fal skill
  (`~/.claude/skills/fal/gen.py`): its caps hold and every spend lands in its ledger `~/fal/gastos.csv`. The default
  voice comes from `reel.json` "voice", else from the language file (`defaultVoice`: Tony in es-ES, Snap in en-US).
  **Never spend without Joan's yes:** run the command without `--yes` first; it prints the cost and the month so far
  and exits 4 without spending. Say that line, wait for a yes, then run the same command with `--yes`. Never read
  `~/.fal_key`.
- `node scripts/plus/voices.mjs align <slug>`: exact word times for a take from any service (ElevenLabs forced
  alignment), written as `voice.alignment.json`; then `align.py` reads it as exact. Needs an ElevenLabs key; without
  this switch, other services are timed by speech recognition as before.

## Sonido y texto (`music`, `subtitles`)

- Music only in stage 7, only when the buyer asks for it: their own file in `reels/<slug>/assets/`, and in
  `reel.json` `"music": { "file": "bed.mp3", "volume": 0.22, "duck": 0.35 }`. The bed ducks under every spoken stretch
  by itself. No sound library ships; never fetch music the buyer has no rights to.
- `node scripts/plus/subtitles.mjs <slug> --out workspace/output/<project> --name <slug>-h1`: `.srt` and `.vtt`,
  one cue per caption block. `render-queue.mjs` writes them beside each render when the switch is on; deliver them
  next to each mp4 with the same name.

## Aprender (`hookMetrics`, `ideaBank`)

- At delivery: `node scripts/plus/hooks.mjs register <project-id> --moves paradoja,historia,oculto,mito`, the move
  of each hook in order (paradoja, historia, oculto, veredicto, mito, amenaza, descubrimiento, prohibicion, otro). The
  buyer types the numbers on the Ganchos page once posted, or says them in chat: `hooks.mjs set <id> --views ...`.
- Before writing hooks, `full-visual-script` reads `workspace/library/plus/hooks-report.md` when it exists. With 6 or
  more posted hooks: two of the four openings use the moves that worked best, two try others. Below 6 it is a hint.
- The idea bank runs by itself on Mondays at 9:00 (launchd, `scripts/plus/ideas.mjs`) and writes
  `workspace/library/full-visual/ideas/<date>-ideas.md`. The Ideas page lists them with a research prompt per idea.

## Render (`renderQueue`, `cloudRender`, `engineTests`)

- Stage 8: `node scripts/plus/render-queue.mjs --project <project-id>` renders every opening at once, runs
  `check.py render` on each, writes subtitles, and reports in `workspace/library/plus/queue.json`. A file that failed
  its check is not ready. The review passes of `full-visual` still happen on each file before it is delivered.
- With `engineTests` on, the queue first runs the engine tests and types (`npm test`, `tsc`) and renders nothing if
  they fail. Run `npm test` yourself after changing anything in `engine/` or `scripts/plus/`.
- `cloudRender` sends renders to AWS Lambda. Its keys go in through the keys page, never chat:
  `node scripts/keys/server.mjs --keys REMOTION_AWS_ACCESS_KEY_ID,REMOTION_AWS_SECRET_ACCESS_KEY,REMOTION_AWS_REGION`.
  `node scripts/plus/cloud-render.mjs --check` says what is missing. Not yet proven on a real AWS account: say so.

## Acceso (`mobileAccess`)

The workspace also answers on this Wi-Fi behind a private link (Plus, Móvil: a QR code). From the phone the buyer
watches drafts and videos, types hook numbers and copies prompts; rendering stays on the Mac. To talk to the agent
from the phone, the buyer uses the Claude app with this session. The link can be replaced from the same page.
