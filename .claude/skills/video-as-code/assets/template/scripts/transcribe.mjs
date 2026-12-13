// Get word timings out of recorded speech (talking-head footage or a
// voiceover the user recorded themselves).
//
//   node scripts/transcribe.mjs public/footage/take1.mp4 --out src/videos/talking-head/words.json
//
// Uses OPENAI_API_KEY when it is set (fast, no setup). Otherwise it runs
// whisper.cpp locally through @remotion/install-whisper-cpp, which downloads
// the program and a model on first use (needs network access to GitHub and
// Hugging Face, and a C++ toolchain on Linux/macOS).
//
// Always read the transcript afterwards: fix misheard names and numbers by
// editing the "text" fields, never the times.
import fs from 'node:fs';
import path from 'node:path';
import {args, ensureDir, ffmpeg, root} from './_util.mjs';

const a = args();
const input = a._[0];
if (!input || !a.out) throw new Error('Usage: node scripts/transcribe.mjs <audio-or-video> --out <words.json> [--model medium.en] [--language en]');

const tmp = path.join(root, '.qc', 'transcribe');
ensureDir(tmp);
let words;
let source;

if (process.env.OPENAI_API_KEY) {
  // Compress to mono speech-quality audio so long takes stay under the upload limit.
  const audio = path.join(tmp, 'audio.mp3');
  ffmpeg(['-y', '-v', 'error', '-i', input, '-vn', '-ac', '1', '-ar', '16000', '-b:a', '48k', audio], {capture: true});
  const form = new FormData();
  form.append('file', new Blob([fs.readFileSync(audio)]), 'audio.mp3');
  form.append('model', 'whisper-1');
  form.append('response_format', 'verbose_json');
  form.append('timestamp_granularities[]', 'word');
  if (a.language) form.append('language', a.language);
  const res = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: {authorization: `Bearer ${process.env.OPENAI_API_KEY}`},
    body: form,
  });
  if (!res.ok) throw new Error(`Transcription failed: ${res.status} ${(await res.text()).slice(0, 400)}`);
  const j = await res.json();
  words = j.words.map((w) => ({text: w.word.trim(), startMs: Math.round(w.start * 1000), endMs: Math.round(w.end * 1000)}));
  source = 'openai';
} else {
  let whisper;
  try {
    whisper = await import('@remotion/install-whisper-cpp');
  } catch {
    console.error('No OPENAI_API_KEY is set and @remotion/install-whisper-cpp is not installed.');
    console.error('Either set the key, or run:  npx remotion add @remotion/install-whisper-cpp   and try again.');
    process.exit(2);
  }
  const to = path.join(root, '.whisper');
  const model = a.model ?? 'medium.en';
  const wav = path.join(tmp, 'audio.wav');
  // whisper.cpp only accepts 16 kHz 16-bit mono WAV.
  ffmpeg(['-y', '-v', 'error', '-i', input, '-vn', '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', wav], {capture: true});
  await whisper.installWhisperCpp({to, version: '1.5.5'});
  await whisper.downloadWhisperModel({model, folder: to});
  const result = await whisper.transcribe({inputPath: wav, whisperPath: to, whisperCppVersion: '1.5.5', model, tokenLevelTimestamps: true, splitOnWord: true});
  const {captions} = whisper.toCaptions({whisperCppOutput: result});
  words = captions.map((c) => ({text: c.text.trim(), startMs: Math.round(c.startMs), endMs: Math.round(c.endMs)})).filter((w) => w.text);
  source = `whisper.cpp ${model}`;
}

ensureDir(path.dirname(path.resolve(root, a.out)));
fs.writeFileSync(path.resolve(root, a.out), JSON.stringify({source, words}, null, 1));
console.log(`${words.length} words, ${(words.at(-1).endMs / 1000).toFixed(1)} s → ${a.out}`);
console.log('\nTranscript (check names and numbers):\n' + words.map((w) => w.text).join(' '));
