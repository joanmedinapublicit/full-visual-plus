---
name: full-visual
description: "Build a full-screen animated explainer reel in this Keyframes folder (the reference format): no presenter, a voice, a word-by-word caption at the top with one boxed key word per line, and under it real interfaces, logos, numbers and documents redrawn and animated in sync with the words, zero cuts, 1080x1920 at 60 fps. One caption.txt per reel drives the script, the caption blocks, the key words, the emoji, the scenes and the grounds; the engine holds the fixed grammar; scenes are written per reel with a small motion kit; scripts refuse the known defects. Use whenever the user wants a full visual explainer, 'the reference format', an animated explainer with no face, a reel where everything is drawn and synced to a voiceover, wants to edit or re-render a reel in engine/full-visual/reels/, or asks how an example reel was made. NOT talking-head edits, NOT still explainer slides."
---

# Full visual

A voice explains; the screen is the explanation. No face, no footage, no cut, no camera, no music. The caption at the
top says the sentence one word at a time, and under it the thing the sentence is about is drawn, real and alive, and
changes on the word that changes it.

When the prompt names a project in `workspace/projects/`, read `.agents/skills/full-visual/references/05-workspace.md`
first and follow it.

## The brief

Every sentence gets the real thing it is about, redrawn at its own geometry with its real copy, stripped to what the
sentence needs, and made to move on the word. The viewer should be able to follow the whole argument with the sound
off, and should never see a frame where nothing is happening or a frame they cannot read on a phone. Sync is the
craft: a picture that lands a fifth of a second off its word is wrong, however good it looks.

Watch the references before starting, they are things to look at, not descriptions to trust. The bar for the picture,
the motion and above all the hook is the creator's own reference reels when their preferences name them (saved in `workspace/input/` and
studied in `workspace/library/full-visual/study/`). Take their principles, never their objects: a hand in a reference
does not mean a hand in every reel; a thing that fills the frame, real material, one continuous object and something
always moving does. The worked reels in `engine/full-visual/reels/` are the bar only when no reference is saved:
first `virus-cancer` and `metro`, in Spanish, the two that performed best on the seller's account; then
`distillation-us` and `chrome-fingerprinting-us`, in English. Otherwise they are examples of how the engine's code is
written.

Before a reel, read `workspace/library/full-visual.preferences.md` and `workspace/library/full-visual/profile.json`
when they exist: the creator's saved look, voice and words (`/full-visual-customization` writes them). They dress the
format; they never change its method. With no profile the format runs exactly as written here.

## What never changes (the engine, `engine/full-visual/src/engine/`)

1. No presenter, no cut, no camera move, no music. The voice is the only clock.
2. Three bands on one centre axis: caption y 300-500, stage y 520-1450, pinned chrome below, the last 220 px left to
   Instagram. `--guides` draws them on a still.
3. The caption is one word per spoken word. A word not yet said does not exist. Active word bold, full ink; said words
   regular, grey, in one frame; the new word resolves from blur in place; two lines at most; one key word per block in
   the selection box, which lands a few frames after its word.
4. A scene hands over only in a silence between sentences, as one move, with the next scene already arriving, so the
   ground is never bare. The engine places the handover; nobody authors a scene time.
5. Interfaces are redrawn, never recorded. Real geometry, real copy, only the parts the sentence needs.
6. A number is never static: it counts, rolls or fills, and lands on its word.
7. A change of state happens to the object already on screen. It recolours, breaks, grows a row. It is not replaced.
8. The ask is performed by a cursor in the real interface, and its reward is shown before the reel ends.

What a reel may change lives in `src/theme.ts` and the reel's `reel.json`: fonts, grounds, marker style and colour,
role colours, stage width, handover verb, pinned chrome (countdown pill, terminal, none).

## Stages and gates

