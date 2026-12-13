import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CLAMP, EASE, rise, SPRING, useEnter} from '../motion';
import {theme} from '../theme';

type CounterProps = {
  to: number;
  from?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  delay?: number;
  /** Frames the count takes. 24–40 feels earned; shorter looks like a glitch. */
  duration?: number;
  size?: number;
  color?: string;
};

export const Counter: React.FC<CounterProps> = ({
  to,
  from = 0,
  prefix = '',
  suffix = '',
  decimals = 0,
  delay = 0,
  duration = 32,
  size = 300,
  color = theme.color.accent,
}) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [delay, delay + duration], [from, to], {...CLAMP, easing: EASE.out});
  const p = useEnter(delay, SPRING.snappy);
  return (
    <div
      style={{
        fontFamily: theme.font.display,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 0.95,
        letterSpacing: '-0.04em',
        color,
        // Tabular figures stop the number jittering sideways while it counts.
        fontVariantNumeric: 'tabular-nums',
        ...rise(p, 60),
      }}
    >
      {prefix}
      {v.toLocaleString('en-US', {minimumFractionDigits: decimals, maximumFractionDigits: decimals})}
      {suffix}
    </div>
  );
};

type BarsProps = {
  items: {label: string; value: number; highlight?: boolean}[];
  delay?: number;
  stagger?: number;
  unit?: string;
};

/** Horizontal bars. Reads faster than columns on a vertical screen. */
export const Bars: React.FC<BarsProps> = ({items, delay = 0, stagger = 6, unit = ''}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const max = Math.max(...items.map((i) => i.value));
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 34, width: '100%'}}>
      {items.map((item, i) => {
        const p = spring({frame: frame - delay - i * stagger, fps, config: SPRING.heavy});
        const fill = item.highlight ? theme.color.accent : theme.color.muted;
        return (
          <div key={item.label} style={{opacity: interpolate(p, [0, 0.3], [0, 1], CLAMP)}}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontFamily: theme.font.body,
                fontSize: 38,
                fontWeight: 600,
                color: item.highlight ? theme.color.text : theme.color.muted,
                marginBottom: 12,
              }}
            >
              <span>{item.label}</span>
              <span style={{fontVariantNumeric: 'tabular-nums'}}>
                {Math.round(item.value * p)}
                {unit}
              </span>
            </div>
            <div style={{height: 30, borderRadius: 15, backgroundColor: theme.color.surface, overflow: 'hidden'}}>
              <div
                style={{
                  height: '100%',
                  width: `${(item.value / max) * 100 * p}%`,
                  borderRadius: 15,
                  backgroundColor: fill,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

type ChecklistProps = {items: string[]; delay?: number; stagger?: number; size?: number};

export const Checklist: React.FC<ChecklistProps> = ({items, delay = 0, stagger = 12, size = 52}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 30}}>
      {items.map((item, i) => {
        const start = delay + i * stagger;
        const p = spring({frame: frame - start, fps, config: SPRING.smooth});
        const tick = spring({frame: frame - start - 5, fps, config: SPRING.bouncy});
        return (
          <div key={item} style={{display: 'flex', alignItems: 'center', gap: 28, ...rise(p, 36)}}>
            <div
              style={{
                width: size * 1.15,
                height: size * 1.15,
                borderRadius: size * 0.36,
                backgroundColor: theme.color.accent,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                transform: `scale(${tick})`,
              }}
            >
              <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 12.5l5 5L20 6.5"
                  stroke={theme.color.accentInk}
                  strokeWidth={3.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1 - tick}
                />
              </svg>
            </div>
            <div style={{fontFamily: theme.font.body, fontWeight: 600, fontSize: size, color: theme.color.text, lineHeight: 1.15}}>
              {item}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Thin bar showing how far through the video we are. A cheap retention aid on explainers. */
export const Progress: React.FC<{height?: number}> = ({height = 8}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <div style={{position: 'absolute', top: 0, left: 0, right: 0, height, backgroundColor: 'rgba(255,255,255,0.12)'}}>
      <div style={{height: '100%', width: `${(frame / (durationInFrames - 1)) * 100}%`, backgroundColor: theme.color.accent}} />
    </div>
  );
};
