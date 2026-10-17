# Working from the workspace

The buyer makes a video in three steps. The workspace app gives them a prompt for each step. Each prompt names the
video's project folder. Follow this page whenever a prompt names a project in `workspace/projects/`.

## One video, one folder

- One video is one folder: `workspace/projects/<YYYY-MM-DD>-full-visual-<slug>/`.
- It holds `project.json`: `{"format":"full-visual","title":"<the subject>"}`.
- The folder name is the video's name everywhere: in `workspace/projects/` and in `workspace/output/`.
- Never write to `~/Downloads`.

## Step 1: Research (the `research` skill)

- Create the folder and `project.json` if they are missing.
- Save the findings as `research.md` in that folder.
- Every fact has its source link, checked today.
- This format's lanes are in `.agents/skills/full-visual/references/04-research-lanes.md`.

## Step 2: Transcript (`/full-visual-script`)

- Read `research.md` from the folder.
- Write the spoken words only to `transcript.md` in that folder: the 4 hooks, then the shared body, under these
  headings and nothing else (no scores, no notes, no word count):

  ```
  ## Hook 1
  <the spoken words of hook 1>

  ## Hook 2
  ...

  ## Resto
  <the shared body, the same after every hook>
  ```

  With one opening only (the buyer asked for one), the spoken words alone, no headings.
- Show the transcript in chat.
- If the buyer pasted their own transcript, save it word for word as `transcript.md` (it is hook 1 and the body). Do
  not rewrite it. Only point out facts that look wrong. Offer 3 more hooks for it in chat; they are added under the
  headings above only if the buyer says yes.
- Drafts, scores and the hook candidates go to the skill's usual places. `transcript.md` is the one the app reads.

## Step 3: Video (`/full-visual`)

- Read `transcript.md` from the folder.
- Check for a voice key first: `ELEVENLABS_API_KEY`, `OPENAI_API_KEY` or `FISH_API_KEY` in `.env.local` at the
  folder root. With none, stop. Tell the buyer to add one on the video's page in the workspace, then run the step
  again.
- Make the reel in `engine/full-visual/reels/<slug>/` (hook 1) and `reels/<slug>-h2/` to `-h4/` (the other hooks), as
  the `full-visual` skill says under Four openings. Each `script.txt` is that hook plus the body, word for word.
- Then run the stages of the `full-visual` skill: voice (see The voice below, one whole take per opening), caption,
  plan, scenes, the review, checks, render.
- Deliver to `workspace/output/<the same folder name>/`, one project folder for all the openings:
  - `<slug>-h1.mp4` to `<slug>-h4.mp4`, the final renders (`<slug>.mp4` when there is one opening only);
  - `caption.txt`, the post caption;
  - `cover-h1.jpg` to `cover-h4.jpg`, one frame from each video (`cover.jpg` with one opening).
- Plus, only with its switches on: `render-queue.mjs --project <the folder name>` renders and checks every opening
  at once; `<slug>-hN.srt` and `.vtt` go beside each mp4 ("Subtítulos"); after delivery,
  `node scripts/plus/hooks.mjs register <the folder name> --moves <the move of each hook>` ("Métricas de ganchos").
- The app marks the video done when an mp4 exists. Write the mp4s last, after both checks and the review pass on each.
- Print the full paths of every file.

## The voice

The voice carries the video. The owner of this format tuned it on many takes, and the feedback was always the same:
it must sound alive, with emotion that follows each sentence, and fast. A flat, slow or "AI-sounding" voice ruins
a good video. So:

- **A voice saved by the buyer wins.** Read `workspace/library/full-visual.preferences.md` and
  `workspace/library/full-visual.json` first. If they chose a voice, use it.
- **Otherwise, with an ElevenLabs key, use the house voice.** Copy the `"voice"` block of
  `engine/full-visual/reels/distillation-h1/reel.json` into the new `reel.json`: Snap (`gWaDC0oXAheKoZfljzuI`),
  model `eleven_v3`, speed 1.0, stability 0.5, similarity 0.8, style 0.0. Never `eleven_multilingual_v2` for this
  format: it has no emotion.
- **In Spanish from Spain, the house voice is Tony.** Copy the `"voice"` block and `"language": "es-ES"` of
  `engine/full-visual/reels/virus-cancer/reel.json`: Tony (`851ejYcv2BoNPjrkw93G`), model `eleven_v4`, speed 1.0,
  stability 0.35, similarity 0.7, style 0.0, no audio tags, one take. Tony reads «IA» as two letters: write
  `<phoneme alphabet="ipa" ph="ˈi.a">IA</phoneme>` in `script.v3.txt`, as `reels/ia-humanidad/script.v3.txt` does;
  spelling it out or adding commas makes it worse.
- **Emotion comes from audio tags.** Write `script.v3.txt` next to `script.txt`: the exact same words, plus one
  light v3 tag at the start of each paragraph, chosen by what that paragraph does. `[curious]` on a question,
  `[excited]` on a discovery, `[quickly]` or `[rushed]` on the news, `[emphasized]` on the key line, `[impressed]`
  on the payoff. Keep the energy up: slow tags (`[serious]`, `[ominous]`, `[matter-of-fact]`) made takes slow and
  flat, use one at most. The model is `engine/full-visual/reels/distillation-us/script.v3.txt`.
- **Numbers and money in words** in `script.v3.txt` ("seven hundred", "one million dollars"). v3 swallows digits.
  The caption keeps the digits.
- **One untouched take** of the whole script. Never splice or glue paragraphs. If a part sounds flat, generate the
  whole take again (best of two or three) and keep the most alive one.
- **Then cut the long pauses:** `node ../../scripts/py.mjs scripts/tighten.py <slug> --cap 0.2`. The hook (the
  first paragraph) is never cut, and neither is a gap next to a number.
- Aim for about 3 words a second.
- If ElevenLabs refuses the Snap voice (some plans cannot use library voices), say so, and use a voice from the
  buyer's own ElevenLabs account with the same model and tags.
- Plus: on a free ElevenLabs plan the house voices (Tony, Snap) go through fal.ai, paid per use with no subscription:
  `node scripts/plus/voices.mjs take <slug> --provider fal` says the cost first and spends only with `--yes`, after
  the buyer's yes. Its exact times come from ElevenLabs forced alignment, which the free plan allows.
- **OpenAI or Fish Audio:** no audio tags. Pick a lively, fast voice, and time it with recognition as the
  `full-visual` skill says. Tell the buyer once that ElevenLabs gives the best result for this format.

The bar for the picture and the motion is `.agents/skills/full-visual/references/taste.md`.
