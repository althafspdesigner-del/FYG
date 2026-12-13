// Word timings are the clock of a voice-led video. Visuals are placed on the
// frame a word is spoken, never on a guessed second count, so re-recording the
// voice re-times the whole video without touching scene code.

export type Word = {text: string; startMs: number; endMs: number};

const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

export const makeCues = (words: Word[], fps: number) => {
  const tokens = words.map((w) => norm(w.text));
  const toFrame = (ms: number) => Math.round((ms / 1000) * fps);

  const find = (phrase: string, nth: number) => {
    const needle = phrase.split(/\s+/).map(norm).filter(Boolean);
    let seen = 0;
    for (let i = 0; i <= tokens.length - needle.length; i++) {
      if (needle.every((n, j) => tokens[i + j] === n)) {
        seen++;
        if (seen === nth) return i;
      }
    }
    // Fail loudly: a silently misplaced visual is much harder to spot than a
    // build error after the script changed.
    throw new Error(
      `Cue "${phrase}" (occurrence ${nth}) is not in the word timings. ` +
        `The script probably changed; update the cue or regenerate words.json.`,
    );
  };

  return {
    /** Frame on which `phrase` starts being spoken. `lead` frames earlier so the visual lands with the word. */
    at: (phrase: string, nth = 1, lead = 3) => Math.max(0, toFrame(words[find(phrase, nth)].startMs) - lead),
    /** Frame on which `phrase` has finished being spoken. */
    after: (phrase: string, nth = 1) => {
      const start = find(phrase, nth);
      const last = start + phrase.split(/\s+/).filter(Boolean).length - 1;
      return toFrame(words[last].endMs);
    },
    /** Total frames needed for the voice plus a tail to breathe. */
    total: (tailSeconds = 0.8) => toFrame((words[words.length - 1]?.endMs ?? 0) + tailSeconds * 1000),
  };
};

/** Group words into short caption pages that break on pauses and sentence ends. */
export const paginate = (words: Word[], opts: {maxWords?: number; maxChars?: number; gapMs?: number} = {}) => {
  const {maxWords = 3, maxChars = 18, gapMs = 350} = opts;
  const pages: Word[][] = [];
  let page: Word[] = [];
  for (const w of words) {
    const prev = page[page.length - 1];
    const chars = page.reduce((n, x) => n + x.text.length + 1, 0) + w.text.length;
    const breakBefore =
      page.length > 0 &&
      (page.length >= maxWords ||
        chars > maxChars ||
        w.startMs - prev.endMs > gapMs ||
        /[.!?…]$/.test(prev.text));
    if (breakBefore) {
      pages.push(page);
      page = [];
    }
    page.push(w);
  }
  if (page.length) pages.push(page);
  return pages;
};

/** A stretch of a recording to keep, in seconds. `npm run silences` produces these. */
export type Range = {start: number; end: number};

export const keptSeconds = (keep: Range[]) => keep.reduce((n, k) => n + (k.end - k.start), 0);

// When pauses are cut out of a take, every later word moves earlier. This
// moves word timings from the original recording onto the tightened timeline
// (and drops words that fall in a removed stretch), so the footage only has
// to be transcribed once.
export const tighten = (words: Word[], keep: Range[]): Word[] => {
  const out: Word[] = [];
  let offset = 0;
  for (const k of keep) {
    for (const w of words) {
      const mid = (w.startMs + w.endMs) / 2000;
      if (mid >= k.start && mid < k.end) {
        const shift = (offset - k.start) * 1000;
        out.push({text: w.text, startMs: Math.max(0, Math.round(w.startMs + shift)), endMs: Math.round(w.endMs + shift)});
      }
    }
    offset += k.end - k.start;
  }
  return out;
};
