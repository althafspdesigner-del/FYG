# Remotion rules, API names and troubleshooting

The starter is pinned to Remotion **4.0.549** with React 19. Remotion's API changed a lot during 2026, so older habits and older tutorials are often wrong. Everything in "Verified" below was exercised while building this skill; "From documentation" was read from Remotion's own repositories but not run here.

## The rules that silently break renders

1. **Animate from the frame number only.** Every moving value must be computed from `useCurrentFrame()`. Remotion renders frames out of order across several browser tabs, so anything driven by wall-clock time shows a random state in each frame. That rules out CSS `transition`, CSS `animation`/`@keyframes`, Tailwind `animate-*` classes, `setTimeout`, `requestAnimationFrame`, `Date.now()` and `Math.random()` (use `random(seed)` from `remotion` if you need randomness).
2. **Clamp every `interpolate`.** Without `extrapolateLeft/Right: 'clamp'` values run past their range and elements fly off or scale beyond 1. Spread `CLAMP` from `src/motion.ts`.
3. **Time is frames.** Convert seconds once (`secs(1.5, fps)`), keep integers, and take `fps` from `useVideoConfig()` so a frame-rate change does not break timing.
4. **Inside a `<Sequence>`, frame 0 is the start of that sequence** and `useVideoConfig().durationInFrames` is the sequence's own length. `useExit()` relies on this.
5. **Load assets through `staticFile()`** from the project's `public/` folder. Raw relative paths work in preview and fail in render.
6. **Wait for fonts before measuring text.** `fitText()`/`measureText()` return the fallback font's width if they run first. `FitLine` in the kit shows the pattern (`delayRender` until `fontsReady` resolves).
7. **Round cut points from a running total**, never by adding rounded lengths, or picture drifts away from captions over a long edit. `Footage` and `Montage` show the pattern.

## Verified in this starter

```tsx
import {AbsoluteFill, Sequence, Freeze, Img, staticFile, interpolate, spring, Easing,
        useCurrentFrame, useVideoConfig, continueRender, delayRender} from 'remotion';
import {Video, Audio} from '@remotion/media';   // current media tags
import {loadFont} from '@remotion/fonts';       // local font files
import {fitText} from '@remotion/layout-utils';
```

