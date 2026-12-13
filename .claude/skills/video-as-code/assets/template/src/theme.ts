import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

// One place for every brand decision. Change this file first when the user
// gives you brand colours or fonts; nothing else should hard-code a colour.
//
// Fonts are loaded from public/fonts, not from a CDN, so renders are
// identical on every machine and work offline.
const DISPLAY = 'Space Grotesk';
const BODY = 'Inter';

/** Resolves when every font is usable. Anything that measures text must wait for it. */
export const fontsReady = Promise.all([
  loadFont({family: DISPLAY, url: staticFile('fonts/SpaceGrotesk.woff2'), weight: '300 700'}),
  loadFont({family: BODY, url: staticFile('fonts/Inter.woff2'), weight: '100 900'}),
]);

export const theme = {
  color: {
    bg: '#0B0D12',
    surface: '#151924',
    line: 'rgba(255,255,255,0.10)',
    text: '#F5F7FA',
    muted: '#9AA4B2',
    accent: '#7CFF6B',
    accentInk: '#06210A', // text colour that sits on top of accent
    warn: '#FF5C5C',
  },
  font: {
    display: DISPLAY,
    body: BODY,
  },
  radius: {sm: 16, md: 28, lg: 44},
  shadow: '0 30px 80px rgba(0,0,0,0.45)',
} as const;

export type Format = 'vertical' | 'square' | 'landscape';

export const FORMATS: Record<Format, {width: number; height: number}> = {
  vertical: {width: 1080, height: 1920},
  square: {width: 1080, height: 1080},
  landscape: {width: 1920, height: 1080},
};

// Pixels to keep clear of text and logos. Published safe-zone figures for
// Reels, TikTok and Shorts disagree with each other, so the vertical numbers
// are deliberately conservative: one render stays readable on all three.
// Backgrounds and footage still run full-bleed.
export const SAFE: Record<Format, {top: number; right: number; bottom: number; left: number}> = {
  vertical: {top: 260, right: 160, bottom: 480, left: 70},
  square: {top: 70, right: 70, bottom: 70, left: 70},
  landscape: {top: 70, right: 110, bottom: 90, left: 110},
};

// Height reserved for captions at the bottom of the safe area. Scene content
// stays above it so captions never sit on top of a graphic.
export const CAPTION_BAND: Record<Format, number> = {vertical: 240, square: 170, landscape: 150};

export const FPS = 30;

export const formatOf = (width: number, height: number): Format =>
  width === height ? 'square' : width > height ? 'landscape' : 'vertical';

/** The box scene content may use: the safe area, minus the caption band when captions are on. */
export const contentBox = (width: number, height: number, captions = true) => {
  const format = formatOf(width, height);
  const s = SAFE[format];
  const band = captions ? CAPTION_BAND[format] : 0;
  const w = width - s.left - s.right;
  const h = height - s.top - s.bottom - band;
  return {x: s.left, y: s.top, width: w, height: h, cx: s.left + w / 2, cy: s.top + h / 2};
};

/** Vertical centre of the caption band, as a fraction of the frame height. */
export const captionY = (width: number, height: number) => {
  const format = formatOf(width, height);
  return (height - SAFE[format].bottom - CAPTION_BAND[format] / 2) / height;
};
