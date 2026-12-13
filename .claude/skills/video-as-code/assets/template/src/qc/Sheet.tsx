import React from 'react';
import {AbsoluteFill, Freeze, Sequence, type CalculateMetadataFunction} from 'remotion';
import {formatOf, SAFE} from '../theme';

// Review sheet: many frames of one video tiled into a single still, each
// labelled with its frame number and time. It is rendered by Remotion itself
// (npm run sheet), so it needs no extra tools and shows exactly what the
// final render will contain.

export type VideoEntry = {
  id: string;
  component: React.ComponentType;
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
};

export type SheetProps = {
  id: string;
  /** Exact frames to show. Leave null to spread `count` frames across from…to. */
  frames: number[] | null;
  count: number;
  from: number | null;
  to: number | null;
  cols: number;
  /** Width of one tile in pixels. */
  tile: number | null;
  /** Shade the area platform UI covers. */
  guides: boolean;
};

export const sheetDefaults: SheetProps = {id: '', frames: null, count: 12, from: null, to: null, cols: 6, tile: null, guides: false};

const LABEL = 34;
const GAP = 10;

const resolve = (props: SheetProps, videos: VideoEntry[]) => {
  const video = videos.find((v) => v.id === props.id) ?? videos[0];
  const last = video.durationInFrames - 1;
  const from = Math.max(0, props.from ?? 0);
  const to = Math.min(last, props.to ?? last);
  const frames =
    props.frames?.map((f) => Math.max(0, Math.min(last, f))) ??
    Array.from({length: props.count}, (_, i) => Math.round(from + ((to - from) * i) / Math.max(1, props.count - 1)));
  const tileW = props.tile ?? (video.width > video.height ? 560 : 320);
  const k = tileW / video.width;
  const tileH = Math.round(video.height * k);
  const cols = Math.min(props.cols, frames.length);
  const rows = Math.ceil(frames.length / cols);
  return {video, frames, tileW, tileH, k, cols, rows};
};

export const makeSheetMetadata =
  (videos: VideoEntry[]): CalculateMetadataFunction<SheetProps> =>
  ({props}) => {
    if (!videos.some((v) => v.id === props.id)) {
      throw new Error(`No video with id "${props.id}". Available: ${videos.map((v) => v.id).join(', ')}`);
    }
    const {video, tileW, tileH, cols, rows} = resolve(props, videos);
    return {
      width: cols * tileW + (cols + 1) * GAP,
      height: rows * (tileH + LABEL) + (rows + 1) * GAP,
      // Remotion clamps frozen frames to the composition's length, so the
      // sheet has to be as long as the video it shows.
      durationInFrames: video.durationInFrames,
      fps: video.fps,
    };
  };

export const makeSheet = (videos: VideoEntry[]): React.FC<SheetProps> => {
  const Sheet: React.FC<SheetProps> = (props) => {
    const {video, frames, tileW, tileH, k, cols} = resolve(props, videos);
    const safe = SAFE[formatOf(video.width, video.height)];
    const Video = video.component;
    return (
      <AbsoluteFill style={{backgroundColor: '#1B1B1F'}}>
        {frames.map((f, i) => {
          const col = i % cols;
          const row = Math.floor(i / cols);
          return (
            <div key={i} style={{position: 'absolute', left: GAP + col * (tileW + GAP), top: GAP + row * (tileH + LABEL + GAP), width: tileW}}>
              <div style={{height: LABEL, display: 'flex', alignItems: 'center', gap: 12, fontFamily: 'monospace', fontSize: 20, color: '#fff'}}>
                <b>f{f}</b>
                <span style={{color: '#9aa'}}>{(f / video.fps).toFixed(2)}s</span>
              </div>
              <div style={{width: tileW, height: tileH, overflow: 'hidden', position: 'relative', backgroundColor: '#000'}}>
                <div style={{width: video.width, height: video.height, transform: `scale(${k})`, transformOrigin: '0 0', position: 'absolute'}}>
                  <Freeze frame={f}>
                    <Sequence width={video.width} height={video.height} durationInFrames={video.durationInFrames} layout="none">
                      <AbsoluteFill style={{width: video.width, height: video.height}}>
                        <Video />
                      </AbsoluteFill>
                    </Sequence>
                  </Freeze>
                  {props.guides ? (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        boxSizing: 'border-box',
                        borderStyle: 'solid',
                        borderColor: 'rgba(255,40,40,0.22)',
                        borderTopWidth: safe.top,
                        borderRightWidth: safe.right,
                        borderBottomWidth: safe.bottom,
                        borderLeftWidth: safe.left,
                      }}
                    />
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
    );
  };
  return Sheet;
};
