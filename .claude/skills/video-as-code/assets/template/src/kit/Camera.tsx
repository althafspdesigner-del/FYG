import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {SPRING} from '../motion';
import {contentBox} from '../theme';

export type Shot = {
  /** Frame the move starts on. Usually a cue: `cue.at('battery')`. */
  frame: number;
  /** Point of the world to centre on, in world pixels. */
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
};

type Props = {
  shots: Shot[];
  children: React.ReactNode;
  /** Constant slow push-in so held shots still breathe. Fraction per second. */
  creep?: number;
  config?: object;
  /** Leave the caption band free. Turn off for videos without captions. */
  captions?: boolean;
};

// One large "world" and a camera that travels across it gives a continuous
// picture instead of a slide deck: nothing cuts, the view just keeps moving.
// Lay children out in world coordinates (absolute left/top), then direct the
// camera with shots tied to cues. Background layers go outside <Camera>.
export const Camera: React.FC<Props> = ({shots, children, creep = 0.012, config = SPRING.heavy, captions = true}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  // The look-at point is centred in the content box, not the frame, so a
  // station designed around its (x, y) never slides under platform UI or
  // captions. At scale 1 a station may be as large as the content box.
  const box = contentBox(width, height, captions);
  const sorted = [...shots].sort((a, b) => a.frame - b.frame);

  let x = sorted[0]?.x ?? box.cx;
  let y = sorted[0]?.y ?? box.cy;
  let scale = sorted[0]?.scale ?? 1;
  let rotate = sorted[0]?.rotate ?? 0;
  let lastStart = sorted[0]?.frame ?? 0;

  for (const shot of sorted.slice(1)) {
    const p = spring({frame: frame - shot.frame, fps, config});
    x += (shot.x - x) * p;
    y += (shot.y - y) * p;
    scale += ((shot.scale ?? 1) - scale) * p;
    rotate += ((shot.rotate ?? 0) - rotate) * p;
    if (frame >= shot.frame) lastStart = shot.frame;
  }

  const held = Math.max(0, frame - lastStart) / fps;
  const s = scale * (1 + held * creep);

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          transformOrigin: '0 0',
          transform: `translate(${box.cx}px, ${box.cy}px) rotate(${rotate}deg) scale(${s}) translate(${-x}px, ${-y}px)`,
          willChange: 'transform',
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

type AtProps = {
  x: number;
  y: number;
  /** Anchor of the child placed on (x, y). */
  anchor?: 'center' | 'top-left';
  children: React.ReactNode;
  style?: React.CSSProperties;
};

/** Place something at a world coordinate inside <Camera>. */
export const At: React.FC<AtProps> = ({x, y, anchor = 'center', children, style}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: anchor === 'center' ? 'translate(-50%, -50%)' : undefined,
      ...style,
    }}
  >
    {children}
  </div>
);
