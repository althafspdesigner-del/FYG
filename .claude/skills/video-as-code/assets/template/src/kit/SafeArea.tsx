import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {formatOf, SAFE} from '../theme';

type Props = {
  children: React.ReactNode;
  style?: React.CSSProperties;
  /** Draw the unsafe margins in red. Turn on for QC stills, never for the final render. */
  debug?: boolean;
};

// Everything a viewer has to read goes inside SafeArea. Platform buttons,
// captions and the profile row cover whatever sits outside it.
export const SafeArea: React.FC<Props> = ({children, style, debug = false}) => {
  const {width, height} = useVideoConfig();
  const s = SAFE[formatOf(width, height)];
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          paddingTop: s.top,
          paddingRight: s.right,
          paddingBottom: s.bottom,
          paddingLeft: s.left,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          ...style,
        }}
      >
        {children}
      </AbsoluteFill>
      {debug ? (
        <AbsoluteFill
          style={{
            borderStyle: 'solid',
            borderColor: 'rgba(255,0,0,0.28)',
            borderTopWidth: s.top,
            borderRightWidth: s.right,
            borderBottomWidth: s.bottom,
            borderLeftWidth: s.left,
            boxSizing: 'border-box',
            pointerEvents: 'none',
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};
