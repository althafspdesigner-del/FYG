// Turn a script into estimated word timings, so a voice-led video can be
// built and reviewed before any voice exists. Replace the result with real
// timings (voice.mjs or transcribe.mjs) before the final render: the cue
// names stay valid, only the frames move.
//
//   node scripts/words-estimate.mjs src/videos/explainer/script.txt [--wpm 165]
import fs from 'node:fs';
import path from 'node:path';
import {args} from './_util.mjs';

const a = args();
const file = a._[0];
if (!file) throw new Error('Usage: node scripts/words-estimate.mjs <script.txt> [--wpm 165]');
const wpm = Number(a.wpm ?? 165);
const msPerSyllable = 60000 / (wpm * 1.45);

const syllables = (w) => Math.max(1, (w.toLowerCase().replace(/[^a-z]/g, '').match(/[aeiouy]+/g) ?? []).length);

const text = fs.readFileSync(file, 'utf8').replace(/^\s*#.*$/gm, '');
const words = [];
let t = 250;
for (const raw of text.split(/\s+/).filter(Boolean)) {
  const dur = Math.max(140, syllables(raw) * msPerSyllable);
  words.push({text: raw, startMs: Math.round(t), endMs: Math.round(t + dur * 0.92)});
  t += dur;
  if (/[.!?…]$/.test(raw)) t += 320;
  else if (/[,;:—–]$/.test(raw)) t += 150;
}

const out = path.join(path.dirname(file), 'words.json');
fs.writeFileSync(out, JSON.stringify({source: 'estimate', wpm, words}, null, 1));
console.log(`${words.length} words, ${(t / 1000).toFixed(1)} s (estimated at ${wpm} wpm) → ${out}`);
