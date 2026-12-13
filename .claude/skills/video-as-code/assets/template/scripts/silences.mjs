// List the pauses in a recording, so dead air and false starts can be cut
// from a talking-head take before it is captioned.
//
//   node scripts/silences.mjs public/footage/take1.mp4 [--db -32] [--min 0.45]
//
// Prints JSON: the silences found and the "keep" ranges between them, padded
// so words are not clipped.
import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {args, ensureDir, probe, root} from './_util.mjs';

const a = args();
const input = a._[0];
if (!input) throw new Error('Usage: node scripts/silences.mjs <file> [--db -32] [--min 0.45] [--pad 0.08]');
const db = Number(a.db ?? -32);
const min = Number(a.min ?? 0.45);
const pad = Number(a.pad ?? 0.08);

// The ffmpeg bundled with Remotion has no "null" output, so the analysed
// audio is written to a small scratch file instead.
const scratch = path.join(root, '.qc', 'silences.wav');
ensureDir(path.dirname(scratch));
const r = spawnSync('npx', ['remotion', 'ffmpeg', '-y', '-hide_banner', '-i', input, '-vn', '-af', `silencedetect=noise=${db}dB:d=${min}`, '-ac', '1', '-ar', '8000', '-c:a', 'pcm_s16le', scratch], {cwd: root, encoding: 'utf8'});
const log = (r.stderr ?? '') + (r.stdout ?? '');
const starts = [...log.matchAll(/silence_start: ([\d.]+)/g)].map((m) => Number(m[1]));
const ends = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
if (r.status !== 0 && starts.length === 0) {
  console.error(log.split('\n').slice(-6).join('\n'));
  throw new Error('ffmpeg could not analyse the file. Check that it exists and has an audio track.');
}
const total = probe(input).durationSeconds;
const silences = starts.map((s, i) => ({start: s, end: ends[i] ?? total}));

const keep = [];
let t = 0;
for (const s of silences) {
  if (s.start - t > 0.05) keep.push({start: Math.max(0, t - pad), end: Math.min(total, s.start + pad)});
  t = s.end;
}
if (total - t > 0.05) keep.push({start: Math.max(0, t - pad), end: total});

const round = (x) => Math.round(x * 1000) / 1000;
console.log(
  JSON.stringify(
    {
      durationSeconds: round(total),
      keptSeconds: round(keep.reduce((n, k) => n + k.end - k.start, 0)),
      silences: silences.map((s) => ({start: round(s.start), end: round(s.end)})),
      keep: keep.map((k) => ({start: round(k.start), end: round(k.end)})),
    },
    null,
    1,
  ),
);