- **Media tags:** use `<Video>` and `<Audio>` from `@remotion/media`. `<OffthreadVideo>` is now a fallback and the old HTML5 tags were renamed `Html5Video`/`Html5Audio`.
- **Trimming:** `trimBefore={frames}` (the old `startFrom` is gone). To play a slice, wrap in `<Sequence from durationInFrames>` and set `trimBefore`.
- **Volume:** a number or a function of the frame: `volume={(f) => Math.min(1, f / 20)}`. `loop` and `muted` are props.
- **Springs:** `spring({frame: frame - delay, fps, config})` returns 0→1. Add `durationInFrames` to force an exact settle time.
- **Composition size and length** can depend on data through plain functions called in `Root.tsx` (as the examples do) or through `calculateMetadata`.
- **`<Freeze frame={n}>`** clamps `n` to the enclosing composition's length. The review sheet sets its own length to the video's for that reason.
- **Fonts** load from `public/fonts` with `@remotion/fonts`. Loading from Google Fonts at render time fails on restricted networks, so do not switch to `@remotion/google-fonts` unless the machine has open internet.
- **Browser:** `remotion.config.ts` points Remotion at a Chrome Headless Shell that is already installed (Playwright's, or `REMOTION_BROWSER=/path`). If none is found Remotion downloads its own on first render, which needs network access.
- **Bundled ffmpeg is minimal.** `npx remotion ffmpeg` has libx264, aac, `silencedetect`, `loudnorm`, `trim`, `concat` and `volume`, but no `drawtext`, `xstack`, `setpts`, generator sources (`anoisesrc`, `testsrc`) or `null` output. That is why the review sheet is a Remotion composition and the sound effects are synthesised in JavaScript. If you need more, use a system `ffmpeg` and say so.

Commands:

```bash
npm run typecheck                              # tsc, fast, run after every edit
npm run sheet -- <VideoId> [--guides] [--from F --to F] [--frames a,b,c] [--count N] [--cols N] [--tile px]
npx remotion still src/index.ts <VideoId> out/frame.png --frame=120     # one full-size frame
npm run render -- <VideoId> [--out out/name.mp4] [--cover-frame N] [--crf 18]
npx remotion render src/index.ts <VideoId> out/draft.mp4 --scale=0.5 --frames=0-150   # quick partial draft
npm run studio                                 # interactive preview, only on a machine with a display
```

Rendering speed on a 4-core container was roughly 0.4–0.5× real time for vertical 1080p (a 33 s video in about 80 s). Sheets take 5–15 s. Review with sheets; render the full file once the sheet is clean.

## From documentation (not run here)

- `Easing.spring({damping: 200})` can be passed as an `interpolate` easing (4.0.476+).
- Transitions between separate scenes: `@remotion/transitions` (`TransitionSeries`, `fade()`, `slide()`, `wipe()`, `linearTiming`, `springTiming`). A transition overlaps its two scenes, so total length is the sum of scenes minus the transition lengths. Add with `npx remotion add @remotion/transitions`.
- Add any Remotion package with `npx remotion add <package>` so its version matches the rest.
- Media duration inside `calculateMetadata`: the official examples use Mediabunny's `input.computeDuration()`. This starter uses `npm run probe -- <file>` and writes the number down instead.
- WebGL content (Three.js, `@remotion/effects`, light leaks) needs `--gl=angle`, or `--gl=swangle` on a machine without a GPU.
- Local transcription: `@remotion/install-whisper-cpp` (`installWhisperCpp`, `downloadWhisperModel`, `transcribe` with `tokenLevelTimestamps`, `toCaptions`). `scripts/transcribe.mjs` uses it when no `OPENAI_API_KEY` is set; it needs network access to download whisper.cpp and a model, and a C++ toolchain.
- `npx create-video@latest --yes --blank` scaffolds an empty project, but refuses to run inside an existing Git repository. Use this skill's `new-project.sh` instead.

## Licence

Remotion is free, including for commercial work, for individuals, non-profits and for-profit organisations of up to three employees. Larger companies need a paid licence (listed at $25 per creator seat per month or usage-based from $100 per month at the time of writing; check remotion.dev/license). The fonts in the starter (Inter, Space Grotesk) are under the SIL Open Font License.

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| `Cue "…" is not in the word timings` | The script or transcript changed. Update the cue text, or regenerate `words.json`. This error is deliberate. |
| Elements frozen, or in a different state in every frame | Something is animated with CSS or timers. Drive it from `useCurrentFrame()`. |
| Text overflows only in the render | Font had not loaded when it was measured, or a different font is installed locally. Use `fontsReady`. |
| `net::ERR_CERT_AUTHORITY_INVALID` or a hang on a font or image URL | The render browser cannot reach the internet. Put the asset in `public/` and use `staticFile()`. |
| `Failed to launch browser` / download error on first render | No headless shell found and none can be downloaded. Set `REMOTION_BROWSER` to a Chrome Headless Shell or Chrome binary. |
| "Detected differing memory amounts" | Harmless warning inside containers. |
| Video tag shows black or stutters | Source is variable-frame-rate or an odd codec. Re-encode it to H.264 at a constant frame rate with a system ffmpeg, or try `<OffthreadVideo>`. |
| Sound is slightly late | Encoded audio lands about a frame late. `<Sfx>` already compensates by one frame; nudge music with `trimBefore`. |
| Render is very slow | Large blurred layers, big box-shadows on many elements, or 4K sources scaled down. Simplify, or pre-shrink the footage. Lower `--concurrency` if memory is tight. |
| Review-sheet tiles all show the same frame | The sheet composition is shorter than the video; see the `Freeze` note above. |
