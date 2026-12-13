// Final render: MP4, a cover image, and a check that the file is what was asked for.
//
//   npm run render -- <CompositionId> [--out out/name.mp4] [--cover-frame 45] [--crf 18]
import path from 'node:path';
import {args, ensureDir, probe, root, run} from './_util.mjs';

const a = args();
const id = a._[0];
if (!id) throw new Error('Usage: npm run render -- <CompositionId> [--out out/name.mp4] [--cover-frame N] [--crf 18]');
const out = path.resolve(root, a.out ?? `out/${id}.mp4`);
ensureDir(path.dirname(out));

run('npx', ['remotion', 'render', 'src/index.ts', id, out, '--codec=h264', `--crf=${a.crf ?? 18}`, '--pixel-format=yuv420p', '--log=info']);

const cover = out.replace(/\.mp4$/, '-cover.png');
run('npx', ['remotion', 'still', 'src/index.ts', id, cover, `--frame=${a['cover-frame'] ?? 45}`, '--log=error']);

const info = probe(out);
console.log(JSON.stringify({video: path.relative(root, out), cover: path.relative(root, cover), ...info}, null, 2));
if (!info.audioCodec) console.log('Note: the file has no audio track.');
