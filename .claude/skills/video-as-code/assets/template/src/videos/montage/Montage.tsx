import React from 'react';
import {AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio, Video} from '@remotion/media';
import {SafeArea, Words} from '../../kit';
import {CLAMP, EASE} from '../../motion';
import {theme} from '../../theme';

// Montage: clips and photos cut on a beat grid. Every cut lands on a beat of
// the music, shot lengths vary (1, 2 or 4 beats) so the rhythm is not a
// metronome, and each shot moves from its first frame.

export const MONTAGE = {
  bpm: 120,
  /** Seconds before the first beat in the music file. Measure it; do not guess. */
  offsetSeconds: 0,
  /** Path inside public/, or null for a silent draft. */
  music: null as string | null,
  shots: [
    {src: null, beats: 2, label: 'Monday', move: 'in'},
    {src: null, beats: 1, label: 'Sketch', move: 'left'},
    {src: null, beats: 1, label: 'Build', move: 'right'},
    {src: null, beats: 2, label: 'Test', move: 'out'},
    {src: null, beats: 1, label: 'Break', move: 'in'},
    {src: null, beats: 1, label: 'Fix', move: 'left'},
    {src: null, beats: 4, label: 'Ship', move: 'in'},
  ] as Shot[],
  title: 'One week. One launch.',
};

type Shot = {
  /** Image or video inside public/. Null draws a labelled stand-in. */
  src: string | null;
  beats: number;
  label?: string;
  move: 'in' | 'out' | 'left' | 'right';
};

const palette = ['#2F6BFF', '#FF5C5C', '#7CFF6B', '#FFB020', '#B06BFF', '#22C7C7', '#FF6BB5'];

const ShotView: React.FC<{shot: Shot; index: number}> = ({shot, index}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames;
  // Ken Burns: slow, linear, and already under way on frame 0.
  const scale = shot.move === 'in' ? 1.06 + t * 0.1 : shot.move === 'out' ? 1.16 - t * 0.1 : 1.14;
  const x = shot.move === 'left' ? 30 - t * 60 : shot.move === 'right' ? -30 + t * 60 : 0;
  // A 2-frame white flash on the cut hides the join and adds punch.
  const flash = interpolate(frame, [0, 3], [0.55, 0], CLAMP);
  const isVideo = shot.src ? /\.(mp4|mov|webm)$/i.test(shot.src) : false;

  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${scale}) translateX(${x}px)`}}>
        {shot.src ? (
          isVideo ? (
            <Video src={staticFile(shot.src)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          ) : (
            <Img src={staticFile(shot.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          )
        ) : (
          <AbsoluteFill style={{background: `linear-gradient(${140 + index * 35}deg, ${palette[index % palette.length]}, #0B0D12 85%)`}} />
        )}
      </AbsoluteFill>
      {shot.label ? (
        <SafeArea style={{justifyContent: 'flex-end'}}>
          <div
            style={{
              fontFamily: theme.font.display,
              fontWeight: 700,
              fontSize: 150,
              letterSpacing: '-0.04em',
              color: '#fff',
              textShadow: '0 10px 40px rgba(0,0,0,0.5)',
              transform: `translateY(${interpolate(frame, [0, 6], [40, 0], {...CLAMP, easing: EASE.out})}px)`,
            }}
          >
            {shot.label}
          </div>
        </SafeArea>
      ) : null}
      <AbsoluteFill style={{backgroundColor: '#fff', opacity: flash}} />
    </AbsoluteFill>
  );
};

const beatFrames = (fps: number) => (60 / MONTAGE.bpm) * fps;

export const montageDuration = (fps: number) => {
  const beats = MONTAGE.shots.reduce((n, s) => n + s.beats, 0) + 4; // 4 beats for the title card
  return Math.round(MONTAGE.offsetSeconds * fps + beats * beatFrames(fps));
};

export const Montage: React.FC = () => {
  const {fps} = useVideoConfig();
  const beat = beatFrames(fps);
  let cursor = MONTAGE.offsetSeconds * fps;

  const placed = MONTAGE.shots.map((shot, index) => {
    // Round each cut independently from the running beat count, so rounding
    // error never accumulates and late cuts stay on the beat.
    const from = Math.round(cursor);
    cursor += shot.beats * beat;
    return {shot, index, from, duration: Math.round(cursor) - from};
  });
  const titleFrom = Math.round(cursor);

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {placed.map(({shot, index, from, duration}) => (
        <Sequence key={index} from={from} durationInFrames={duration} name={shot.label ?? `Shot ${index + 1}`}>
          <ShotView shot={shot} index={index} />
        </Sequence>
      ))}
      <Sequence from={titleFrom} name="Title">
        <AbsoluteFill style={{backgroundColor: theme.color.bg}}>
          <SafeArea style={{alignItems: 'center'}}>
            <Words text={MONTAGE.title} highlight={['launch']} size={128} align="center" stagger={Math.round(beat / 4)} />
          </SafeArea>
        </AbsoluteFill>
      </Sequence>
      {MONTAGE.music ? <Audio src={staticFile(MONTAGE.music)} /> : null}
    </AbsoluteFill>
  );
};
