import React from 'react';
import {AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import {makeCues, type Word} from '../../cues';
import {At, Background, Camera, Captions, Counter, Progress, Tag, Words, type Shot} from '../../kit';
import {CLAMP, pop, SPRING} from '../../motion';
import {theme} from '../../theme';
import data from './words.json';

// Voice-led explainer built as ONE continuous picture: a large world with
// four stations and a camera that travels between them on spoken words.
// Nothing cuts, and something new arrives every few words.

export const explainerWords = data.words as Word[];
/** Set to 'explainer/voice.mp3' (inside public/) once the voice exists. */
export const EXPLAINER_VOICE: string | null = null;

// World coordinates of each station. The canvas is 1080 × 1920, so stations
// one full screen apart never show in each other's frame.
const P = {
  hook: {x: 540, y: 960},
  idea: {x: 540, y: 3100},
  growth: {x: 2000, y: 3100},
  time: {x: 2000, y: 960},
};

const useAt = (frame: number, config: object = SPRING.smooth) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - frame, fps, config});
};

const Coin: React.FC<{size: number; label: string; at: number}> = ({size, label, at}) => {
  const p = useAt(at, SPRING.bouncy);
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: `radial-gradient(circle at 35% 30%, #C9FFC2, ${theme.color.accent} 55%, #2E9E22)`,
        boxShadow: `0 ${size * 0.08}px ${size * 0.3}px ${theme.color.accent}55, inset 0 -${size * 0.05}px 0 rgba(0,0,0,0.18)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: theme.font.display,
        fontWeight: 700,
        fontSize: size * 0.3,
        color: theme.color.accentInk,
        letterSpacing: '-0.03em',
        ...pop(p, 0.5),
        // Gentle float so the hero object is alive while the voice talks.
        marginTop: Math.sin(frame / 14) * 10,
      }}
    >
      {label}
    </div>
  );
};

const LoopArrow: React.FC<{at: number}> = ({at}) => {
  const p = useAt(at, SPRING.heavy);
  const frame = useCurrentFrame();
  return (
    <svg width={400} height={400} viewBox="0 0 200 200" style={{transform: `rotate(${frame * 0.6}deg)`, opacity: interpolate(p, [0, 0.3], [0, 1], CLAMP)}}>
      <circle
        cx={100}
        cy={100}
        r={82}
        fill="none"
        stroke={theme.color.accent}
        strokeWidth={7}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="0.82 1"
        strokeDashoffset={0.82 * (1 - p)}
      />
      <path d="M176 76 L183 106 L154 98 Z" fill={theme.color.accent} opacity={p} />
    </svg>
  );
};

const Bar: React.FC<{at: number; value: number; max: number; label: string; hero?: boolean}> = ({at, value, max, label, hero}) => {
  const p = useAt(at, SPRING.heavy);
  const h = (value / max) * 400;
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: 560, width: 165, opacity: interpolate(p, [0, 0.25], [0, 1], CLAMP)}}>
      <div style={{fontFamily: theme.font.display, fontWeight: 700, fontSize: hero ? 64 : 48, color: hero ? theme.color.accent : theme.color.text, marginBottom: 16, fontVariantNumeric: 'tabular-nums'}}>
        ${Math.round(value * p)}
      </div>
      <div style={{width: '100%', height: h * p, borderRadius: 22, backgroundColor: hero ? theme.color.accent : theme.color.surface, border: hero ? 'none' : `2px solid ${theme.color.line}`}} />
      <div style={{fontFamily: theme.font.body, fontWeight: 600, fontSize: 30, color: theme.color.muted, marginTop: 18}}>{label}</div>
    </div>
  );
};

const Clock: React.FC<{at: number}> = ({at}) => {
  const p = useAt(at, SPRING.smooth);
  const frame = useCurrentFrame();
  const turn = Math.max(0, frame - at) * 4;
  return (
    <svg width={380} height={380} viewBox="0 0 200 200" style={pop(p, 0.6)}>
      <circle cx={100} cy={100} r={90} fill={theme.color.surface} stroke={theme.color.accent} strokeWidth={6} />
      {Array.from({length: 12}, (_, i) => (
        <line key={i} x1={100} y1={20} x2={100} y2={i % 3 === 0 ? 34 : 28} stroke={theme.color.muted} strokeWidth={i % 3 === 0 ? 4 : 2} transform={`rotate(${i * 30} 100 100)`} />
      ))}
      <line x1={100} y1={100} x2={100} y2={52} stroke={theme.color.text} strokeWidth={6} strokeLinecap="round" transform={`rotate(${turn / 12} 100 100)`} />
      <line x1={100} y1={100} x2={100} y2={32} stroke={theme.color.accent} strokeWidth={4} strokeLinecap="round" transform={`rotate(${turn} 100 100)`} />
      <circle cx={100} cy={100} r={7} fill={theme.color.text} />
    </svg>
  );
};

export const Explainer: React.FC = () => {
  const {fps} = useVideoConfig();
  const cue = React.useMemo(() => makeCues(explainerWords, fps), [fps]);

  // Every time below is a spoken word, not a number of seconds.
  const t = {
    eight: cue.at('eight hundred'),
    cent: cue.at('cent'),
    compound: cue.at('compound interest'),
    earn: cue.at('earn interest'),
    again: cue.at('interest on that interest'),
    seven: cue.at('seven percent'),
    doubles: cue.at('doubles'),
    b100: cue.at('One hundred'),
    b200: cue.at('two hundred'),
    b400: cue.at('four hundred'),
    b800: cue.at('eight hundred', 2),
    waited: cue.at('waited'),
    input: cue.at('real input'),
    time: cue.at('time', 1),
  };

  const shots: Shot[] = [
    {frame: 0, ...P.hook, scale: 1.1},
    {frame: t.eight, ...P.hook, scale: 0.98},
    {frame: t.compound - 6, ...P.idea, scale: 1},
    {frame: t.again, x: P.idea.x, y: P.idea.y + 60, scale: 1.1},
    {frame: t.seven - 6, ...P.growth, scale: 1},
    {frame: t.b800, x: P.growth.x + 40, y: P.growth.y + 20, scale: 1.08},
    {frame: t.waited, ...P.growth, scale: 0.96},
    {frame: t.input - 4, ...P.time, scale: 1},
    {frame: t.time, ...P.time, scale: 1.1},
  ];

  // Each station is designed inside the content box (850 × 940 at scale 1),
  // centred on its P coordinate.
  return (
    <AbsoluteFill>
      <Background variant="grid" />
      <Camera shots={shots}>
        {/* Station 1 — hook. The coin is on screen before the first word. */}
        <At x={P.hook.x} y={P.hook.y - 290}>
          <Coin size={300} label="$100" at={-8} />
        </At>
        <At x={P.hook.x} y={P.hook.y - 40} style={{width: 800}}>
          <Words text="What if it became" size={80} align="center" delay={4} />
        </At>
        <At x={P.hook.x} y={P.hook.y + 140}>
          <Counter from={100} to={800} prefix="$" delay={t.eight} duration={26} size={230} />
        </At>
        <At x={P.hook.x} y={P.hook.y + 340} style={{width: 800}}>
          <Words text="without adding a cent?" size={62} align="center" delay={t.cent - 12} color={theme.color.muted} weight={500} />
        </At>

        {/* Station 2 — the idea. */}
        <At x={P.idea.x} y={P.idea.y - 300} style={{width: 800, display: 'flex', flexDirection: 'column', gap: 22}}>
          <Tag delay={t.compound}>The idea</Tag>
          <Words text="Compound interest" highlight={['compound']} size={112} delay={t.compound + 2} />
        </At>
        <At x={P.idea.x} y={P.idea.y + 90}>
          <LoopArrow at={t.again - 4} />
        </At>
        <At x={P.idea.x} y={P.idea.y + 90}>
          <Coin size={210} label="+7%" at={t.earn} />
        </At>
        <At x={P.idea.x} y={P.idea.y + 390} style={{width: 800}}>
          <Words text="interest on your interest" size={60} align="center" delay={t.again} weight={500} color={theme.color.muted} />
        </At>

        {/* Station 3 — growth. One bar per spoken number. */}
        <At x={P.growth.x} y={P.growth.y - 320} style={{width: 800, display: 'flex', flexDirection: 'column', gap: 20}}>
          <Tag delay={t.seven}>At 7% a year</Tag>
          <Words text="Doubles every 10 years" highlight={['doubles']} size={84} delay={t.doubles - 6} />
        </At>
        <At x={P.growth.x} y={P.growth.y + 150} style={{display: 'flex', gap: 30, alignItems: 'flex-end'}}>
          <Bar at={t.b100} value={100} max={800} label="Today" />
          <Bar at={t.b200} value={200} max={800} label="10 yrs" />
          <Bar at={t.b400} value={400} max={800} label="20 yrs" />
          <Bar at={t.b800} value={800} max={800} label="30 yrs" hero />
        </At>

        {/* Station 4 — the point. */}
        <At x={P.time.x} y={P.time.y - 210}>
          <Clock at={t.input - 2} />
        </At>
        <At x={P.time.x} y={P.time.y + 230} style={{width: 800}}>
          <Words text="The real input is time." highlight={['time']} size={100} align="center" delay={t.input + 2} />
        </At>
      </Camera>
      <Captions words={explainerWords} variant="pop" />
      <Progress />
      {EXPLAINER_VOICE ? <Audio src={staticFile(EXPLAINER_VOICE)} /> : null}
    </AbsoluteFill>
  );
};

/** Tiny helper so Root can size the composition from the voice. */
export const explainerDuration = (fps: number) => makeCues(explainerWords, fps).total(1.2);

