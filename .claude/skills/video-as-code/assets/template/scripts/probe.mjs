// Print duration, size and frame rate of a media file as JSON.
//   npm run probe -- public/footage/take1.mp4
import {args, probe} from './_util.mjs';

const file = args()._[0];
if (!file) throw new Error('Usage: npm run probe -- <file>');
console.log(JSON.stringify(probe(file), null, 2));
