import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {paginate, type Word} from '../cues';
import {CLAMP, SPRING} from '../motion';
import {captionY, formatOf, SAFE, theme} from '../theme';

type Props = {
  words: Word[];
  /** 'pop' = 1–3 big words, active word in accent (talking head, reels). 'line' = quieter single line (product films). */
  variant?: 'pop' | 'line';
  /** Centre of the caption from the top, as a fraction of height. Defaults to the reserved caption band. */
  y?: number;
  maxWords?: number;
  size?: number;
};

export const Captions: React.FC<Props> = ({words, variant = 'pop', y, maxWords, size}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const format = formatOf(width, height);
  const safe = SAFE[format];

  const pages = React.useMemo(
    () =>
      paginate(words, variant === 'pop' ? {maxWords: maxWords ?? 3, maxChars: 18} : {maxWords: maxWords ?? 7, maxChars: 34, gapMs: 500}),
    [words, variant, maxWords],
  );

  // Keep a page up until the next one starts (or 600 ms of silence), so
  // captions do not flicker off between words.
  const index = pages.findIndex((p, i) => {
    const start = p[0].startMs;
    const next = pages[i + 1]?.[0].startMs ?? Infinity;
    const end = Math.min(next, p[p.length - 1].endMs + 600);
    return ms >= start && ms < end;
  });
  if (index === -1) return null;
  const page = pages[index];
  const pageStart = Math.round((page[0].startMs / 1000) * fps);
  const enter = spring({frame: frame - pageStart, fps, config: SPRING.snappy});

  const fontSize = size ?? (variant === 'pop' ? (format === 'landscape' ? 70 : 78) : 50);
  const centre = y ?? captionY(width, height);

  return (
    <AbsoluteFill style={{paddingLeft: safe.left, paddingRight: safe.right, pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: safe.left,
          right: safe.right,
          top: height * centre,
          transform: `translateY(-50%) scale(${variant === 'pop' ? 0.9 + 0.1 * enter : 1})`,
          opacity: interpolate(enter, [0, 0.5], [0, 1], CLAMP),
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          columnGap: '0.26em',
          fontFamily: variant === 'pop' ? theme.font.display : theme.font.body,
          fontWeight: variant === 'pop' ? 700 : 600,
          fontSize,
          lineHeight: 1.08,
          letterSpacing: variant === 'pop' ? '-0.02em' : 0,
          textTransform: variant === 'pop' ? 'uppercase' : 'none',
          textAlign: 'center',
        }}
      >
        {page.map((w, i) => {
          const spoken = ms >= w.startMs;
          const active = spoken && ms < (page[i + 1]?.startMs ?? Infinity);
          const hit = spring({frame: frame - Math.round((w.startMs / 1000) * fps), fps, config: SPRING.snappy});
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                color: variant === 'pop' ? (active ? theme.color.accent : theme.color.text) : theme.color.text,
                opacity: variant === 'line' ? (spoken ? 1 : 0.45) : 1,
                transform: variant === 'pop' && active ? `scale(${1 + 0.08 * hit})` : undefined,
                // Stroke plus shadow keeps captions readable over any footage.
                WebkitTextStroke: variant === 'pop' ? `${fontSize * 0.11}px rgba(0,0,0,0.9)` : undefined,
                paintOrder: 'stroke fill',
                textShadow: '0 6px 24px rgba(0,0,0,0.55)',
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
