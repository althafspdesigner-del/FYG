import React from 'react';
import {Sequence, staticFile, useVideoConfig} from 'remotion';
import {Video} from '@remotion/media';
import type {Range} from '../cues';

type Props = {
  /** Path inside public/. */
  src: string;
  /** Ranges of the recording to play back to back. Omit to play it straight through. */
  keep?: Range[] | null;
  volume?: number;
  style?: React.CSSProperties;
};

// Plays a recording with its pauses removed, without re-encoding the file:
// each kept range becomes its own back-to-back segment. Cut boundaries are
// rounded from the running total, so rounding never accumulates into drift
// between picture and captions.
export const Footage: React.FC<Props> = ({src, keep, volume = 1, style}) => {
  const {fps} = useVideoConfig();
  const css: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover', ...style};
  if (!keep?.length) {
    return <Video src={staticFile(src)} volume={volume} style={css} />;
  }
  let t = 0;
  return (
    <>
      {keep.map((k, i) => {
        const from = Math.round(t * fps);
        t += k.end - k.start;
        const duration = Math.round(t * fps) - from;
        return (
          <Sequence key={i} from={from} durationInFrames={duration} name={`take ${k.start.toFixed(1)}–${k.end.toFixed(1)}s`}>
            <Video src={staticFile(src)} trimBefore={Math.round(k.start * fps)} volume={volume} style={css} />
          </Sequence>
        );
      })}
    </>
  );
};