| # | Stage | In, out | Gate before the creator sees anything | Pattern |
|---|---|---|---|---|
| 1 | Script | the creator's transcript → `script.txt`, one per opening: 4 hooks on one shared body by default (`full-visual-script`) | the script the creator gives is done and taken as true: never fact-check or re-verify it | `references/01-script-and-caption.md` |
| 2 | Voice | script → `voice.mp3` (+ `voice.alignment.json` when the voice is ElevenLabs: exact word times; another provider through `node scripts/narrate.mjs --root ../.. --config reels/<slug>/voice.json --text-file reels/<slug>/script.txt --out reels/<slug>/voice.mp3`, then align.py times it by speech recognition) | the creator chose the voice; never splice a take, regenerate it whole | same |
| 3 | Caption | script → `caption.txt` → `node ../../scripts/py.mjs scripts/align.py <slug>` → `words.json` | `node ../../scripts/py.mjs scripts/check.py plan <slug>` exits 0; every "!" line from align read and resolved | same |
| 4 | Visual plan | caption → `plan.md`: per sentence, the real thing, its verb, what changes on which word, what stays from the previous sentence; per hook, its first frame and its first second | **the creator approves the plan in words before any pixel.** One continuous thing named for the whole reel | `references/02-sentence-to-picture.md` |
| 5 | Hooks and one passage | the 4 hooks (the first 3-4 s of each opening) and the hardest 8-12 s of the body, built first | the review below passed on each, `hook.png` read beside the references, `check.py render` exits 0, then the creator sees the 4 hooks and the passage together. Nothing else is built until the creator accepts them | `references/03-motion-and-sync.md`, `references/taste.md` |
| 6 | The rest | remaining scenes | same checks and the same review per scene; you build every scene yourself in this session, one after another, final render in one piece. No subagents or parallel agents unless the creator said yes when you asked | same |
| 7 | Sound | picture accepted | ask once: sound or none. Never plan or place sound before | |
| 8 | Deliver | `node render.mjs <slug>` for every opening → `engine/full-visual/output/YYYY-MM-DD/NN-<slug>.mp4`, copied to `workspace/output/<project folder>/` as `<slug>-h1.mp4` to `-h4.mp4` with `caption.txt` (the post caption) and a `cover-hN.jpg` per opening (a frame of that video), full paths printed (`references/05-workspace.md`) | both checks and the review exit clean on every final file | |

## Plus, when its switches are on

This folder has Plus features, each behind its own switch (`node scripts/plus/features.mjs --json`). Read
`.agents/skills/plus/SKILL.md` before a video. Where they enter the stages above, only when switched on:
- Stage 2: `voices.mjs audition` to pick a voice across services, `voices.mjs align` for exact times on a take that
  is not ElevenLabs, the reel's `engine/full-visual/languages/<code>.json`.
- Stage 4: the plan is built as `reels/<slug>/scenes.json` from the template library wherever a template can draw the
  sentence's real thing (`scenes.mjs --catalog`, then `scenes.mjs <slug>` exits 0); `mock-timing.mjs` and
  `preview.mjs --draft` let the buyer see it before the voice is paid for.
- Stage 7: a music bed in `reel.json` only when the buyer asks for one.
- Stage 8: `render-queue.mjs --project <id>` renders and checks every opening at once and writes the subtitles; then
  `hooks.mjs register <id> --moves ...`.
A switch that is off changes nothing here.

## Four openings, one reel

The hook is its own scene, `hook` in `caption.txt` (`== hook | ground: ...`), covering only the hook's words; the body
starts at the next sentence. Opening 1 is the reel `reels/<slug>/`. Openings 2-4 are `reels/<slug>-h2/` to `-h4/`, each
with its own `script.txt`, `caption.txt` (the hook block changes, every block after it is identical), voice take and
`words.json`, and a `scenes/index.tsx` that reuses the body: `export const scenes: SceneMap = { ...base, hook: HookH2 };`
with `base` imported from `../../<slug>/scenes`. The worked examples are `reels/virus-cancer-h2/` to `-h4/`
and `reels/distillation-h1/`. Every opening gets its own whole voice take of its whole script, never a hook spliced onto
another take. Because scenes are cued by words, the same body scenes land on each take's own timing.

