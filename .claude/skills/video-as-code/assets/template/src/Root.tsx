import React from 'react';
import {Composition} from 'remotion';
import {makeSheet, makeSheetMetadata, sheetDefaults, type VideoEntry} from './qc/Sheet';
import {FORMATS, FPS} from './theme';
import {Explainer, explainerDuration} from './videos/explainer/Explainer';
import {Montage, montageDuration} from './videos/montage/Montage';
import {ProductDemo, PRODUCT_DEMO_FRAMES} from './videos/product-demo/ProductDemo';
import {TalkingHead, talkingHeadDuration} from './videos/talking-head/TalkingHead';

// One entry per deliverable. Delete the examples you are not using once the
// real video exists; until then they are the reference for how each format
// is put together.
const videos: VideoEntry[] = [
  {id: 'Explainer', component: Explainer, fps: FPS, ...FORMATS.vertical, durationInFrames: explainerDuration(FPS)},
  {id: 'ProductDemo', component: ProductDemo, fps: FPS, ...FORMATS.landscape, durationInFrames: PRODUCT_DEMO_FRAMES},
  {id: 'TalkingHead', component: TalkingHead, fps: FPS, ...FORMATS.vertical, durationInFrames: talkingHeadDuration(FPS)},
  {id: 'Montage', component: Montage, fps: FPS, ...FORMATS.vertical, durationInFrames: montageDuration(FPS)},
];

const Sheet = makeSheet(videos);

export const Root: React.FC = () => (
  <>
    {videos.map((v) => (
      <Composition key={v.id} {...v} />
    ))}
    {/* Review sheet used by `npm run sheet`. Not a deliverable. */}
    <Composition
      id="Sheet"
      component={Sheet}
      width={1000}
      height={1000}
      fps={30}
      durationInFrames={1}
      defaultProps={{...sheetDefaults, id: videos[0].id}}
      calculateMetadata={makeSheetMetadata(videos)}
    />
  </>
);
