// Generate the voice for a script AND the timing of every word.
//
//   node scripts/voice.mjs src/videos/explainer/script.txt --out explainer
//
// Writes public/<out>/voice.mp3 and words.json next to the script.
// Needs one of these environment variables (the user's own account):
//   ELEVENLABS_API_KEY  (+ optional ELEVENLABS_VOICE_ID, ELEVENLABS_MODEL)
//   OPENAI_API_KEY      (+ optional OPENAI_TTS_VOICE) — speech, then a
//                       transcription pass to recover word timings
// With neither set it stops and says so; use words-estimate.mjs to keep
// working on visuals in the meantime.
import fs from 'node:fs';
import path from 'node:path';
import {args, ensureDir, root} from './_util.mjs';

const a = args();
const file = a._[0];
if (!file || !a.out) throw new Error('Usage: node scripts/voice.mjs <script.txt> --out <folder-in-public>');
const text = fs
  .readFileSync(file, 'utf8')
  .replace(/^\s*#.*$/gm, '')
  .replace(/\s+/g, ' ')
  .trim();
const outDir = path.join(root, 'public', a.out);
ensureDir(outDir);
const mp3 = path.join(outDir, 'voice.mp3');
const wordsFile = path.join(path.dirname(file), 'words.json');

const ok = async (res, what) => {
  if (!res.ok) throw new Error(`${what} failed: ${res.status} ${(await res.text()).slice(0, 400)}`);
  return res;
};

/** Collapse per-character timings into per-word timings. */
const wordsFromCharacters = (chars, starts, ends) => {
  const words = [];
  let cur = null;
  chars.forEach((ch, i) => {
    if (/\s/.test(ch)) {
      if (cur) words.push(cur);
      cur = null;
    } else if (cur) {
      cur.text += ch;
      cur.endMs = Math.round(ends[i] * 1000);
    } else {
      cur = {text: ch, startMs: Math.round(starts[i] * 1000), endMs: Math.round(ends[i] * 1000)};
    }
  });
  if (cur) words.push(cur);
  return words;
};

let words;
let source;

if (process.env.ELEVENLABS_API_KEY) {
  const voice = process.env.ELEVENLABS_VOICE_ID ?? 'JBFqnCBsd6RMkjVDRZzb';
  const res = await ok(
    await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}/with-timestamps?output_format=mp3_44100_128`, {
      method: 'POST',
      headers: {'xi-api-key': process.env.ELEVENLABS_API_KEY, 'content-type': 'application/json'},
      body: JSON.stringify({text, model_id: process.env.ELEVENLABS_MODEL ?? 'eleven_multilingual_v2'}),
    }),
    'ElevenLabs speech',
  );
  const j = await res.json();
  fs.writeFileSync(mp3, Buffer.from(j.audio_base64, 'base64'));
  const al = j.alignment ?? j.normalized_alignment;
  words = wordsFromCharacters(al.characters, al.character_start_times_seconds, al.character_end_times_seconds);
  source = 'elevenlabs';
} else if (process.env.OPENAI_API_KEY) {
  const auth = {authorization: `Bearer ${process.env.OPENAI_API_KEY}`};
  const speech = await ok(
    await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: {...auth, 'content-type': 'application/json'},
      body: JSON.stringify({model: process.env.OPENAI_TTS_MODEL ?? 'gpt-4o-mini-tts', voice: process.env.OPENAI_TTS_VOICE ?? 'alloy', input: text, response_format: 'mp3'}),
    }),
    'OpenAI speech',
  );
  fs.writeFileSync(mp3, Buffer.from(await speech.arrayBuffer()));
  const form = new FormData();
  form.append('file', new Blob([fs.readFileSync(mp3)]), 'voice.mp3');
  form.append('model', 'whisper-1');
  form.append('response_format', 'verbose_json');
  form.append('timestamp_granularities[]', 'word');
  form.append('prompt', text.slice(0, 800));
  const tr = await (await ok(await fetch('https://api.openai.com/v1/audio/transcriptions', {method: 'POST', headers: auth, body: form}), 'OpenAI transcription')).json();
  words = tr.words.map((w) => ({text: w.word.trim(), startMs: Math.round(w.start * 1000), endMs: Math.round(w.end * 1000)}));
  source = 'openai';
} else {
  console.error('No ELEVENLABS_API_KEY or OPENAI_API_KEY is set, so no voice was generated.');
  console.error('Keep building against estimated timings:  node scripts/words-estimate.mjs ' + file);
  process.exit(2);
}

fs.writeFileSync(wordsFile, JSON.stringify({source, words}, null, 1));
console.log(`${words.length} words, ${(words.at(-1).endMs / 1000).toFixed(1)} s → ${path.relative(root, mp3)} and ${path.relative(root, wordsFile)}`);
