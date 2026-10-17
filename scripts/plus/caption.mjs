// caption.mjs: caption.txt read the way engine/full-visual/scripts/align.py reads it, for the Plus scripts that need
// a reel's scenes and words without its voice (scenes.json validation, subtitles, the demo reel). Imported only.
// Keep it in step with align.py parse(): a scene line "== id | ground: dark", one block per line, *key*, " / ",
// an emoji token before a word, @top / @bottom, # comments.

/** the engine's own word key (timeline.ts norm): accents folded, case and punctuation dropped */
export const norm = (s) => String(s).normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9$€%]/g, '');

const isEmoji = (tok) => !/[\p{L}\p{N}_$€%]/u.test(tok);

export function parseCaption(text) {
  const scenes = [], blocks = [], words = [];
  let slot = 'top';
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    if (line.startsWith('==')) {
      const head = line.slice(2).split('|').map((p) => p.trim());
      const g = head.slice(1).find((p) => p.startsWith('ground'));
      scenes.push({ id: head[0], ground: g ? g.split(':')[1].trim() : 'dark', firstWord: words.length });
      slot = 'top';
      continue;
    }
    if (line === '@top' || line === '@bottom') { slot = line.slice(1); continue; }
    if (!scenes.length) throw Error("caption.txt: the first line must open a scene, e.g. '== hook | ground: dark'");
    const idx = [];
    let emoji = null, br;
    for (const tok of line.split(/\s+/)) {
      if (tok === '/') { br = words.length; continue; }
      const bare = tok.replace(/^\*+|\*+$/g, '');
      if (isEmoji(bare)) { emoji = bare; continue; }
      words.push({ w: bare, key: tok.startsWith('*') && tok.endsWith('*'), emoji });
      idx.push(words.length - 1);
      emoji = null;
    }
    blocks.push({ words: idx, slot, scene: scenes.length - 1, ...(br !== undefined ? { br } : {}) });
  }
  return { scenes, blocks, words };
}

/** the words of each scene, as the engine's cue() searches them */
export function wordsByScene(parsed) {
  const out = {};
  parsed.scenes.forEach((s, i) => {
    const end = i + 1 < parsed.scenes.length ? parsed.scenes[i + 1].firstWord : parsed.words.length;
    out[s.id] = parsed.words.slice(s.firstWord, end).map((w) => w.w);
  });
  return out;
}

/** does "word" or "word#2" exist in these words, the way cue() would find it */
export function cueExists(ref, words) {
  const [tok, n] = String(ref).split('#');
  const key = norm(tok);
  if (!key) return false;
  return words.filter((w) => norm(w) === key).length >= (n ? parseInt(n, 10) : 1);
}
