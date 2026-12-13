import type {CSSProperties} from 'react';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Four springs cover almost everything. Pick by meaning, not by taste:
// smooth = text and layout, snappy = UI and small objects,
// bouncy = one hero moment per scene at most, heavy = big panels and camera.
export const SPRING = {
  smooth: {damping: 200},
  snappy: {damping: 22, stiffness: 220, mass: 0.8},
  bouncy: {damping: 11, stiffness: 170},
  heavy: {damping: 26, stiffness: 90, mass: 1.6},
} as const;

export const EASE = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
};

export const secs = (seconds: number, fps: number) => Math.round(seconds * fps);

/** 0 → 1 spring that starts `delay` frames into the current Sequence. */
export const useEnter = (delay = 0, config: object = SPRING.smooth) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config});
};

/** 0 → 1 over the last `frames` of the current Sequence. */
export const useExit = (frames = 8) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return interpolate(frame, [durationInFrames - frames, durationInFrames], [0, 1], {
    ...CLAMP,
    easing: EASE.in,
  });
};

/** Eased 0 → 1 between two frames. Use when a spring's settle time is wrong. */
export const useTween = (from: number, to: number, easing = EASE.out) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [from, to], [0, 1], {...CLAMP, easing});
};

export const rise = (p: number, distance = 56): CSSProperties => ({
  opacity: interpolate(p, [0, 0.6], [0, 1], CLAMP),
  transform: `translateY(${(1 - p) * distance}px)`,
});

export const pop = (p: number, from = 0.82): CSSProperties => ({
  opacity: interpolate(p, [0, 0.4], [0, 1], CLAMP),
  transform: `scale(${from + (1 - from) * p})`,
});

export const slide = (p: number, dx: number, dy = 0): CSSProperties => ({
  opacity: interpolate(p, [0, 0.5], [0, 1], CLAMP),
  transform: `translate(${(1 - p) * dx}px, ${(1 - p) * dy}px)`,
});

/** Slow continuous drift so a held scene never looks frozen. */
export const useDrift = (amount = 0.03) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return 1 + (frame / Math.max(1, durationInFrames)) * amount;
};
