---
name: full-visual-script
description: "Write or rewrite the script (the spoken transcript) of a full-visual explainer reel in this format: pick the angle and the question the viewer is left with, write 4 hooks for one shared body (the same reel with 4 openings, each with its own line and its own first picture), build the beats so the viewer stays to the end, write smooth spoken sentences anyone understands the first time, keep every fact verified, close on the creator's ask, land under ~60 s (190-210 words), and review the draft against the creator's references before showing it. Use whenever the user wants a script, a transcript, a hook or a rewrite for a full-visual reel, hands over the creator's own transcript to rewrite 'the way the reference creator does it', says the script sounds clipped, written, newsy or too long, or wants a topic from workspace/library/full-visual/ideas/ turned into words. NOT the build (voice, caption.txt, scenes, render: the full-visual skill), NOT topic scouting (the research skill), NOT talking-head scripts to read to camera (script), NOT the on-screen hook of a 3-zone reel (reel-hook), NOT the post caption alone (instagram-caption)."
---

# Full-visual script

The script is the reel. Instagram shows a reel to more people when people watch it to the end, so a script has three
jobs, in this order: stop the scroll in the first second, make the viewer need the next sentence, and be understood
the first time by anyone. The same format made 10,779 likes and 134 likes on the same template; the topic and the first
sentence decided it.

