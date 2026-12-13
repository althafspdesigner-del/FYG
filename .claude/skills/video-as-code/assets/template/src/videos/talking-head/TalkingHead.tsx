import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {makeCues, tighten, type Range, type Word} from '../../cues';
import {Captions, Counter, Footage, Progress, SafeArea} from '../../kit';
import {CLAMP, pop, rise, SPRING} from '../../motion';
import {theme} from '../../theme';
import data from './words.json';

// Talking-head edit: the speaker's footage full-bleed, punch-in zooms on the
// words that matter, word-by-word captions, and graphics that appear on the
// word that names them. The transcript of the footage is the timeline.

/** Path inside public/, e.g. 'footage/take1.mp4'. Null renders a stand-in so layout work can start early. */
export const FOOTAGE: string | null = null;

/**
 * Ranges of the recording to keep, in seconds, straight from
 * `npm run silences -- public/footage/take1.mp4`. Delete a range to drop a
 * false start. Null plays the recording uncut.
 */
export const KEEP: Range[] | null = null;

// words.json is the transcript of the ORIGINAL recording; tighten() moves it
// onto the cut timeline.
const raw = data.words as Word[];
export const talkingHeadWords = KEEP ? tighten(raw, KEEP) : raw;

type Punch = {at: number; scale: number};

const useZoom = (punches: Punch[]) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  let scale = 1;
  for (const p of punches) {
    // Punch-ins are cuts, not moves: they land within 3 frames, like a jump
    // cut to a tighter lens, then creep slightly so the shot is not static.
    const t = spring({frame: frame - p.at, fps, config: SPRING.snappy, durationInFrames: 4});
    scale += (p.scale - scale) * t;
  }
  return scale + (frame / fps) * 0.004;
};

const StandIn: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(160deg, #3A4256, #171B26 70%)', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{width: 520, height: 520, borderRadius: '50%', backgroundColor: '#596178', marginTop: -200 + Math.sin(frame / 20) * 6}} />
      <div style={{width: 900, height: 700, borderRadius: '50% 50% 0 0', backgroundColor: '#4A5268', position: 'absolute', bottom: -80}} />
      <div style={{position: 'absolute', bottom: 560, fontFamily: theme.font.body, fontSize: 30, color: 'rgba(255,255,255,0.55)', letterSpacing: '0.1em'}}>
        FOOTAGE STAND-IN · set FOOTAGE in TalkingHead.tsx
      </div>
    </AbsoluteFill>
  );
};

const Keyword: React.FC<{at: number; until: number; children: React.ReactNode}> = ({at, until, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < at || frame > until + 8) return null;
  const p = spring({frame: frame - at, fps, config: SPRING.snappy});
  const out = interpolate(frame, [until, until + 8], [0, 1], CLAMP);
  return (
    <div
      style={{
        alignSelf: 'flex-start',
        padding: '20px 34px',
        borderRadius: 22,
        backgroundColor: theme.color.accent,
        color: theme.color.accentInk,
        fontFamily: theme.font.display,
        fontWeight: 700,
        fontSize: 68,
        letterSpacing: '-0.02em',
        boxShadow: theme.shadow,
        ...pop(p, 0.7),
        opacity: 1 - out,
        rotate: '-2deg',
      }}
    >
      {children}
    </div>
  );
};

export const TalkingHead: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cue = React.useMemo(() => makeCues(talkingHeadWords, fps), [fps]);

  const t = {
    reach: cue.at('no reach'),
    algorithm: cue.at('algorithm'),
    two: cue.at('two seconds'),
    promise: cue.at('promise'),
    last: cue.at('hook last'),
    five: cue.at('five'),
  };

  // Alternate tight and wide so each sentence gets a new framing.
  const scale = useZoom([
    {at: t.reach, scale: 1.14},
    {at: t.algorithm - 6, scale: 1},
    {at: t.two, scale: 1.2},
    {at: t.promise - 10, scale: 1.06},
    {at: t.last, scale: 1.16},
  ]);

  const name = spring({frame: frame - 8, fps, config: SPRING.smooth});
  const nameOut = interpolate(frame, [80, 92], [0, 1], CLAMP);

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {/* Scale from the upper third, where the face is, so a punch-in tightens on the eyes. */}
      <AbsoluteFill style={{transform: `scale(${scale})`, transformOrigin: '50% 36%'}}>
        {FOOTAGE ? (
          <Footage src={FOOTAGE} keep={KEEP} />
        ) : (
          <StandIn />
        )}
      </AbsoluteFill>

      {/* Darken the lower part so captions read on any footage. */}
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(0,0,0,0.25), transparent 25%, transparent 50%, rgba(0,0,0,0.55))'}} />

      <SafeArea style={{justifyContent: 'flex-start', gap: 24}}>
        <div style={{...rise(name, 30), opacity: Math.min(name, 1 - nameOut), fontFamily: theme.font.body, fontWeight: 600, fontSize: 36, color: theme.color.text, display: 'flex', alignItems: 'center', gap: 16}}>
          <div style={{width: 10, height: 44, borderRadius: 5, backgroundColor: theme.color.accent}} />
          Your Name · what you do
        </div>
        <Keyword at={t.algorithm} until={t.two - 4}>
          Not the algorithm
        </Keyword>
        {frame >= t.two && frame < t.promise ? (
          <div style={{display: 'flex', alignItems: 'baseline', gap: 18}}>
            <Counter from={0} to={2} delay={t.two} duration={10} size={230} suffix="s" />
          </div>
        ) : null}
        <Keyword at={t.five} until={cue.total(0) + 20}>
          Write 5 hooks
        </Keyword>
      </SafeArea>

      <Captions words={talkingHeadWords} variant="pop" />
      <Progress />
    </AbsoluteFill>
  );
};

export const talkingHeadDuration = (fps: number) => makeCues(talkingHeadWords, fps).total(0.6);
