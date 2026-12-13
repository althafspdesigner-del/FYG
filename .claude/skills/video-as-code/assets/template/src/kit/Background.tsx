import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {theme} from '../theme';

type Props = {
  variant?: 'glow' | 'grid' | 'solid';
  color?: string;
  accent?: string;
};

// A background that is never perfectly still: flat, frozen backgrounds are
// one of the clearest tells of generated motion graphics.
export const Background: React.FC<Props> = ({
  variant = 'glow',
  color = theme.color.bg,
  accent = theme.color.accent,
}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const t = frame / 30;
  const x = 50 + Math.sin(t * 0.35) * 18;
  const y = 38 + Math.cos(t * 0.27) * 12;

  return (
    <AbsoluteFill style={{backgroundColor: color}}>
      {variant !== 'solid' ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(${Math.max(width, height) * 0.7}px circle at ${x}% ${y}%, ${accent}26, transparent 70%)`,
          }}
        />
      ) : null}
      {variant === 'grid' ? (
        <AbsoluteFill
          style={{
            backgroundImage: `linear-gradient(${theme.color.line} 1px, transparent 1px), linear-gradient(90deg, ${theme.color.line} 1px, transparent 1px)`,
            backgroundSize: '90px 90px',
            backgroundPosition: `0px ${(frame * 0.6) % 90}px`,
            maskImage: 'radial-gradient(circle at 50% 45%, black 20%, transparent 75%)',
            WebkitMaskImage: 'radial-gradient(circle at 50% 45%, black 20%, transparent 75%)',
          }}
        />
      ) : null}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle at 50% 50%, transparent 55%, rgba(0,0,0,0.45) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