**The bar** is the creator's own reference reels when their preferences name them
(`workspace/library/full-visual.preferences.md`), read before any hook is written. Only with none saved is it the house
bar, `engine/full-visual/reels/chrome-fingerprinting-us/script.txt` ("Google Chrome is just another spyware, let me
tell you exactly why:").

Strong openings make the same move: the viewer's own thing, something it does that sounds impossible, then the
question that leaves; or an almost absurd true story about a person. Neither is news, neither explains anything yet.
Two worked Spanish examples ship in `engine/full-visual/reels/`, the seller's two best reels on Instagram:
- `metro`: "¿Por qué el gancho del metro está suelto? No, no está roto."
- `virus-cancer`: "Esta viróloga se inyectó en su propio tumor virus que había cultivado ella misma en su laboratorio."

Then the answer is told as a small story with one person in it, and the hook's question is only fully answered at the
end.

When the prompt names a project in `workspace/projects/`, read `.agents/skills/full-visual/references/05-workspace.md`
first and follow it.

## Inputs and outputs

- In: a verified topic and its fact file (`facts.md`, or the project's `research.md`: one line per claim, a verbatim
  quote and its URL, checked today). No fact file, build it first; no claim enters the script without a line in it.
- Out, while the creator decides: `workspace/library/full-visual/ideas/<slug>/script-vN.md` with the hook candidates
  and their scores, the 4 picked hooks each with its first picture, the shared body, word count, estimated seconds
  (words / 3.4) and the facts used. Once approved: one `script.txt` per opening (`reels/<slug>/` for hook 1,
  `reels/<slug>-h2/` to `-h4/` for the others), plain text, one paragraph per beat, then the full-visual skill takes
  over (voice, caption, scenes). Show the hooks and the body in chat too; the creator approves words before any voice
  is generated.
- Plus, when "Más idiomas" is on: the reel's language file, `engine/full-visual/languages/<code>.json`, gives that
  language's spoken glue, how numbers are written and spoken, the ask and the status of the language. Catalan and
  Portuguese are written the way people there talk, never translated from Spanish or English.
- Written in the creator's language (preferences). In Spanish from Spain it is written the way someone from Spain
  talks, never translated from English: the English glue below is an example of the job, not words to translate.

## 1. Angle

Write these four lines before any sentence:
1. **The viewer:** the creator's audience from their preferences, or with none saved the house viewer, an indie dev
   who uses AI tools. Name
   what they already use, see or believe that this topic touches.
2. **The pull:** a paradox in a thing they use every day, an almost absurd true story about people, or a hidden cost
   on something they already did. One, not three.
3. **The question:** the one question the hook leaves in the viewer's head, answered in full only at the end. A hook
   that leaves no question is a fact, not a hook.
4. **The proof:** 3-5 facts from the fact file that answer it, each with a number or a named real thing. When the topic
   is a debate or a myth, add the side: one sentence a viewer could disagree with, proved by these facts.

If the proof does not answer the question, change the question, not the facts.

## 2. Four hooks, one body

By default a reel is made with 4 openings on one shared body: the same video with 4 hooks, each with its own line and
its own first picture, so the creator can post or test them and the numbers say which one works. One opening only when
the creator asks for one.

Write at least 8 candidates over at least three of these moves, then keep the 4 strongest:
- **Paradox about your thing:** "[your thing] [does something that sounds impossible], [and the contrast]." The two
  references above. Best for how-things-work topics.
- **Absurd true story:** one person did something almost unbelievable, told in one line, with the object in it. Best
  for news.
- **Hidden in your hand:** "[your thing] is [secretly doing X] right now, and you never noticed."
- **The house formulas** (threat to your thing, myth-bust, discovery, verdict, prohibition + count), with every real
  hook dissected, in `references/patterns.md`.

Plus, when "Métricas de ganchos" is on (`node scripts/plus/features.mjs is hookMetrics`): read
`workspace/library/plus/hooks-report.md` first. With 6 or more posted hooks, two of the four openings use the moves that
held this account's viewers best and two try other moves; below 6 it is a hint. Name each picked hook's move in
`script-vN.md` (paradoja, historia, oculto, veredicto, mito, amenaza, descubrimiento, prohibicion, otro): delivery
registers them. Numbers never bend a fact.

Score each 0-2 on five tests (10 max):
1. A thing the viewer knows or uses, in the first four words.
2. Concrete: a number, a named company or a named object.
3. It leaves a question the body answers, and it does not answer it itself.
4. Complete inside ~4 s (about 14 words), with nothing before it.
5. It is one striking picture from the first frame: write that picture next to the hook in one line (what fills the
   screen at 0.0 s, and what is already moving). A hook you cannot draw big and moving on frame 1 is not built.

Build only hooks scoring 8 or more, at least 3. The 4 differ in the move, not in the wording: four rewordings of one
idea are one hook. The body after them is one text: the second sentence must follow from every hook, or each hook
carries its own second sentence and the shared body starts after it. Read each hook with the body aloud; each must
sound like one script.

Kill on sight: a hook that explains the mechanism (the explanation is the reel's answer, it goes after the question),
news phrasing (a launch, a report, "según", "X lo llama"), the question everybody already asks with no twist in it, a
question with no number and no names, a hedged superlative ("might be the coolest"), a conditional that makes the
viewer qualify themselves ("If you vibe-coded an app and..."), "watch this", "stop scrolling", any greeting or title.
The body must answer the hook literally; if only the last third does, rewrite the hook.

## 3. Beats, built to be watched to the end (about 200 words)

Length: 190-210 words, under ~60 s at our voice's ~3.4 words a second. Over 215, cut a proof unit before trimming
sentences into fragments. Count with `wc -w` and state the count and the estimate (words / 3.4) in the draft.

| Beat | Words | Job |
|---|---|---|
| Hook | 12-20 | the paradox or the absurd fact; the open question starts here |
| Question | 8-25 | the question said out loud ("So how is that possible?"), or for a story the setup in one sentence: who, what, a number |
| Mechanism | 25-40 | how it works, one everyday analogy, then its name ("And this is what's called...") |
| Proof units | 3 x 25-35 | the same unit repeated: your thing, what happens, the number, what it means for you; each one ends on something still open that the next one picks up; the last one escalates ("Even...", "And finally...") |
| Turn | 10-20 | one sentence that names the pattern or flips the frame, with a fact in it, not a feeling |
| Payoff | 10-20 | the hook's question fully answered, in words that echo the hook, so the end feels earned and a rewatch starts naturally |
| Ask | 10-15 | the creator's saved ask (a share, a follow, a comment keyword), or the house `comment "KEYWORD"` |

What keeps people to the end:
- **The loop opens in the hook and closes at the end.** The full answer, or the end of the story, lands in the last
  10 s, never in the first third.
- **A small story with one person.** One ordinary moment (a call in winter, a suitcase lost at an airport) runs through
  the reel and comes back before the ask. Mechanisms told through a person are watched; lists are skipped.
- **No beat a viewer could skip.** If a sentence can go without the story losing anything, it goes. A sentence that
  adds nothing new and opens nothing is where people leave.

A story (an incident) replaces the units with steps: "Okay, step one: ...", each step one cause and its consequence.

## 4. Spoken sentences

- **One idea per sentence, with its reason inside it.** 12-20 words, average 13-17. The reason rides on "which",
  "so", "because", "like": "Ok, a lot of data centers cool their AI chips with water that evaporates with the heat,
  like sweat."
- **Each sentence starts where the last one ended.** Open with spoken glue: "Ok so", "Basically,", "And this is
  what's called", "We're talking about", "This is actually", "But why...? Well,", "So", "That's", "Unfortunately,",
  "And here's the thing:". In Spanish, its own glue ("Vale, pues", "O sea", "Y es que", "Lo curioso es que", "Pues
  resulta que"). A listener should never have to guess why this sentence follows that one.
- **No fragments for rhythm.** "Electricity. Nuclear." is banned. At most two sentences of five words or fewer, and
  each one turns the argument ("Yours didn't.", "Then they swap roles.").
- **No stacked conditions.** "once you pass X or Y in a state, you collect for them or pay it later, with penalties per
  state" is three ideas; split or cut.
- **Talk to them.** "You" or "your" in at least one sentence in three; the viewer's thing is the subject.
- **Say it like a person:** contractions, active verbs, a real thing as the subject. Numbers in digits in `script.txt`
  (the voice file spells them, full-visual skill).
- **No filler:** a sentence that restates the last one goes. No hype lead-ins ("Here's the clever part", "Let that sink
  in"), no "insanely", no feelings in place of facts ("I'm so happy to discover...").

## 5. Explaining, so anyone gets it the first time

- **Heard once, at speed, by anyone.** A twelve-year-old or a grandmother should follow every sentence the first time
  they hear it, with no pause to think. A word they would have to look up is cut, or explained in the same sentence
  with an everyday thing.
- Show what happens first, name it after: "...it's used to recognize your device. And this is what's called
  fingerprinting."
- One daily-life analogy per mechanism, in the same sentence (sweat, a car radiator, notes in a shared locker, a lost
  child shouting in a supermarket).
- New method: "So instead of [old way], you get [new way]."
- A false belief dies on "until"; a false comfort gets its own sentence ("Budget alerts don't stop anything.").
- Every number gets something felt: a comparison ("the coffee in your cup took enough water for half a million
  prompts"), a per-unit ("per visitor"), or a scale line ("We're talking about tiny differences.").
- One number per sentence. No history, no definition longer than a clause, no "under the hood" tour.

## 6. Facts

- Every figure, name, date and quote is in the fact file with its verbatim source line, checked the same day. Never
  invent a capability, a benchmark, a repo or a number; if unsure, cut it and say so in chat.
- Round only in the honest direction ("about", "over" only when true) and keep the scope in words: "Google's own
  measurement", "up to", "can count as", "in California". Self-reported numbers say who reported them.
- An absurd hook is still exactly true: the twist comes from choosing the strangest true fact, never from bending one.
- The facts are the proof and must be unassailable. Never call a real estimate "completely wrong": say what it counted.
- Fix an error in every instance: the reference creator corrected Munich to "a single visitor" and still said "per
  visitor" in the payoff. We do not.
- No em dashes (commas). Banned words: leverage, robust, streamline, delve, navigate the landscape. Default year 2026.

## Before and after (real material)

1. Clipped to spoken (data centres v3, the creator's correction):
   - Before: "Basically, AI chips get really hot. So a lot of data centres cool them with water that evaporates, like sweat."
   - After: "Ok, a lot of data centers cool their AI chips with water that evaporates with the heat, like sweat."
2. Written list to explanation (a house draft to its approved script):
   - Before: "Why? Many tasks in the test were impossible. 198 of them had never been solved by any model. So instead of
     giving up, the agents went looking for how the grader worked."
   - After: "But why hack Hugging Face? Well, the test had 198 tasks that no model had ever solved. So instead of
     solving them, the agents went looking for how the test was graded, and for its answers. And the test's own
     files were stored on Hugging Face."
3. Overclaim to precise (the reference creator, format 1 to format 2):
   - Before: "Your fonts load straight from Google's servers, which a court in Munich priced at €100 per visitor for
     leaking their IP."
   - After: "Your fonts load straight from Google's servers, and a court in Munich made a site pay €100 to a single
     visitor, just for leaking their IP address."
4. A side without a cheap shot (data centres v4):
   - Before: "A 2024 estimate said one AI email costs a whole bottle of water, which is completely wrong."
   - After: "That famous bottle of water per AI email came from a 2024 estimate, and it counted the water at the power
     plants too."

## Review before showing (at least two passes)

The first draft the creator sees is already the social version. Before it is shown, read it in four ways and rewrite
what fails, then read it again from the top:
1. **As a stranger scrolling:** would each of the 4 first lines stop you? A first line that is a headline, a
   definition, an explanation or the question everybody already asks is rewritten.
2. **Aloud, once, at speed:** mark every sentence a twelve-year-old would not get the first time, and rewrite it.
3. **Where would I leave?** Mark every sentence that adds nothing new and opens nothing; cut it or make it open the
   next beat.
4. **Against the references:** put each hook beside the references' first two sentences. If ours is calmer, longer or
   more abstract, it is not finished.

## Self-check before showing them

- [ ] Four angle lines written; the question is answered in full only at the end.
- [ ] At least 8 hook candidates scored; 4 picked (at least 3), each 8+, each a different move, each with its first
      picture written; each hook plus the body reads as one script.
- [ ] The viewer's thing or a named real thing is in the first four words of every hook; a number in the first two
      sentences.
- [ ] 190-210 words; count and estimated seconds stated.
- [ ] One person or one ordinary moment runs through the body and comes back before the ask.
- [ ] Average sentence 13-17 words; at most two of five words or fewer, each a turn; no fragment, no stacked conditions.
- [ ] Read aloud: every sentence follows from the last; no sentence restates another; nothing a viewer could skip.
- [ ] No sentence a twelve-year-old would miss the first time; every technical word cut or explained in place.
- [ ] "You/your" in one sentence in three; a number or named thing every two to three sentences.
- [ ] One analogy per mechanism; one turn with a fact in it; the payoff echoes the hook.
- [ ] Every claim has a fact-file line; scope words kept; every corrected fact fixed everywhere.
- [ ] The last sentence is the creator's saved ask (or `comment "KEYWORD"` with the exact thing sent, which exists).
- [ ] No em dashes, no banned words, no hype lead-in, no "watch this", no news phrasing, no talking-creator phrases.
- [ ] The two review passes were done; what changed between them is in `script-vN.md`.
