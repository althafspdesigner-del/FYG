// Synthesise a small set of sound effects from scratch, so a video can have
// sound design without downloading or licensing anything. Pure JavaScript:
// no ffmpeg filters or network needed.
//
//   npm run sfx        → public/sfx/{whoosh,pop,click,tick,rise,thud}.wav
import fs from 'node:fs';
import path from 'node:path';
import {ensureDir, root} from './_util.mjs';

const RATE = 48000;
const dir = path.join(root, 'public', 'sfx');
ensureDir(dir);

// Deterministic noise, so the files are identical on every machine.
let seed = 1234567;
const noise = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2147483648 - 1;
};

const write = (name, seconds, fn, gain = 0.8) => {
  const n = Math.round(seconds * RATE);
  const samples = new Float32Array(n);
  let peak = 0;
  const state = {};
  for (let i = 0; i < n; i++) {
    samples[i] = fn(i / RATE, i / n, state);
    peak = Math.max(peak, Math.abs(samples[i]));
  }
  const k = peak > 0 ? gain / peak : 0;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + n * 4, 4);
  buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(RATE, 24);
  buf.writeUInt32LE(RATE * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    // 2 ms fades at both ends so no file starts or ends with a click.
    const edge = Math.min(1, i / (RATE * 0.002), (n - 1 - i) / (RATE * 0.002));
    const v = Math.round(Math.max(-1, Math.min(1, samples[i] * k * edge)) * 32767);
    buf.writeInt16LE(v, 44 + i * 4);
    buf.writeInt16LE(v, 46 + i * 4);
  }
  fs.writeFileSync(path.join(dir, `${name}.wav`), buf);
};

const TAU = Math.PI * 2;

// Band-passed noise with the band sweeping upward: transitions and camera moves.
write('whoosh', 0.5, (t, u, s) => {
  const f = 400 + 2600 * u * u;
  const w = (TAU * f) / RATE;
  const q = 2.2;
  s.lp = (s.lp ?? 0) + w * (s.bp ?? 0);
  const hp = noise() - s.lp - (s.bp ?? 0) / q;
  s.bp = (s.bp ?? 0) + w * hp;
  return s.bp * Math.sin(Math.PI * u) ** 1.6;
}, 0.7);

// Short blip that drops in pitch: an element popping in.
write('pop', 0.16, (t) => Math.sin(TAU * (420 * t + (900 / 45) * (1 - Math.exp(-t * 45)))) * Math.exp(-t * 30), 0.8);

// Very short high noise burst: cursor clicks, keystrokes.
write('click', 0.04, (t, u, s) => {
  const x = noise();
  const hp = x - (s.prev ?? 0);
  s.prev = x;
  return hp * Math.exp(-t * 220);
}, 0.6);

// Soft high tick: counters and list items.
write('tick', 0.07, (t) => Math.sin(TAU * 1900 * t) * Math.exp(-t * 95), 0.5);

// Rising tone with a fifth above it: build-up into a reveal.
write('rise', 1.0, (t, u) => {
  const phase = TAU * (170 * t + 130 * t * t);
  return (Math.sin(phase) + 0.4 * Math.sin(phase * 1.5)) * Math.min(1, u * 5) * (u > 0.92 ? (1 - u) / 0.08 : 1);
}, 0.45);

// Low hit that drops in pitch: a big number or title landing.
write('thud', 0.5, (t) => Math.sin(TAU * (52 * t + (95 / 28) * (1 - Math.exp(-t * 28)))) * Math.exp(-t * 9), 0.9);

console.log(`6 effects → ${path.relative(root, dir)}`);