## Review before the creator sees anything

The creator should never have to ask for a cut or an animation to be checked. Every render shown or delivered (the
first one included) has been reviewed at least three times:

1. `node ../../scripts/py.mjs scripts/check.py render <slug> <mp4>` exits 0.
2. `node scripts/review.mjs <slug> <mp4> --refs <the references' mp4s>` writes `reels/<slug>/review/`: `hook.png` (our
   first 3 s above the references' first 3 s) and one `seam-NN-<scene>.png` per handover (16 frames in a row at
   60 fps, 8 before the boundary, 8 from it). Read every strip at full size.
3. Look for: an object at one place on a frame and somewhere else on the next with no blur between (a jump);
   something appearing whole from nothing (a pop); a bare, empty or half-drawn frame; an incoming scene drawn over the
   outgoing one before it has left; an object that vanishes before the next scene takes it; still text that is
   blurred; a picture landing after its word; the caption or a label over the thing it names. On the hook: frame 0
   already striking, the main thing big and moving, as strong as the references in the same frames.
4. Fix every one in the scene code, render that stretch again (`--from --to`), run the review on it, look again.
5. Repeat until a whole pass finds nothing, and never fewer than three passes on a first version. One line per fix in
   `reels/<slug>/review/passes.md`.

## Commands (from `engine/full-visual/`, renders with the sandbox disabled)

```bash
node ../../scripts/py.mjs scripts/voice.py <slug> --audition id:label,...   # a synthetic voice: the creator picks from reels/<slug>/voices/
node ../../scripts/py.mjs scripts/voice.py <slug>                 # script.txt -> voice.mp3 + voice.alignment.json, whole take, never patched
node ../../scripts/py.mjs scripts/align.py <slug>                 # caption.txt + voice -> words.json
node ../../scripts/py.mjs scripts/check.py plan <slug>            # before pixels
node render.mjs <slug> --stills 1.2,3.45,9      # look before rendering: reels/<slug>/stills/
node render.mjs <slug> --guides --stills 9      # bands + Instagram's zones drawn on
node render.mjs <slug> [--from s --to s]        # output/YYYY-MM-DD/NN-<slug>.mp4
node ../../scripts/py.mjs scripts/check.py render <slug> <mp4>    # dead holds, bare ground in a handover
node scripts/review.mjs <slug> <mp4> [--from s] --refs a.mp4,b.mp4  # hook vs references, 60 fps strips at every cut
node ../../node_modules/typescript/bin/tsc --noEmit -p .           # types, before any render
```

A new reel: `reels/<slug>/` with `voice.*`, `caption.txt`, `reel.json`, `scenes/index.tsx` (scene id → component). It registers
itself: `reels/index.ts` finds every `reels/<slug>/scenes/index.tsx`. A scene with no component yet renders as caption over ground, which is how the caption is
judged first.

## What a scene is

A React component that reads `useScene()`: the current frame `f`, `cue("word")` (the frame that word starts, within
this scene; it throws if the word is not in the caption), `cueEnd`, `endsOn("word", dur)` (where a build of `dur`
frames must start to finish on the word), `scene.from`, the ground palette and the theme. It draws inside
`<Column>` and moves things with the kit in `src/engine/moves.ts` and `Motion.tsx`: `blurIn`, `pop`, `blurOut`,
`<Travel>`, `typeOn`, `countTo`, `jitter`, `stagger`, `mix`, `draw`, `<Cursor>`. Every motion is a start frame taken
from a cue and a duration in frames. No timeline file, no seconds typed by hand.

The kit is verbs, not components: nothing in it has content. What a reel draws is written for that reel.
