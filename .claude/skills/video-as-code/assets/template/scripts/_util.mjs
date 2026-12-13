import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

export const run = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, {cwd: root, stdio: opts.capture ? 'pipe' : 'inherit', encoding: 'utf8'});
  if (r.status !== 0) {
    if (opts.capture) process.stderr.write((r.stdout ?? '') + (r.stderr ?? ''));
    throw new Error(`${cmd} ${args.slice(0, 3).join(' ')} … exited with ${r.status}`);
  }
  return r.stdout ?? '';
};

// Remotion ships its own ffmpeg and ffprobe, so nothing extra has to be installed.
export const ffmpeg = (args, opts) => run('npx', ['remotion', 'ffmpeg', ...args], opts);
export const ffprobe = (args) => run('npx', ['remotion', 'ffprobe', ...args], {capture: true});

export const probe = (file) => {
  const out = ffprobe(['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,codec_name,width,height,r_frame_rate', '-of', 'json', file]);
  const j = JSON.parse(out.slice(out.indexOf('{')));
  const v = j.streams.find((s) => s.codec_type === 'video');
  const a = j.streams.find((s) => s.codec_type === 'audio');
  const [n, d] = (v?.r_frame_rate ?? '0/1').split('/').map(Number);
  return {
    durationSeconds: Number(j.format.duration),
    width: v?.width,
    height: v?.height,
    fps: d ? n / d : undefined,
    videoCodec: v?.codec_name,
    audioCodec: a?.codec_name,
  };
};

export const args = () => {
  const out = {_: []};
  const a = process.argv.slice(2);
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith('--')) {
      const [k, v] = a[i].slice(2).split('=');
      out[k] = v ?? (a[i + 1] && !a[i + 1].startsWith('--') ? a[++i] : true);
    } else out._.push(a[i]);
  }
  return out;
};

export const ensureDir = (p) => fs.mkdirSync(p, {recursive: true});
