// Tile frames of a video into one labelled image, so the whole piece (or a
// few frames around one moment) can be reviewed at a glance.
//
//   npm run sheet -- <VideoId>                       12 frames across the whole video
//   npm run sheet -- <VideoId> --count 24 --cols 8   denser overview
//   npm run sheet -- <VideoId> --from 120 --to 150   every moment of one transition
//   npm run sheet -- <VideoId> --frames 0,15,30,45   exact frames
//   npm run sheet -- <VideoId> --guides              shade what platform UI covers
//   npm run sheet -- <VideoId> --tile 540            bigger tiles, to check small text
//
// Output: .qc/<VideoId>/sheet[-suffix].png
import path from 'node:path';
import {args, ensureDir, root, run} from './_util.mjs';

const a = args();
const id = a._[0];
if (!id) throw new Error('Usage: npm run sheet -- <VideoId> [--count 12] [--from F] [--to F] [--frames a,b,c] [--cols 6] [--tile px] [--guides] [--name suffix]');

const num = (v) => (v === undefined ? null : Number(v));
const props = {
  id,
  frames: a.frames ? String(a.frames).split(',').map(Number) : null,
  count: Number(a.count ?? 12),
  from: num(a.from),
  to: num(a.to),
  cols: Number(a.cols ?? 6),
  tile: num(a.tile),
  guides: Boolean(a.guides),
};

const dir = path.join(root, '.qc', id);
ensureDir(dir);
const out = path.join(dir, `sheet${a.name ? `-${a.name}` : ''}.png`);
run('npx', ['remotion', 'still', 'src/index.ts', 'Sheet', out, `--props=${JSON.stringify(props)}`, '--log=error']);
console.log(path.relative(root, out));
