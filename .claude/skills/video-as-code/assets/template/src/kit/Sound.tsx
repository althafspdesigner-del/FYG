import React from 'react';
import {Sequence, staticFile} from 'remotion';
import {Audio} from '@remotion/media';

export type SfxName = 'whoosh' | 'pop' | 'click' | 'tick' | 'rise' | 'thud';

type SfxProps = {
  name: SfxName;
  /** Frame of the visible action the sound belongs to. */
  at: number;
  volume?: number;
};

// Sound effects come from `npm run sfx` (public/sfx). Put one on a visible
// action — a click, a landing, a camera move — not on every cut. Sounds are
// placed 1 frame early: encoded audio lands about a frame late, and a sound
// that trails its action reads as a mistake while one that leads reads as tight.
export const Sfx: React.FC<SfxProps> = ({name, at, volume = 0.5}) => (
  <Sequence from={Math.max(0, at - 1)} layout="none" name={`sfx:${name}`}>
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
  </Sequence>
);

type MusicProps = {
  /** Path inside public/. */
  src: string;
  /** Linear gain. About 0.28 sits roughly 11 dB under a normal voice track; raise to 0.6–0.8 when there is no voice. */
  volume?: number;
  /** Frames of fade at the start and the end. */
  fade?: number;
  durationInFrames: number;
};

export const Music: React.FC<MusicProps> = ({src, volume = 0.28, fade = 20, durationInFrames}) => (
  <Audio
    src={staticFile(src)}
    loop
    volume={(f) => volume * Math.min(1, f / fade, (durationInFrames - f) / fade)}
  />
);
