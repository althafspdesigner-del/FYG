import React from 'react';
import {continueRender, delayRender, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {fitText} from '@remotion/layout-utils';
import {rise, SPRING, useEnter} from '../motion';
import {fontsReady, theme} from '../theme';

type WordsProps = {
  text: string;
  /** Words to paint in the accent colour. Matched case-insensitively, punctuation ignored. */
  highlight?: string[];
  size?: number;
  delay?: number;
  /** Frames between each word starting. 2–4 reads as one phrase; more reads as separate beats. */
  stagger?: number;
  align?: 'left' | 'center';
  color?: string;
  weight?: 500 | 700;
  lineHeight?: number;
};

const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

/** Headline that arrives word by word. The workhorse for hooks and key points. */
export const Words: React.FC<WordsProps> = ({
  text,
  highlight = [],
  size = 108,
  delay = 0,
  stagger = 3,
  align = 'left',
  color = theme.color.text,
  weight = 700,
  lineHeight = 1.04,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const marks = new Set(highlight.map(norm));
  return (
    <div
      style={{
        fontFamily: theme.font.display,
        fontWeight: weight,
        fontSize: size,
        lineHeight,
        letterSpacing: '-0.03em',
        color,
        textAlign: align,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: align === 'center' ? 'center' : 'flex-start',
        columnGap: '0.24em',
        textWrap: 'balance',
      }}
    >
      {text.split(/\s+/).map((word, i) => {
        const p = spring({frame: frame - delay - i * stagger, fps, config: SPRING.smooth});
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              color: marks.has(norm(word)) ? theme.color.accent : undefined,
              ...rise(p, size * 0.45),
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

type FitProps = {
  text: string;
  /** Width in pixels the line must fill. */
  width: number;
  maxSize?: number;
  delay?: number;
  color?: string;
};

/** One line scaled to fill a width exactly. For big numbers and one-word punches. */
export const FitLine: React.FC<FitProps> = ({text, width, maxSize = 420, delay = 0, color = theme.color.text}) => {
  const p = useEnter(delay, SPRING.snappy);
  // Measuring before the font has loaded returns the fallback font's width,
  // so hold the render until the fonts are in and then measure again.
  const [ready, setReady] = React.useState(false);
  const [handle] = React.useState(() => delayRender('FitLine waits for fonts'));
  React.useEffect(() => {
    fontsReady.then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  const {fontSize} = fitText({
    text,
    withinWidth: width,
    fontFamily: theme.font.display,
    fontWeight: '700',
    letterSpacing: '-0.04em',
  });
  return (
    <div
      style={{
        fontFamily: theme.font.display,
        fontWeight: 700,
        fontSize: Math.min(fontSize, maxSize),
        letterSpacing: '-0.04em',
        lineHeight: 0.95,
        color,
        whiteSpace: 'nowrap',
        visibility: ready ? 'visible' : 'hidden',
        ...rise(p, 80),
      }}
    >
      {text}
    </div>
  );
};

type BodyProps = {children: React.ReactNode; delay?: number; size?: number; color?: string; align?: 'left' | 'center'};

export const Body: React.FC<BodyProps> = ({children, delay = 0, size = 46, color = theme.color.muted, align = 'left'}) => {
  const p = useEnter(delay);
  return (
    <div
      style={{
        fontFamily: theme.font.body,
        fontWeight: 400,
        fontSize: size,
        lineHeight: 1.3,
        color,
        textAlign: align,
        textWrap: 'pretty',
        ...rise(p, 30),
      }}
    >
      {children}
    </div>
  );
};

type TagProps = {children: React.ReactNode; delay?: number; filled?: boolean};

/** Small label above a headline. Gives a scene a clear top-to-bottom reading order. */
export const Tag: React.FC<TagProps> = ({children, delay = 0, filled = false}) => {
  const p = useEnter(delay, SPRING.snappy);
  return (
    <div
      style={{
        alignSelf: 'flex-start',
        fontFamily: theme.font.body,
        fontWeight: 600,
        fontSize: 32,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        padding: '14px 26px',
        borderRadius: 999,
        color: filled ? theme.color.accentInk : theme.color.accent,
        backgroundColor: filled ? theme.color.accent : 'transparent',
        border: `2px solid ${theme.color.accent}`,
        ...rise(p, 20),
      }}
    >
      {children}
    </div>
  );
};
