import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CLAMP, SPRING} from '../motion';
import {theme} from '../theme';

type PhoneProps = {children: React.ReactNode; width?: number; style?: React.CSSProperties};

/** Generic phone outline. The screen is 390 × 844 logical px, scaled to fit. */
export const Phone: React.FC<PhoneProps> = ({children, width = 620, style}) => {
  const bezel = width * 0.035;
  const screenW = width - bezel * 2;
  const k = screenW / 390;
  return (
    <div
      style={{
        width,
        height: 844 * k + bezel * 2,
        borderRadius: width * 0.14,
        padding: bezel,
        backgroundColor: '#05060A',
        boxShadow: `${theme.shadow}, inset 0 0 0 2px rgba(255,255,255,0.14)`,
        boxSizing: 'border-box',
        ...style,
      }}
    >
      <div style={{width: screenW, height: 844 * k, borderRadius: width * 0.11, overflow: 'hidden', position: 'relative', backgroundColor: '#fff'}}>
        <div style={{width: 390, height: 844, transform: `scale(${k})`, transformOrigin: '0 0', position: 'relative'}}>{children}</div>
        <div
          style={{
            position: 'absolute',
            top: 11 * k,
            left: '50%',
            width: 110 * k,
            height: 30 * k,
            marginLeft: -55 * k,
            borderRadius: 20 * k,
            backgroundColor: '#05060A',
          }}
        />
      </div>
    </div>
  );
};

type BrowserProps = {children: React.ReactNode; width?: number; height?: number; url?: string; style?: React.CSSProperties};

/** Browser window. Children get the full content area; design them at its pixel size. */
export const Browser: React.FC<BrowserProps> = ({children, width = 1400, height = 820, url = 'yourapp.com', style}) => (
  <div
    style={{
      width,
      height,
      borderRadius: 22,
      overflow: 'hidden',
      backgroundColor: '#fff',
      boxShadow: `${theme.shadow}, 0 0 0 1px rgba(255,255,255,0.10)`,
      display: 'flex',
      flexDirection: 'column',
      ...style,
    }}
  >
    <div style={{height: 56, backgroundColor: '#ECEEF2', display: 'flex', alignItems: 'center', padding: '0 20px', gap: 10, flexShrink: 0}}>
      {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
        <div key={c} style={{width: 14, height: 14, borderRadius: 7, backgroundColor: c}} />
      ))}
      <div
        style={{
          marginLeft: 18,
          flex: 1,
          maxWidth: 560,
          height: 34,
          borderRadius: 10,
          backgroundColor: '#fff',
          display: 'flex',
          alignItems: 'center',
          padding: '0 16px',
          fontFamily: theme.font.body,
          fontSize: 17,
          color: '#5B6472',
        }}
      >
        {url}
      </div>
    </div>
    <div style={{flex: 1, position: 'relative', overflow: 'hidden'}}>{children}</div>
  </div>
);

export type CursorStep = {
  /** Frame the cursor arrives at this point. */
  frame: number;
  x: number;
  y: number;
  click?: boolean;
};

type CursorProps = {steps: CursorStep[]; size?: number; color?: string};

// A cursor that eases between points and pulses on click. Moves take the
// whole gap between steps, so space steps 12–24 frames apart for a hand-like
// speed and leave 6+ frames after a click before the UI responds.
export const Cursor: React.FC<CursorProps> = ({steps, size = 44, color = '#111'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sorted = [...steps].sort((a, b) => a.frame - b.frame);
  if (sorted.length === 0 || frame < sorted[0].frame - 12) return null;

  let x = sorted[0].x;
  let y = sorted[0].y;
  for (let i = 1; i < sorted.length; i++) {
    const travel = Math.max(8, Math.min(22, sorted[i].frame - sorted[i - 1].frame));
    const p = spring({frame: frame - (sorted[i].frame - travel), fps, config: SPRING.smooth, durationInFrames: travel});
    x += (sorted[i].x - x) * p;
    y += (sorted[i].y - y) * p;
  }

  const lastClick = [...sorted].reverse().find((s) => s.click && frame >= s.frame);
  const since = lastClick ? frame - lastClick.frame : Infinity;
  const press = since < 8 ? interpolate(since, [0, 3, 8], [1, 0.82, 1], CLAMP) : 1;
  const ring = since < 16 ? interpolate(since, [0, 16], [0, 1], CLAMP) : 1;
  const appear = interpolate(frame, [sorted[0].frame - 12, sorted[0].frame - 4], [0, 1], CLAMP);

  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: appear, pointerEvents: 'none', zIndex: 50}}>
      {since < 16 ? (
        <div
          style={{
            position: 'absolute',
            left: -size * 0.9,
            top: -size * 0.9,
            width: size * 1.8,
            height: size * 1.8,
            borderRadius: '50%',
            border: `4px solid ${theme.color.accent}`,
            transform: `scale(${0.3 + ring * 0.9})`,
            opacity: 1 - ring,
          }}
        />
      ) : null}
      <svg width={size} height={size} viewBox="0 0 24 24" style={{transform: `scale(${press})`, transformOrigin: '0 0', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.35))'}}>
        <path d="M3 2l7.5 18 2.4-7.1L20 10.5 3 2z" fill={color} stroke="#fff" strokeWidth={1.6} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

type CalloutProps = {
  children: React.ReactNode;
  x: number;
  y: number;
  delay?: number;
  /** Where the label sits relative to the dot. Pick the side that does not cover what it points at. */
  side?: 'left' | 'right' | 'above';
};

/** Label pinned to a point of the UI, with a dot marking exactly what it refers to. */
export const Callout: React.FC<CalloutProps> = ({children, x, y, delay = 0, side = 'right'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: frame - delay, fps, config: SPRING.snappy});
  const dir = side === 'left' ? -1 : 1;
  return (
    <div style={{position: 'absolute', left: x, top: y, zIndex: 40, opacity: interpolate(p, [0, 0.4], [0, 1], CLAMP)}}>
      <div
        style={{
          position: 'absolute',
          left: -11,
          top: -11,
          width: 22,
          height: 22,
          borderRadius: 11,
          backgroundColor: theme.color.accent,
          boxShadow: `0 0 0 ${8 * p}px ${theme.color.accent}44`,
          transform: `scale(${p})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          ...(side === 'above'
            ? {bottom: 26, left: -40}
            : {top: -34, [side === 'right' ? 'left' : 'right']: 30}),
          whiteSpace: 'nowrap',
          padding: '16px 26px',
          borderRadius: 18,
          backgroundColor: theme.color.accent,
          color: theme.color.accentInk,
          fontFamily: theme.font.body,
          fontWeight: 600,
          fontSize: 34,
          boxShadow: theme.shadow,
          transform: side === 'above' ? `translateY(${(1 - p) * 18}px)` : `translateX(${(1 - p) * -24 * dir}px)`,
        }}
      >
        {children}
      </div>
    </div>
  );
};
