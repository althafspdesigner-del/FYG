# Remotion technical reference for an AI coding agent (state as of 13 December 2026)

**How this was researched.** Everything below was read from primary sources on 13 Dec 2026: the npm registry, a clone of `github.com/remotion-dev/skills` (commit `95b307d`, 7 Dec 2026, skills versioned `4.0.549`) and a sparse clone of `github.com/remotion-dev/remotion` `main` (commit `45d2b69`, 12 Dec 2026; docs source under `packages/docs/docs`). `remotion.dev` was not fetched directly; the GitHub docs source is the same content. The one exception is the platform safe-zone section, which rests on third-party web search results that were not opened.

**Not tested.** No Remotion project was scaffolded or rendered in this session. Snippets are copied or minimally adapted from official docs and skills unless marked "composed"; composed snippets use only documented APIs but were not compiled.

**Read this first: the API surface changed a lot during 2026.** Anything written from memory of early-4.0 Remotion (`<OffthreadVideo>`, `startFrom`/`endAt`, `spring()` everywhere, `@remotion/light-leaks`, `@remotion/whisper-web`, `<Img>` for stills) is now legacy or deprecated. The current official guidance is `@remotion/media` `<Video>`/`<Audio>`, `trimBefore` + `durationInFrames`, `interpolate()` with `Easing.spring()`/`Easing.bezier()`, timing props directly on components, `@remotion/effects`, and `@remotion/whisper-webgpu`.

Source URL shorthands used below:
- `SK/` = `https://github.com/remotion-dev/skills/blob/main/skills/`
- `DOC/` = `https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/`

---

## 1. Current version, scaffolding and manual setup

### Takeaway
Remotion is still on major 4: the npm `latest` tag is **4.0.549** (published 7 Dec 2026), and 5.0 is not released. Scaffold non-interactively with `npx create-video@latest --yes --blank --no-tailwind <dir>`; all `remotion` and `@remotion/*` packages must be pinned to the same exact version, and new packages should be added with `npx remotion add <pkg>`.

### Cited Findings
- npm dist-tags for `remotion`: `latest: 4.0.549` (published 2026-12-07T10:31Z), `alpha: 4.1.0-alpha12`, `canary: 4.0.0-alpha.217`. 4.0.0 was published 2023-07-03. Peer deps: `react >=16.8.0`, `react-dom >=16.8.0`. — [npm registry](https://registry.npmjs.org/remotion)
- Sibling packages checked at 4.0.549: `@remotion/media`, `@remotion/captions`, `@remotion/transitions`, `@remotion/whisper-webgpu`, `@remotion/install-whisper-cpp`, `@remotion/effects`, `@remotion/layout-utils`, `@remotion/google-fonts`, `@remotion/light-leaks`, `create-video`. — [npm registry](https://registry.npmjs.org/@remotion/media/latest)
- "Remotion 5.0 is not yet released." The migration page lists planned breaking changes. — [5-0-migration.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/5-0-migration.mdx)
- `main` docs already reference a `v4.0.550` feature (`documentationLink` on `<Sequence>`), so docs on `main` can be one patch ahead of npm. — [sequence.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/sequence.mdx)
- Official non-interactive scaffold (from the official skill):
  ```bash
  # empty current folder
  npx create-video@latest --yes --blank --no-tailwind .
  # non-empty folder: scaffold into a subfolder
  npx create-video@latest --yes --blank --no-tailwind my-video && cd my-video
  ```
  `create-video` rejects non-empty folders and also installs dependencies; if install logs an error, run `npm i`. — [remotion-create/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-create/SKILL.md)
- `create-video` flags: `--yes`/`-y` (v4.0.439+, requires a template flag and a directory, **fails if already inside a Git repository**, does not open the editor); `--tailwind` (v4.0.534+; before that `--yes` added Tailwind by default unless `--no-tailwind`); `--no-tailwind` (now the default); `--tmp` (v4.0.214+); `--skills` (v4.0.541+, installs agent skills to `.agents/skills` and symlinks `.claude/skills`); `--help` (v4.0.488+); template flags such as `--blank`. — [cli/create-video.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/cli/create-video.mdx)
- Blank template `package.json`: dependencies `@remotion/cli`, `remotion`, `react 19.3.1`, `react-dom 19.3.1`; dev deps `typescript 5.9.3`, `@types/react 19.3.0`, `eslint 10.15.0`, `@remotion/eslint-config-flat`, `prettier 3.8.1`; `engines.node: "^20.19.0 || ^22.13.0 || >=24"`; scripts `dev: remotion studio`, `build: remotion bundle`, `upgrade: remotion upgrade`. — [template-blank/package.json](https://github.com/remotion-dev/remotion/blob/main/packages/template-blank/package.json)
- Blank template `remotion.config.ts`:
  ```ts
  import { Config } from "@remotion/cli/config";

  Config.setRspack(true);
  Config.setVideoImageFormat("jpeg");
  Config.setOverwriteOutput(true);
  Config.setDefaultPremountInSeconds(2);
  ```
  The file's own comment notes the config file does **not** apply to the Node.js APIs. — [template-blank/remotion.config.ts](https://github.com/remotion-dev/remotion/blob/main/packages/template-blank/remotion.config.ts)
- Blank template entry point and root:
  ```ts
  // src/index.ts
  import { registerRoot } from "remotion";
  import { RemotionRoot } from "./Root";

  registerRoot(RemotionRoot);
  ```
  ```tsx
  // src/Composition.tsx (template registers the <Composition> here; Root.tsx just renders <MyComposition />)
  import { CalculateMetadataFunction, Composition } from "remotion";

  type Props = {};

  const calculateMetadata: CalculateMetadataFunction<Props> = () => {
    return {};
  };

  export const MyComposition = () => {
    return (
      <Composition
        id="MyComp"
        component={MyComponent}
        durationInFrames={60}
        fps={30}
        width={1280}
        height={720}
        calculateMetadata={calculateMetadata}
      />
    );
  };

  export const MyComponent: React.FC<Props> = () => {
    return null;
  };
  ```
  — [template-blank/src](https://github.com/remotion-dev/remotion/tree/main/packages/template-blank/src)
- Manual ("brownfield") install: `remotion` + `@remotion/cli`; add `@remotion/renderer` only for Node.js render APIs, `@remotion/player` for embedding. Create three files: `Composition.tsx`, `Root.tsx` (returns `<Composition id component durationInFrames fps width height />`), `index.ts` (calls `registerRoot`). — [brownfield-installation.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/brownfield-installation.mdx)
- Conventional Root with a literal composition (official skill pattern):
  ```tsx
  // src/Root.tsx
  import { Composition } from "remotion";
  import { MyComposition } from "./MyComposition";

  export const RemotionRoot = () => {
    return (
      <Composition
        id="Reel"
        component={MyComposition}
        durationInFrames={450}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ title: "Hello World" }}
      />
    );
  };
  ```
  `defaultProps` must be JSON-serialisable (`Date`, `Map`, `Set`, `staticFile()` allowed); use `type` not `interface` for props; `<Folder>` names may contain only letters, numbers and hyphens; `<Still>` needs no `durationInFrames`/`fps`. — [remotion-markup/compositions.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/compositions.md)
- Adding packages: `npx remotion add @remotion/media` picks the matching version; applies to `@remotion/*`, `mediabunny`, `@mediabunny/*`, `zod` and `@huggingface/transformers`. — [remotion-markup/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/SKILL.md)
- Upgrading: `npx remotion upgrade` (also updates project-local skills); verify with `npx remotion versions`. Manual path: set every `remotion`/`@remotion/*` dep to one exact version and align `zod`/`mediabunny` with `npm view @remotion/studio@<version> dependencies`. — [remotion-upgrade/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-upgrade/SKILL.md)
- `@remotion/studio@4.0.549` pins `zod 4.6.7` and `mediabunny 1.66.0`. — [npm registry](https://registry.npmjs.org/@remotion/studio/latest)

### Inferences
- A skill should pin nothing by hand: scaffold with `create-video@latest`, then use `npx remotion add` so versions stay aligned. A version mismatch between `remotion` and any `@remotion/*` package is the classic failure.
- `--yes` failing inside a Git repo matters for agents working in a monorepo or an existing checkout (e.g. `/home/user/FYG`): scaffold in a directory outside the repo, or use the manual three-file setup.
- `@remotion/bundler` and `@remotion/renderer` are only needed if the agent drives renders from a Node script; the CLI (`@remotion/cli`) covers `render`/`still`.

### Gaps
- Minimum Node/Bun versions in the docs are rendered from components (`<MinNodeVersion />`), so the exact documented minimum was not read; the template `engines` field above is the best available evidence.
- The full list of template flags is generated by a component and was not enumerated.
- Not verified by running: whether `create-video --yes` succeeds in a sandbox with restricted network.

---

## 2. Core animation APIs and rules

### Takeaway
Every animation must be a pure function of `useCurrentFrame()`; CSS transitions, CSS keyframe animations and Tailwind `transition-*`/`animate-*` classes do not render correctly because Remotion renders frames in parallel browser tabs out of order. The current idiom is `interpolate()` with clamped extrapolation and an `Easing.bezier()` or `Easing.spring()` easing, written inline in the `style` prop, with timing expressed in seconds times `fps`.

### Cited Findings
- "Drive animations using `useCurrentFrame()` and `interpolate()`. CSS `transition` or `animation` will not render correctly… Tailwind animation class will not render correctly." — [remotion-markup/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/SKILL.md)
- Why: Remotion opens multiple tabs to render in parallel; "Tabs don't share state and animations that run independent of `useCurrentFrame()` will break." A component must show the same visual when called multiple times, must not rely on frames rendering in order, must not animate when paused, and must not use randomness except `random()`. `--concurrency=1` is a documented workaround, slower and still not guaranteed. — [flickering.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/flickering.mdx)
- Tailwind itself is fine if installed: "Don't use `transition-*` or `animate-*` classes — always animate using the `useCurrentFrame()` hook." — [remotion-create/tailwind.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-create/tailwind.md)
- `interpolate()` does not clamp by default. Canonical form:
  ```tsx
  import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

  export const FadeIn: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    return (
      <div
        style={{
          opacity: interpolate(frame, [0, 2 * fps], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        Hello World!
      </div>
    );
  };
  ```
  — [remotion-markup/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/SKILL.md), [remotion-markup/timing.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/timing.md)
- `Easing.spring(config?)` (v4.0.476+) is a spring easing for `interpolate()`; `Easing.spring({damping: 200})` gives "a nice push movement with no bounce". The spring is measured as if it takes 30 frames. — [easing.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/easing.mdx), [timing.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/timing.md)
- `interpolate()` extras: multiple keyframes with an array of `n - 1` easings; `output: 'perceptual-scale'` for scale animations (v4.0.490+); `posterize: 3` samples only every 3rd frame (v4.0.470+); string outputs such as `["0px 0px", "100px 100px"]` and `["20deg", "90deg"]`. — [timing.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/timing.md), [interpolate.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/interpolate.mdx)
  ```tsx
  const scale = interpolate(frame, [0, 1 * fps, 9 * fps, 10 * fps], [0, 1, 1, 0], {
    easing: [Easing.bezier(0.16, 1, 0.3, 1), Easing.linear, Easing.spring({ damping: 200 })],
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    output: "perceptual-scale",
  });
  ```
- Prefer the individual CSS properties `scale`, `translate`, `rotate` over `transform` strings; use `transform` only for `skew()`, `perspective()` or order-sensitive chains. — [timing.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/timing.md)
- `spring()` still exists and is documented: `spring({frame, fps, config, from?, to?, durationInFrames?, durationRestThreshold?, delay?, reverse?})`. Config defaults: `mass 1`, `damping 10`, `stiffness 100`, `overshootClamping false`. "To disable the default bounce, increase the `damping` parameter." Order of operations: stretch to `durationInFrames`, then `reverse`, then `delay`. — [spring.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/spring.mdx)
  ```tsx
  import { spring, useCurrentFrame, useVideoConfig } from "remotion";

  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 20, delay: 5 });
  ```
- Keep `useCurrentFrame()` in the smallest component that needs it, otherwise unrelated descendants re-render every frame; take `fps` from `useVideoConfig()` for all seconds-to-frames maths rather than a constant. — [remotion-markup/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/SKILL.md)
- **Timing props now live on components** (not only on `<Sequence>`). `from`, `trimBefore`, `durationInFrames`, `playbackRate`, `loop` are accepted by `<AbsoluteFill>`, `<Interactive.*>`, `<Img>`, `<AnimatedImage>`, `<CanvasImage>`, `<HtmlInCanvas>`, `<Solid>`, `<Sequence>`, `<Track>`, `@remotion/media` `<Video>`/`<Audio>`, `<Gif>` and components made with `Interactive.create()`. Order: `from` → `trimBefore` → `durationInFrames` → `playbackRate` → `loop`. Children see `trimBefore + (frame - from) * playbackRate`. Fallback for other components: wrap in `<Sequence>` (`layout="absolute-fill"` default, `layout="none"` for no wrapper). — [remotion-markup/timing-props.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/timing-props.md)
- `<Sequence>` prop versions: `trimBefore` v4.0.482, `freeze` v4.0.476, `playbackRate` v4.0.528, `loop` v4.0.530, `cropLeft/Right/Top/Bottom` v4.0.500, `premountFor` v4.0.140, `postmountFor` v4.0.340, `width`/`height` v4.0.80. Premount default: Studio 2 s from v4.0.535, Player 0 s in v4 and 2 s in v5. — [sequence.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/sequence.mdx)
- `<Series>` stitches scenes back to back with `<Series.Sequence durationInFrames={n}>`; since v4.0.443 it is a `<Sequence>` under the hood with `layout` defaulting to `"none"`. — [series.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/series.mdx)
  ```tsx
  import { Series } from "remotion";

  export const Example: React.FC = () => (
    <Series>
      <Series.Sequence durationInFrames={40}>
        <SceneA />
      </Series.Sequence>
      <Series.Sequence durationInFrames={20}>
        <SceneB />
      </Series.Sequence>
    </Series>
  );
  ```
- `<Loop durationInFrames={50} times={2}>` still works and nests; the docs now point to the `loop` prop as the newer alternative. — [loop.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/loop.mdx)
- `<Freeze frame={n}>` still works; docs recommend `<Sequence freeze={30}>` for new code. — [freeze.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/freeze.mdx)
- `<Track>` (v4.0.534+) holds non-overlapping items with independent positions; use `TransitionSeries` for consecutive scenes that should shift together. — [track.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/track.mdx), [remotion-markup/sequencing.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/sequencing.md)
- `Interactive` (v4.0.475+) provides `<Interactive.Div>` etc. and `Interactive.create({Component, layout})`, making nodes selectable/editable in Studio and giving custom components the timing props. — [interactive.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/interactive.mdx), [remotion-interactivity/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-interactivity/SKILL.md)
- Layout guidance for video (official): for 1080px-wide compositions keep key text at least 80px from the sides and 100px from top and bottom; minimum main headline 84px, important supporting text 44px; scale with composition width. — [remotion-create/video-layout.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-create/video-layout.md)

### Inferences
- The official skills are heavily oriented towards making code editable in Remotion Studio (inline literals, `Interactive.*`, no hoisted variables). For a headless render-only pipeline those rules are optional style, but the `useCurrentFrame()` determinism rules are mandatory.
- `spring()` is not deprecated, but the official skill no longer mentions it and steers to `interpolate()` + `Easing.spring()`. A new skill should teach the latter and treat `spring()` as acceptable legacy. There are no named "config presets" in the API; the only documented recipe is "raise `damping` (e.g. 200) to remove bounce".
- Components needing `Easing.spring`, `Track`, `Interactive`, `perceptual-scale` or component-level timing props will fail on projects older than the versions listed; check `npx remotion versions` first.

### Gaps
- `<AbsoluteFill>` docs page was not opened; its behaviour (absolutely positioned full-size flex container) is stated from general knowledge only.
- No official list of spring "presets" was found in the current docs or skills.

---

## 3. @remotion/transitions

### Takeaway
`<TransitionSeries>` alternates `<TransitionSeries.Sequence>` with `<TransitionSeries.Transition presentation timing>`; each transition overlaps its two neighbours, so total duration is the sum of sequence durations minus the sum of transition durations. `<TransitionSeries.Overlay>` plays an effect over a cut without shortening the timeline.

### Cited Findings
- Install: `npx remotion add @remotion/transitions`. Imports are per-presentation: `@remotion/transitions/fade`, `/slide`, `/wipe`, `/flip`, `/clock-wipe`. — [remotion-markup/transitions.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/transitions.md)
  ```tsx
  import { TransitionSeries, linearTiming, springTiming } from "@remotion/transitions";
  import { fade } from "@remotion/transitions/fade";
  import { slide } from "@remotion/transitions/slide";

  export const Scenes: React.FC = () => (
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={60}>
        <SceneA />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: 15 })}
      />
      <TransitionSeries.Sequence durationInFrames={60}>
        <SceneB />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-left" })}
        timing={springTiming({ config: { damping: 200 }, durationInFrames: 25 })}
      />
      <TransitionSeries.Sequence durationInFrames={60}>
        <SceneC />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
  // total = 60 + 60 + 60 - 15 - 25 = 140 frames
  ```
- Slide directions: `"from-left"`, `"from-right"`, `"from-top"`, `"from-bottom"`. — [transitions.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/transitions.md)
- Duration: two 60-frame sequences with a 15-frame transition = 105 frames. Get a transition's length with `timing.getDurationInFrames({fps})`; `springTiming` without explicit `durationInFrames` depends on `fps`. — [transitions.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/transitions.md)
- Overlays: `<TransitionSeries.Overlay durationInFrames={20} offset?>`; do not affect total duration; an overlay and a transition must be separated by a scene. — [transitions.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/transitions.md)
- `motionBlur={{shutterAngle: 180, samples: 16}}` is accepted on `<TransitionSeries.Transition>` and supported by all built-in presentations. — [transitions.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/transitions.md)
- Presentation pages present in the docs tree: `fade`, `slide`, `wipe`, `flip`, `clock-wipe`, `none` (v4.0.177), `iris` (v4.0.316), `zoom-blur` (v4.0.456), `zoom-in-out` (v4.0.457), `cube` (v4.0.540), plus `blur-slide`, `book-flip`, `cross-zoom`, `crosswarp`, `dissolve`, `dreamy-zoom`, `film-burn`, `linear-blur`, `push-cut`, `ripple`, `swap`. — [transitions/presentations](https://github.com/remotion-dev/remotion/tree/main/packages/docs/docs/transitions/presentations)
- Custom presentations receive `TransitionPresentationComponentProps` with `children`, `presentationDirection` (`'entering' | 'exiting'`) and `presentationProgress`. — [transitions.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/transitions.md)
- Planned for 5.0: `<TransitionSeries layout="none">` is no longer supported. — [5-0-migration.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/5-0-migration.mdx)

### Inferences
- An agent must compute `durationInFrames` for the composition from the scene and transition list (ideally in `calculateMetadata` or a shared constant); a mismatch leaves black frames at the end or truncates the last scene.

### Gaps
- Import paths and version tags for the newer presentations (beyond the five listed in the skill) were not individually verified.

---

## 4. Media: Video, Audio, images, trimming, duration, calculateMetadata

### Takeaway
Use `<Video>` and `<Audio>` from **`@remotion/media`** (Mediabunny/WebCodecs based) for all new code; `<OffthreadVideo>` remains as a fallback and the old HTML5 `<Video>`/`<Audio>` from `remotion` were renamed `<Html5Video>`/`<Html5Audio>`. Trim with `trimBefore` plus `durationInFrames` (in frames); `startFrom`/`endAt` are deprecated aliases and `trimAfter` is itself deprecated. Get durations with Mediabunny's `input.computeDuration()` inside `calculateMetadata`.

### Cited Findings
- "For new code, use `<Video />` from `@remotion/media`." Components: `<Video>` (`@remotion/media`, Mediabunny + WebCodecs), `<OffthreadVideo>` (`remotion`, Rust + FFmpeg frame extractor), `<Html5Video>` (`remotion`, "previously named `<Video>`"). `@remotion/media` `<Video>` may fall back to `<Html5Video>` in preview and `<OffthreadVideo>` in rendering for unsupported media. — [video-tags.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/video-tags.mdx)
- Comparison highlights: `@remotion/media` is frame-perfect, fastest to render, supports partial download and looping, **requires CORS**; supported containers `.aac .flac .m3u8 .m4a .mkv .mov .mp3 .mp4 .ogg .wav .webm`; codecs AAC, FLAC, H.264, MP3, Opus, VP8, VP9, Vorbis. `<OffthreadVideo>` is not loopable, needs no CORS, and additionally handles AV1, H.265, AC3, PCM. — [video-tags.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/video-tags.mdx)
- Version tags: `@remotion/media` `<Video>` docs carry `AvailableFrom v4.0.464` upward; `<Html5Video>`/`<Html5Audio>` names from v4.0.530. — [media/video.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/media/video.mdx), [html5-video.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/html5-video.mdx)
- Renames: `startFrom` → `trimBefore` and `endAt` → `trimAfter` in **v4.0.319**; old names keep working but cannot be mixed with new ones. On `<OffthreadVideo>`, `trimAfter` is itself struck through: "Use `durationInFrames` instead." — [offthreadvideo.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/offthreadvideo.mdx)
- Canonical usage:
  ```tsx
  import { Audio, Video } from "@remotion/media";
  import { interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

  export const Clip: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    return (
      <>
        <Video
          src={staticFile("video.mp4")}
          from={1 * fps} // appears after 1s
          trimBefore={2 * fps} // skip first 2s of the source
          durationInFrames={8 * fps} // play 8s of source (to the 10s mark)
          playbackRate={1}
          volume={0.5}
          objectFit="cover"
          style={{ width: "100%", height: "100%" }}
        />
        <Audio
          src={staticFile("music.mp3")}
          loop
          volume={interpolate(frame, [0, 1 * fps], [0, 0.3], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
        />
      </>
    );
  };
  ```
  — [remotion-markup/embedding-videos.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/embedding-videos.md), [remotion-markup/audio.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/audio.md)
- Other props: `muted` (can be dynamic per frame), `loop`, `playbackRate` (reverse playback not supported), `toneFrequency` 0.01–2 (pitch shift; only applies in server-side rendering, not Studio/Player). With `@remotion/media`, `playbackRate` changes pitch by default; set `preservePitch` to keep pitch. — [embedding-videos.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/embedding-videos.md), [video-tags.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/video-tags.mdx)
- Assets go in `public/` and are referenced with `staticFile("name.ext")`; remote URLs can be passed directly. — [remotion-markup/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/SKILL.md)
- Images: the current skill says "Add images using the `<CanvasImage>` component" (v4.0.466+) and animated GIF/APNG/WebP/AVIF via `<AnimatedImage>` (`remotion`), falling back to `<Gif>` from `@remotion/gif` outside Chrome/Firefox. `<Img>` remains valid and is used in the skill's own image examples. Image size: `getImageDimensions()` from `@remotion/media-utils`. — [remotion-markup/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/SKILL.md), [remotion-markup/images.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/images.md), [remotion-markup/gifs.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/gifs.md)
- Asset-loading rule: use the Remotion media components (`<Video>`, `<Audio>`, `<Img>`, `<OffthreadVideo>`, `<IFrame>`, `<Gif>`) because they block the render until loaded; wrap custom data loading in `delayRender()`; avoid CSS `background-image` and `mask-image`. — [flickering.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/flickering.mdx)
- Media duration with Mediabunny (works in browser, Node.js and Bun):
  ```ts
  import { ALL_FORMATS, Input, UrlSource } from "mediabunny";

  export const getMediaDuration = async (src: string): Promise<number> => {
    const input = new Input({
      formats: ALL_FORMATS,
      source: new UrlSource(src),
    });
    return input.computeDuration(); // seconds
  };
  ```
  In Node scripts use `new FilePathSource("file.mp4")` and call `input.dispose()`. — [remotion-multimedia/get-video-duration.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-multimedia/get-video-duration.md), [remotion-multimedia/get-audio-duration.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-multimedia/get-audio-duration.md)
- `calculateMetadata` for dynamic duration (adapted: the skill's example hard-codes `* 30`; this version uses a named constant):
  ```tsx
  import { CalculateMetadataFunction, Composition, staticFile } from "remotion";
  import { getMediaDuration } from "./get-media-duration";
  import { Reel } from "./Reel";

  type Props = { audioSrc: string };

  const FPS = 30;

  const calculateMetadata: CalculateMetadataFunction<Props> = async ({ props }) => {
    const seconds = await getMediaDuration(props.audioSrc);
    return { durationInFrames: Math.ceil(seconds * FPS) };
  };

  export const RemotionRoot = () => (
    <Composition
      id="Reel"
      component={Reel}
      durationInFrames={300}
      fps={FPS}
      width={1080}
      height={1920}
      defaultProps={{ audioSrc: staticFile("voiceover.mp3") }}
      calculateMetadata={calculateMetadata}
    />
  );
  ```
  Return fields (all optional): `durationInFrames`, `width`, `height`, `fps`, `props`, `defaultOutName`, `defaultCodec` (also `defaultVideoImageFormat`, `defaultPixelFormat`, `defaultProResProfile`). It receives `abortSignal`. — [remotion-markup/calculate-metadata.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/calculate-metadata.md), [remotion-render/transparent-videos.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-render/transparent-videos.md)
- When scene timing follows audio, measure each file and account for transition overlaps in the total. — [remotion-markup/audio.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/audio.md)
- `getVideoMetadata()` is removed from `@remotion/renderer` in 5.0 in favour of Mediabunny. — [5-0-migration.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/5-0-migration.mdx)
- FFmpeg ships with Remotion: `npx remotion ffmpeg …` and `npx remotion ffprobe …`; no system install needed. If trimming with FFmpeg, re-encode to avoid frozen start frames. — [remotion-markup/ffmpeg.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/ffmpeg.md)
- Sound effects are hosted at `https://remotion.media/` (e.g. `whoosh.wav`, `whip.wav`) and used via `<Audio src="https://remotion.media/whoosh.wav" />`. — [remotion-markup/sfx.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/sfx.md)

### Inferences
- `@remotion/media` requires CORS and a narrower codec set than `<OffthreadVideo>`. Local `staticFile()` assets are served by Remotion's own server so CORS is not an issue there; remote H.265/AV1 sources are the likely failure cases, where the fallback or an explicit `<OffthreadVideo>` applies.
- Older helpers `getAudioDurationInSeconds()`/`getVideoMetadata()` from `@remotion/media-utils` still have docs pages but the official skills now route duration lookups through Mediabunny.

### Gaps
- Full prop list of `@remotion/media` `<Video>`/`<Audio>` (e.g. exact `preservePitch` prop semantics, fallback override props) was not read line by line.
- Whether `<Img>` is formally discouraged in favour of `<CanvasImage>` is unclear; the skill recommends `<CanvasImage>` in one place and uses `<Img>` in another.

---

## 5. Captions

### Takeaway
All captions use the `Caption` JSON type from `@remotion/captions`; `createTikTokStyleCaptions()` groups word-level captions into pages with per-token timings for highlight rendering. The recommended transcriber is now `@remotion/whisper-webgpu` (CLI: `npx remotion whisper transcribe <file>`); `@remotion/install-whisper-cpp` and `@remotion/openai-whisper` remain supported, and `@remotion/whisper-web` is deprecated.

### Cited Findings
- Type:
  ```ts
  import type { Caption } from "@remotion/captions";

  type CaptionShape = {
    text: string;
    startMs: number;
    endMs: number;
    timestampMs: number | null;
    confidence: number | null;
    pageBreakAfter?: boolean;
  };
  ```
  — [remotion-captions/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-captions/SKILL.md)
- Whitespace rule: the `text` field must include the space **before** each word (`"Using"`, `" Remotion's"`, `" TikTok"`); spaces are the page delimiters. — [captions/create-tiktok-style-captions.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/captions/create-tiktok-style-captions.mdx)
- `createTikTokStyleCaptions({captions, combineTokensWithinMilliseconds, breakOnSilenceAfterMilliseconds?})` returns `{pages}`; each `TikTokPage` has `text`, `startMs`, `durationMs`, `tokens: {text, fromMs, toMs}[]`. High `combineTokensWithinMilliseconds` puts many words on a page; low gives word-by-word. `breakOnSilenceAfterMilliseconds` is v4.0.514+. — [create-tiktok-style-captions.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/captions/create-tiktok-style-captions.mdx)
- Transcription options table (docs): `@remotion/whisper-webgpu` (free, recommended, `toCaptions()`), `@remotion/install-whisper-cpp` (free, `toCaptions()`), `@remotion/openai-whisper` (paid, `openAiWhisperApiToCaptions()`), `@remotion/elevenlabs` (paid, `elevenLabsTranscriptToCaptions()`). Also in Studio ("Generate captions" action) and at remotion.dev/transcribe. — [captions/transcribing.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/captions/transcribing.mdx)
- CLI transcription:
  ```bash
  npx remotion add @remotion/whisper-webgpu @huggingface/transformers
  npx remotion whisper transcribe public/video123.mp4
  # downloads the model if needed, writes public/video123-captions.json
  ```
  "A compatible GPU is required. The Node.js version of ONNX Runtime is unavailable on Linux arm64." `small.en` is the recommended English default; for other languages use a multilingual model such as `small` and pass `language` (no auto-detect). — [remotion-captions/transcribe-captions.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-captions/transcribe-captions.md)
- `@remotion/whisper-webgpu` is v4.0.518+, built on Transformers.js; models are mirrored on `remotion.media`. — [whisper-webgpu/index.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/whisper-webgpu/index.mdx)
- `@remotion/whisper-web` "is deprecated and will no longer be published starting with Remotion 5.0. Migrate to `@remotion/whisper-webgpu`." — [whisper-web/index.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/whisper-web/index.mdx)
- Whisper.cpp route (CPU-capable, v4.0.115+):
  ```ts
  import path from "path";
  import fs from "fs";
  import {
    downloadWhisperModel,
    installWhisperCpp,
    toCaptions,
    transcribe,
  } from "@remotion/install-whisper-cpp";

  const to = path.join(process.cwd(), "whisper.cpp");

  await installWhisperCpp({ to, version: "1.5.5" });
  await downloadWhisperModel({ model: "medium.en", folder: to });

  // Input must be a 16KHz wav:  npx remotion ffmpeg -i in.mp4 -ar 16000 out.wav -y
  const whisperCppOutput = await transcribe({
    model: "medium.en",
    whisperPath: to,
    whisperCppVersion: "1.5.5",
    inputPath: "/path/to/audio.wav",
    tokenLevelTimestamps: true,
  });

  const { captions } = toCaptions({ whisperCppOutput });
  fs.writeFileSync("captions.json", JSON.stringify(captions, null, 2));
  ```
  — [install-whisper-cpp/index.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/install-whisper-cpp/index.mdx)
- OpenAI Whisper route (v4.0.217+): call `openai.audio.transcriptions.create({model: 'whisper-1', response_format: 'verbose_json', timestamp_granularities: ['word'], file})` then `openAiWhisperApiToCaptions({transcription})`; it reconstructs punctuation. Since v4.0.530 it falls back to segment-level captions if `words` is absent. — [openai-whisper/openai-whisper-api-to-captions.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/openai-whisper/openai-whisper-api-to-captions.mdx)
- SRT import: `parseSrt({input})` returns `{captions}`; the docs tree also has `parse-vtt`, `serialize-srt`, `serialize-vtt`. — [remotion-captions/import-srt-captions.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-captions/import-srt-captions.md), [captions dir](https://github.com/remotion-dev/remotion/tree/main/packages/docs/docs/captions)
- Display, official skill route: install the "Basic Captions" Element with `npx remotion elements use https://www.remotion.dev/elements/captions/basic-captions/ --composition <composition-id> --yes`; it writes `basic-captions.element.tsx` (do not edit) and inserts `<BasicCaptions captions={[…]} />`. Captions should be inlined on that node, live next to their `<Video>` inside one `Interactive.create()` component, and keep timestamps relative to the source file (do not add composition offsets). — [remotion-captions/display-captions.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-captions/display-captions.md), [transcribe-captions.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-captions/transcribe-captions.md)
- Display, plain React route (docs): compute `timeMs = (frame / fps) * 1000` and find the caption where `startMs <= timeMs < endMs`; use `whiteSpace: 'pre-wrap'`. `Interactive.captionsSchema` (v4.0.536+) makes a captions component editable in Studio. — [captions/displaying.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/captions/displaying.mdx)
- Word-level highlight renderer (**composed by the researcher from the documented APIs above; not compiled**):
  ```tsx
  import type { Caption, TikTokPage } from "@remotion/captions";
  import { createTikTokStyleCaptions } from "@remotion/captions";
  import { useMemo } from "react";
  import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

  export const HighlightCaptions: React.FC<{ readonly captions: Caption[] }> = ({ captions }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const timeMs = (frame / fps) * 1000;

    const { pages } = useMemo(
      () => createTikTokStyleCaptions({ captions, combineTokensWithinMilliseconds: 1200 }),
      [captions],
    );

    const page: TikTokPage | undefined = pages.find(
      (p) => timeMs >= p.startMs && timeMs < p.startMs + p.durationMs,
    );

    if (!page) {
      return null;
    }

    return (
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 480 }}>
        <div style={{ fontSize: 72, fontWeight: 800, textAlign: "center", whiteSpace: "pre-wrap", maxWidth: 900 }}>
          {page.tokens.map((token) => {
            const active = timeMs >= token.fromMs && timeMs < token.toMs;
            return (
              <span key={token.fromMs} style={{ color: active ? "#FFE600" : "white" }}>
                {token.text}
              </span>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  };
  ```

### Inferences
- In a headless Linux container without a GPU, `@remotion/whisper-webgpu` is likely unusable ("a compatible GPU is required"); `@remotion/install-whisper-cpp` (compiles whisper.cpp, runs on CPU) or the OpenAI API are the practical routes. This is inference from the stated requirement, not a tested result.
- The "Elements" route needs network access to remotion.dev and a Studio-centred workflow; a self-contained caption component like the one above is simpler for a batch pipeline.

### Gaps
- Whether `npx remotion whisper transcribe` has a CPU fallback was not established.
- `installWhisperCpp` build prerequisites on Linux (make, compiler) were not read.
- (Resolved, not a gap) `TikTokPage` and `TikTokToken` are exported from the `@remotion/captions` entry point, confirmed in [packages/captions/src/index.ts](https://github.com/remotion-dev/remotion/blob/main/packages/captions/src/index.ts); the composed highlight snippet as a whole is still uncompiled.

---

## 6. Fonts, text fitting, shapes, paths, noise, Lottie, light leaks, 3D, effects

### Takeaway
Load fonts via `@remotion/google-fonts/<Family>` (`loadFont()`, blocks rendering until ready) or `@remotion/fonts` for local files, and only measure text (`fitText`, `measureText`, `fillTextBox` from `@remotion/layout-utils`) after fonts have loaded. Light leaks moved to `lightLeak()` in `@remotion/effects` (the `@remotion/light-leaks` package is deprecated), and WebGL-based features need `--gl=angle` (or `swangle` without a GPU) in Remotion 4.

### Cited Findings
- Google Fonts:
  ```tsx
  import { loadFont } from "@remotion/google-fonts/Montserrat";

  const { fontFamily } = loadFont("normal", {
    weights: ["400", "700"],
    subsets: ["latin"],
  });

  export const Title: React.FC<{ text: string }> = ({ text }) => (
    <h1 style={{ fontFamily, fontSize: 80, fontWeight: "bold" }}>{text}</h1>
  );
  ```
  Call at module top level; specify only needed weights and subsets; the return also has `waitUntilDone()`. — [remotion-markup/google-fonts.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/google-fonts.md), [remotion-markup/measuring-text.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/measuring-text.md)
- Local fonts (`@remotion/fonts`):
  ```tsx
  import { loadFont } from "@remotion/fonts";
  import { staticFile } from "remotion";

  await Promise.all([
    loadFont({ family: "Inter", url: staticFile("Inter-Regular.woff2"), weight: "400" }),
    loadFont({ family: "Inter", url: staticFile("Inter-Bold.woff2"), weight: "700" }),
  ]);
  ```
  Options: `family`, `url` (required), `format`, `weight`, `style`, `display`. If the font fails to load, the render fails. For URLs from props, load in `useEffect` under a `delayRender()` handle from `useDelayRender()` (v4.0.342+). — [remotion-markup/local-fonts.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/local-fonts.md), [use-delay-render.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/use-delay-render.mdx)
- Text fitting:
  ```tsx
  import { fitText, measureText } from "@remotion/layout-utils";

  const { fontSize } = fitText({
    text: "Hello World",
    withinWidth: 600,
    fontFamily: "Inter",
    fontWeight: "bold",
  });
  const capped = Math.min(fontSize, 80);

  const { width, height } = measureText({
    text: "Hello World",
    fontFamily: "Inter",
    fontSize: 32,
    fontWeight: "bold",
    validateFontIsLoaded: true, // throws if the font is not loaded
  });
  ```
  `fillTextBox({maxBoxWidth, maxLines})` then `.add({text, fontFamily, fontSize})` returns `{exceedsBox}`. Use identical font properties for measuring and rendering; use `outline` rather than `border` to avoid layout differences. — [remotion-markup/measuring-text.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/measuring-text.md)
- DOM measurement: Remotion applies a `scale()` to the video container, so correct `getBoundingClientRect()` values with `useCurrentScale()`. — [remotion-markup/measuring-dom-nodes.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/measuring-dom-nodes.md)
- `@remotion/shapes` components: `<Arrow>`, `<Callout>`, `<Circle>`, `<Ellipse>`, `<Heart>`, `<Pie>`, `<Polygon>`, `<Rect>`, `<Spark>`, `<Star>`, `<Triangle>`, each with a `make*()` path function (`makeCircle`, `makeStar`, …). — [shapes docs dir](https://github.com/remotion-dev/remotion/tree/main/packages/docs/docs/shapes), [remotion-markup/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/SKILL.md)
- `@remotion/paths`: `evolvePath(progress, path)` returns `{strokeDasharray, strokeDashoffset}` for draw-on animation; also `getLength`, `getPointAtLength`, `getTangentAtLength`, `interpolatePath`, `scalePath`, `translatePath`, `warpPath`, `parsePath`, etc. Since v4.0.498 `getPointAtLength()`/`getTangentAtLength()` return `null` beyond the path end. — [paths/evolve-path.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/paths/evolve-path.mdx), [5-0-migration.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/5-0-migration.mdx)
  ```tsx
  import { evolvePath } from "@remotion/paths";
  import { interpolate, useCurrentFrame } from "remotion";

  export const DrawLine: React.FC = () => {
    const frame = useCurrentFrame();
    const path = "M 0 0 L 100 0";
    const progress = interpolate(frame, [0, 30], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const { strokeDasharray, strokeDashoffset } = evolvePath(progress, path);

    return (
      <svg viewBox="0 0 100 10">
        <path
          d={path}
          stroke="white"
          strokeWidth={2}
          fill="none"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
        />
      </svg>
    );
  };
  ```
- `@remotion/noise`: `noise2D("my-seed", x, y)` returns a number in `[-1, 1]`; also `noise3D`, `noise4D` (simplex-noise based). Deterministic by seed, so safe for rendering. — [noise/noise-2d.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/noise/noise-2d.mdx)
- Randomness: use Remotion's `random()` rather than `Math.random()`. — [flickering.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/flickering.mdx)
- Lottie (`@remotion/lottie`): fetch the JSON under `delayRender()`/`continueRender()`, call `cancelRender(err)` on failure, then `<Lottie animationData={data} style={…} />`. — [remotion-markup/lottie.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/lottie.md)
- Light leaks: `lightLeak({progress, seed?, hueShift?, disabled?})` from `@remotion/effects/light-leak`, applied through the `effects` prop of a canvas-based component such as `<Solid width height effects={[…]} />`; requires Remotion 4.0.500+; drive `progress` 0→1 with `interpolate()`; typically placed inside `<TransitionSeries.Overlay>`. "`lightLeak()` uses WebGL2. Enable WebGL during rendering with `Config.setChromiumOpenGlRenderer("angle")`." — [remotion-markup/light-leaks.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/light-leaks.md)
  ```tsx
  import { lightLeak } from "@remotion/effects/light-leak";
  import { interpolate, Solid, useCurrentFrame, useVideoConfig } from "remotion";

  export const LightLeakOverlay: React.FC<{ seed?: number; hueShift?: number }> = ({
    seed = 0,
    hueShift = 0,
  }) => {
    const frame = useCurrentFrame();
    const { durationInFrames, height, width } = useVideoConfig();

    return (
      <Solid
        width={width}
        height={height}
        effects={[
          lightLeak({
            seed,
            hueShift,
            progress: interpolate(frame, [0, durationInFrames - 1], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }),
        ]}
      />
    );
  };
  ```
- `@remotion/light-leaks` (v4.0.415+) "is deprecated and will no longer be published starting with Remotion 5.0. Migrate to `lightLeak()`… from `@remotion/effects/light-leak`." — [light-leaks/index.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/light-leaks/index.mdx)
- `@remotion/effects` (v4.0.464+) built-ins include colour/tone (`brightness`, `colorCorrection`, `contrast`, `curves`, `levels`, `lut`, `saturation`, `tint`, …), blur (`blur`, `zoomBlur`, `regionBlur`, …), lighting (`dropShadow`, `glow`, `lightLeak`, `shine`, `vignette`, …), distortion (`chromaticAberration`, `fisheye`, `wave`, …), textures (`noise`, `halftone`, `scanlines`, `paper`, …), edges and pixelation. Components accepting `effects`: `<Img>`, `<CanvasImage>`, `<AnimatedImage>`, `<Solid>`, `<HtmlInCanvas>`, `@remotion/media` `<Video>`, `<Gif>`, `@remotion/shapes` components. Ordinary HTML must be wrapped in `<HtmlInCanvas>`. Custom effects via `createEffect()`. — [remotion-markup/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/SKILL.md), [remotion-markup/effects.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/effects.md)
- 3D (`@remotion/three`): wrap content in `<ThreeCanvas width height>` with lighting; no self-running animation and **`useFrame()` from `@react-three/fiber` is forbidden**; animate from `useCurrentFrame()`; any `<Sequence>` inside `<ThreeCanvas>` needs `layout="none"`. — [remotion-markup/3d.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/3d.md)
- Text annotations: `@remotion/rough-notation` provides `<Highlight>`, `<Circle>`, `<Underline>`, `<StrikeThrough>`, `<CrossedOff>`, `<Box>`, `<Bracket>` with a frame-driven `progress` prop. — [remotion-markup/text-highlights.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/text-highlights.md)
- Motion blur: `@remotion/motion-blur` `<HtmlInCanvasMotionBlur>` (must receive `width` and `height`). — [remotion-markup/motion-blur.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/motion-blur.md)

### Inferences
- Effects, light leaks, `<HtmlInCanvas>` and Three.js all depend on WebGL in the render browser. On a GPU-less Linux container in Remotion 4 the default GL backend (`null`) will not provide it; pass `--gl=swangle` (software) or `--gl=angle`. A simple CSS-only design avoids this dependency entirely.
- `@remotion/shapes` exports a `<Circle>` and `@remotion/rough-notation` exports a different `<Circle>`; alias one on import if both are used.

### Gaps
- `@remotion/shapes` component prop signatures (e.g. `<Circle radius fill />`) were not read in detail.
- `<HtmlInCanvas>` depends on a Chromium capability shipped in Remotion's bundled browser; behaviour with a stock system Chromium was not established.

---

## 7. Rendering: CLI, flags, browser, Linux and container pitfalls, zod props

### Takeaway
Render with `npx remotion render <composition-id> out/video.mp4` (always pass the ID; list IDs with `npx remotion compositions`) and QC with `npx remotion still <id> out.png --frame=N` or several frames at once via `render --frames=0,30,90 --image-format=png`. Remotion downloads its own pinned Chrome Headless Shell from `remotion.media` on first render and officially discourages overriding it, but `--browser-executable` / `Config.setBrowserExecutable()` is the documented escape hatch when the download is impossible.

### Cited Findings
- Commands:
  ```bash
  npx remotion compositions                       # list composition IDs
  npx remotion render Reel out/reel.mp4           # H.264 MP4 by default
  npx remotion render Reel out/reel.mp4 --props='{"title":"Hello"}'
  npx remotion render Reel out/reel.mp4 --props=./props.json
  npx remotion still Reel out/frame.png --frame=45
  npx remotion render Reel out/frames --frames=0,30,90 --image-format=png
  npx remotion browser ensure                     # pre-download the browser
  npx remotion studio --no-open                   # preview server, prints URL
  npx remotion versions                           # check version alignment
  ```
  Without a composition ID Remotion shows an interactive picker "or fails in a non-interactive terminal". — [remotion-render/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-render/SKILL.md), [remotion-studio/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-studio/SKILL.md)
- `--frames`: a single number renders a still, `0-9` a range, `100-` from frame 100 to the end; since v4.0.502 a comma list is accepted — a list of individual frames renders an image sequence, multiple ranges are concatenated into one video. Frames are written as `element-[frame].[ext]`, zero-padded to the digits of the highest frame (`--frames=4,30` → `element-04.png`, `element-30.png`); change with `--image-sequence-pattern` (v4.0.313+). — [renderer/src/options/frames.tsx](https://github.com/remotion-dev/remotion/blob/main/packages/renderer/src/options/frames.tsx), [remotion-render/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-render/SKILL.md)
- `--scale`: multiplies output dimensions (1280x720 at `1.5` → 1920x1080); for stills must be > 0 and ≤ 16; default 1. — [cli/still.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/cli/still.mdx)
- `--codec`: `h264` (default), `h265`, `vp8`, `vp9`, `av1`, `prores`, plus `h264-mkv`, `h264-ts`, `gif`. — [encoding.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/encoding.mdx)
- `--crf` (lower = better quality): H264 range 1–51 default 18; H265 0–51 default 23; VP8 4–63 default 9; VP9 0–63 default 28; AV1 0–63 default 30. Cannot be combined with `--video-bitrate`; no CRF for ProRes; with hardware acceleration `required` it throws. — [encoding.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/encoding.mdx)
- `--concurrency`: number of browser tabs rendering in parallel, minimum 1, maximum CPU threads, or a percentage such as `50%`. — [renderer/src/options/concurrency.tsx](https://github.com/remotion-dev/remotion/blob/main/packages/renderer/src/options/concurrency.tsx)
- `--timeout`: milliseconds allowed for `delayRender()` calls to resolve, default `30000`. — [renderer/src/options/timeout.tsx](https://github.com/remotion-dev/remotion/blob/main/packages/renderer/src/options/timeout.tsx)
- `--gl`: `angle`, `egl`, `swiftshader`, `swangle`, `vulkan` (v4.0.41+), `angle-egl` (v4.0.51+). Default in Remotion 4 is `null` ("lets Chrome decide", which does not enable WebGL/WebGPU); default in 5.0 will be `angle` with automatic software fallback; Lambda/Cloud Run default `swangle`. Recommendation in 4.0: desktop `angle`; cloud GPU `angle-egl`; no GPU `swangle` (may be slow). Known `angle` memory leaks on long renders; GitHub Actions fails with `angle` in 4.0 (no GPU). — [open-gl.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/open-gl.mdx), [renderer/src/options/gl.tsx](https://github.com/remotion-dev/remotion/blob/main/packages/renderer/src/options/gl.tsx), [5-0-migration.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/5-0-migration.mdx)
- Other `render` flags in the current docs: `--height`, `--width`, `--fps` and `--duration` (v4.0.424+), `--pixel-format`, `--image-format`, `--jpeg-quality` (`--quality` is struck through), `--output`, `--overwrite`, `--sequence`, `--audio-codec`, `--audio-bitrate`, `--video-bitrate`, `--x264-preset`, `--gop`, `--prores-profile`, `--chrome-mode`, `--every-nth-frame`, `--muted`, `--enforce-audio-track`, `--color-space`, `--hardware-acceleration`, `--log`, `--port`, `--public-dir`, `--chromium-flags` (v4.0.543+), `--disable-web-security`, `--ignore-certificate-errors`, `--enable-multiprocess-on-linux`, `--binaries-directory`, `--rspack`, `--sample-rate`, `--license-key` (v4.0.539+), `--is-production` (v4.0.539+). `--ffmpeg-executable`/`--ffprobe-executable` are struck through. — [cli/render.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/cli/render.mdx)
- Planned for 5.0: unknown CLI flags become errors (exit code 1); in 4.0 they warn and are ignored. — [5-0-migration.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/5-0-migration.mdx)
- Browser: Remotion downloads Chrome Headless Shell into `node_modules/.remotion/chrome-headless-shell/[version]/[platform]/` on first need (not during `npm install`). Pinned Chrome version from Remotion 4.0.540: `158.0.8127.2`. Download hosts to allow: `remotion.media` (default builds), `storage.googleapis.com` (Chrome for Testing and platforms without a Remotion build, e.g. glibc < 2.35 or Alpine), `playwright.azureedge.net` (Linux ARM64 with a numeric revision only). — [miscellaneous/chrome-headless-shell.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/miscellaneous/chrome-headless-shell.mdx)
- Bring your own binary: "If you don't want Chrome Headless Shell… to get installed or your platform is not supported, you need to specify your own Chromium-based browser" via `Config.setBrowserExecutable('/usr/bin/google-chrome-stable')` (CLI) or `browserExecutable` (SSR APIs); the `--browser-executable` flag takes precedence over the config. Warning: "When using a full Chrome binary through `browserExecutable`, rendering behavior may differ between Chrome versions and may be less deterministic than Chrome Headless Shell." Also: "In a future version of Chrome, headless mode in the desktop browser will stop being supported." — [chrome-headless-shell.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/miscellaneous/chrome-headless-shell.mdx), [config.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/config.mdx)
  ```ts
  // remotion.config.ts — only when the bundled download is impossible
  import { Config } from "@remotion/cli/config";

  Config.setBrowserExecutable("/usr/bin/chromium");
  Config.setChromiumOpenGlRenderer("swangle"); // software WebGL on GPU-less hosts
  Config.setOverwriteOutput(true);
  ```
- The official skill takes the opposite default: "Use Remotion's bundled browser for rendering… Do not reuse a recording browser or set `--browser-executable`, `browserExecutable`, or `chromeMode` unless the user explicitly requests a different browser." Best practices also say do not `apt-get install chromium`; run `npx remotion browser ensure` and install the Linux dependencies. — [remotion-render/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-render/SKILL.md), [chrome-headless-shell.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/miscellaneous/chrome-headless-shell.mdx)
- `--chrome-mode`: `headless-shell` (default; faster for CPU-bound rendering, fewer deps) or `chrome-for-testing` (only for GPU-accelerated Linux setups). — [chrome-headless-shell.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/miscellaneous/chrome-headless-shell.mdx)
- Linux: glibc 2.35+ required (Ubuntu 22.04 or newer; Amazon Linux 2023 only on ARM64). Shared libraries for Debian/Ubuntu 22.04: `libnss3 libdbus-1-3 libatk1.0-0 libasound2 libxrandr2 libxkbcommon-dev libxfixes3 libxcomposite1 libxdamage1 libgbm-dev libcups2 libcairo2 libpango-1.0-0 libatk-bridge2.0-0` (Ubuntu 24.04: `libasound2t64` instead of `libasound2`). — [miscellaneous/linux-dependencies.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/miscellaneous/linux-dependencies.mdx)
- Docker: recommended base `node:22-bookworm-slim`, install the libraries above, `npm i`, then `RUN npx remotion browser ensure`. — [docker.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/docker.mdx)
- Multi-process Chromium on Linux is the default since v4.0.137; disable with `--enable-multi-process-on-linux=false` if the environment cannot sandbox. — [miscellaneous/linux-single-process.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/miscellaneous/linux-single-process.mdx)
- Shared-memory frame capture (v4.0.534+) is used with Remotion's own Headless Shell builds on Apple Silicon and Linux; other browsers fall back to JPEG/PNG screenshots. — [chrome-headless-shell.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/miscellaneous/chrome-headless-shell.mdx)
- Props and zod: add `zod` with `npx remotion add zod`; pass `schema={z.object({...})}` to `<Composition>`; top-level must be `z.object()`. In Remotion 4 invalid props log a warning and render anyway; Remotion 5 will fail the render. Input props are **shallow-merged** over `defaultProps` (a nested object replaces the whole default object). Colour pickers via `zColor()` from `@remotion/zod-types`. — [remotion-markup/parameters.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/parameters.md)
  ```tsx
  import { z } from "zod";

  export const ReelSchema = z.object({
    title: z.string(),
    accent: z.string(),
  });

  export const Reel: React.FC<z.infer<typeof ReelSchema>> = ({ title, accent }) => (
    <h1 style={{ color: accent }}>{title}</h1>
  );
  ```
- Transparent output: ProRes 4444 `--image-format=png --pixel-format=yuva444p10le --codec=prores --prores-profile=4444 … out.mov`; WebM `--image-format=png --pixel-format=yuva420p --codec=vp9 … out.webm`. — [remotion-render/transparent-videos.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-render/transparent-videos.md)
- Licence key at render time: companies pass `--license-key=KEY`; free-licence users may pass `--license-key=free-license`; telemetry is only sent when a key is set and never fails a render. — [remotion-render/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-render/SKILL.md), [telemetry.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/telemetry.mdx)
- **Conflict:** the render skill says "Add `--is-production=false` for test renders so that Remotion does not bill them", whereas the telemetry docs and option source say CLI renders "report non-billable development usage by default… Pass `--is-production` to report a production render." — [remotion-render/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-render/SKILL.md); contradicted by [telemetry.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/telemetry.mdx) and [is-production.tsx](https://github.com/remotion-dev/remotion/blob/main/packages/renderer/src/options/is-production.tsx)
- The official skill says to render only when the user explicitly asks ("Render the video", "Export", "Give me the MP4") and otherwise keep Studio open for preview. — [remotion-best-practices/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-best-practices/SKILL.md)

### Inferences
- For an agent in a sandbox where `remotion.media` and `storage.googleapis.com` are blocked, the first render will fail at the browser download; the choices are to allow those hosts, or to point `--browser-executable` at an existing Chromium and accept the documented determinism risk. With a non-Remotion browser, shared-memory capture and `<HtmlInCanvas>` support should not be assumed.
- A cheap QC loop: `npx remotion still <id> out.png --frame=N --scale=0.5` for single frames, or `render --frames=a,b,c --image-format=png --scale=0.5` for a contact sheet, then full render once frames look right.
- Because the Remotion 4 default GL backend does not enable WebGL, any composition using effects, light leaks or Three.js needs an explicit `--gl` choice.
- In a non-TTY shell always pass the composition ID and output path.

### Gaps
- Not tested: whether a stock distro Chromium of a given version actually works with 4.0.549 via `--browser-executable`.
- The `Config.*` equivalents for every flag were not enumerated; only `setBrowserExecutable`, `setChromiumOpenGlRenderer`, `setChromeMode`, `setRspack`, `setVideoImageFormat`, `setOverwriteOutput`, `setDefaultPremountInSeconds`, `setCodec`, `setPixelFormat`, `setProResProfile` were seen in sources.
- Node render API (`bundle()` → `selectComposition()` → `renderMedia()`) signatures were not re-read; note only that 5.0 moves `bundle()`/`getCompositions()` to options objects and requires `inputProps`.

---

## 8. Remotion's official agent-skills repository

### Takeaway
`github.com/remotion-dev/skills` (synced from `packages/skills` in the monorepo, versioned with Remotion — currently 4.0.549) contains 14 skills, with `remotion-best-practices` acting as a router that also embeds copies of the others. It is no longer a flat list of "rule files": guidance is split into skills (create, markup, studio, render, captions, maps, elements, interactivity, saas, docs, license, upgrade, multimedia), each with a `SKILL.md` plus topic files.

### Cited Findings
- Install: `npx remotion skills add` (inside a Remotion project), `npx skills add remotion-dev/skills`, `gh skill install remotion-dev/skills`, or `npx create-video@latest --skills`. Supported agents named: Claude Code, Codex, Cursor, Grok Build, Kimi Code, OpenCode. — [skills README](https://github.com/remotion-dev/skills/blob/main/README.md), [agents/skills.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/agents/skills.mdx)
- Top-level skills: `remotion-best-practices`, `remotion-captions`, `remotion-create`, `remotion-docs`, `remotion-elements`, `remotion-interactivity`, `remotion-license` (v4.0.540+), `remotion-maps`, `remotion-markup`, `remotion-multimedia`, `remotion-render`, `remotion-saas`, `remotion-studio`, `remotion-upgrade`. — [skills tree](https://github.com/remotion-dev/skills/tree/main/skills)
- **remotion-best-practices** (router): preserve user edits made outside the conversation; route to the right sub-skill; open Studio once the project runs (`npx remotion studio`, or `--no-open` with an in-app browser; compositions at `/[composition-id]`); "Only render if the user is very explicit in asking for it"; to host Studio run `npx remotion bundle` and publish `build/`. — [SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-best-practices/SKILL.md)
- **remotion-create**: scaffold commands (section 1); open Studio before building; follow markup rules; `video-layout.md` ("You are designing a video, not a webpage"; safe area 80px sides / 100px top-bottom at 1080 wide; headline ≥ 84px, supporting ≥ 44px; one focal point per scene; no redundant elements); `tailwind.md` (Tailwind allowed if installed, never `transition-*`/`animate-*`). — [remotion-create](https://github.com/remotion-dev/skills/tree/main/skills/remotion-create)
- **remotion-markup** `SKILL.md`: frame-driven animation only; inline `interpolate()`; `scale`/`translate`/`rotate` over `transform`; `public/` + `staticFile()`; `@remotion/media` for video/audio; `<CanvasImage>`/`<AnimatedImage>`; effects catalogue; `npx remotion add`. Topic files:
  - `timing.md` — clamped `interpolate()`, `Easing.spring`/`Easing.bezier`, multi-keyframe, `perceptual-scale`, `posterize`.
  - `timing-props.md` — `from`/`trimBefore`/`durationInFrames`/`playbackRate`/`loop` semantics and order.
  - `sequencing.md` — choose the timing boundary: props on the item, shared `<Sequence>`, `<Track>`, or `TransitionSeries`.
  - `compositions.md` — `<Composition>`, `<Still>`, `<Folder>`, inline `defaultProps`, nesting via `<Sequence width height>`.
  - `connected-compositions.md` — scenes with their own Studio timeline via `Interactive.create()`.
  - `multi-scene-video.md` — one component per scene; `Track` or `TransitionSeries`.
  - `transitions.md` — section 3.
  - `embedding-videos.md`, `audio.md` — section 4.
  - `video-editing.md` — each independently editable clip as its own JSX node.
  - `calculate-metadata.md` — dynamic duration/dimensions/props.
  - `parameters.md` — zod schema, `zColor()`.
  - `images.md`, `gifs.md` — sizing, dynamic paths, `getImageDimensions`, `<AnimatedImage>` props (`fit`, `loopBehavior`).
  - `google-fonts.md`, `local-fonts.md`, `measuring-text.md`, `measuring-dom-nodes.md` — section 6.
  - `effects.md`, `color-correction.md`, `html-in-canvas.md`, `motion-blur.md`, `light-leaks.md` — canvas/WebGL effects; need WebGL enabled for renders.
  - `cropping.md` — `cropLeft/Right/Top/Bottom` props.
  - `text-highlights.md` — `@remotion/rough-notation`.
  - `3d.md`, `lottie.md` — section 6.
  - `sfx.md` — hosted sound effects on `remotion.media`.
  - `audio-visualization.md` — `useWindowedAudioData()` from `@remotion/media-utils`.
  - `ffmpeg.md`, `silence-detection.md` — bundled FFmpeg; `loudnorm` + `silencedetect` workflow.
  - `video-matting.md` — `@remotion/video-matting` background removal, processed once and reused.
  - `arabic-text.md` — `dir="rtl"`, animate by word, keep letters joined.
  — [remotion-markup](https://github.com/remotion-dev/skills/tree/main/skills/remotion-markup)
- **remotion-interactivity**: make markup editable in Studio by default; structure code around what the user should select/move/trim; inline literal values; `timeline-structure.md`; `inline-effects.md` (effects arrays must not be computed). — [remotion-interactivity](https://github.com/remotion-dev/skills/tree/main/skills/remotion-interactivity)
- **remotion-captions**: `Caption` type; `transcribe-captions.md`, `display-captions.md`, `import-srt-captions.md` (section 5). — [remotion-captions](https://github.com/remotion-dev/skills/tree/main/skills/remotion-captions)
- **remotion-render**: bundled browser only; always pass composition ID; `--props`; licence key; `still`; `--frames`; `transparent-videos.md`; `opentimeline.md` (export editable OpenTimelineIO timelines for Resolve/Premiere). — [remotion-render](https://github.com/remotion-dev/skills/tree/main/skills/remotion-render)
- **remotion-studio**: `npx remotion studio [--no-open] [--port] [--log] [--force-new]`. — [remotion-studio/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-studio/SKILL.md)
- **remotion-docs**: search docs through an Algolia endpoint and fetch any docs page as Markdown by appending `.md` to the URL (e.g. `https://www.remotion.dev/docs/sequence.md`); "Implement using the current documentation rather than memorized API knowledge." — [remotion-docs/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-docs/SKILL.md)
- **remotion-multimedia**: Mediabunny snippets for audio duration, video duration, video dimensions. — [remotion-multimedia](https://github.com/remotion-dev/skills/tree/main/skills/remotion-multimedia)
- **remotion-elements**: install reusable components with `npx remotion elements use <element-page-url>`; register libraries with `npx remotion elements add-library`; installing copies source into the project. — [remotion-elements/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-elements/SKILL.md)
- **remotion-maps**: choose one technique — static map, Mapbox (needs key), MapLibre, MapTiler, or CesiumJS 3D flyover. — [remotion-maps/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-maps/SKILL.md)
- **remotion-saas**: templates, `<Player>`, rendering on Lambda/Vercel/Cloudflare/Express/client-side. — [remotion-saas/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-saas/SKILL.md)
- **remotion-license**: points to licence docs; with the Remotion MCP server can open Stripe Checkout and manage team members. — [remotion-license/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-license/SKILL.md)
- **remotion-upgrade**: section 1. — [remotion-upgrade/SKILL.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-upgrade/SKILL.md)
- Docs side: `packages/docs/docs/agents/` holds `skills.mdx`, per-agent plugin pages (Claude Code, Codex, GitHub Copilot, Grok Build, Kimi Code, MiniMax Code), `skills-over-mcp.mdx`, `webmcp.mdx`; `packages/docs/docs/ai/` holds `generate.mdx` ("Generate Remotion Code using LLMs"), `chatbot.mdx`, `bolt.mdx`, `dynamic-compilation.mdx`, `ai-saas-template.mdx`. — [agents dir](https://github.com/remotion-dev/remotion/tree/main/packages/docs/docs/agents), [ai dir](https://github.com/remotion-dev/remotion/tree/main/packages/docs/docs/ai)

### Inferences
- The simplest way to keep a custom skill current is to vendor or install the official skills and add project-specific rules on top, since the official set is re-versioned with every Remotion release.
- Three official rules conflict with a headless batch pipeline and need a deliberate override: "only render when explicitly asked", "always open Studio", and "never set `--browser-executable`".
- Minor inconsistencies inside the official skills worth knowing: the transparent WebM section sets `defaultCodec: "vp8"` under a VP9 heading; `calculate-metadata.md` hard-codes 30 fps; captions `display-captions.md` routes through a networked Elements install.

### Gaps
- `remotion.dev/docs/ai` pages (`generate.mdx` system prompt etc.) were listed but not read in full.
- Not every topic file was read end to end (`effects.md`, `video-editing.md`, `timeline-structure.md`, `opentimeline.md`, maps techniques were skimmed by heading only).

---

## 9. Licence terms and pricing

### Takeaway
Remotion is free (including commercial use and automation) for individuals, for-profit organisations with up to 3 employees, non-profits, and evaluators; any larger for-profit organisation needs a Company License. Company pricing is $25/month per creator seat ("Remotion for Creators") and/or $0.01 per render with a $100/month minimum ("Remotion for Automators"); Enterprise starts at $500/month.

### Cited Findings
- Free Licence eligibility: "an individual; a for-profit organization with up to 3 employees; a non-profit or not-for-profit organization; evaluating whether Remotion is a good fit, and are not yet using it in a commercial way." Commercial use is permitted. Disallowed: copying or modifying Remotion to sell, rent, license, relicense or sublicense a derivative of Remotion. — [LICENSE.md](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md)
- "You are required to obtain a Company License to use Remotion if you are not within the group of entities eligible for a Free License." The licence "will slightly change" in 5.0. — [LICENSE.md](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md)
- Eligibility depends on total company headcount, not the number of Remotion users: a 20-person company where one person uses Remotion needs a Company License (1 seat, $25/month). Single-person incorporated companies with headcount ≤ 3 are free. — [license/faq.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/faq.mdx)
- No functional difference between Free and Company licences; no account or contact needed for the Free Licence; automation and SaaS are allowed under the Free Licence. — [license/faq.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/faq.mdx)
- Pricing: **Creators** "$25/month per person who makes videos with Remotion, whether by writing code, using agentic coding tools or editing in the Remotion Studio." **Automators** "$0.01 per render, with a minimum spend of $100/month." Both can be combined; a combined $100/month minimum applies. — [license/faq.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/faq.mdx)
- Pricing calculator source: `SEAT_PRICE = 25`, `RENDER_UNIT_PRICE = 10` per 1,000 renders, `Math.max(100, basePrice)` when automation is selected, Enterprise "Starting at $500 per month". — [FreePricing.tsx](https://github.com/remotion-dev/remotion/blob/main/packages/promo-pages/src/components/homepage/FreePricing.tsx)
- Seats: "AI agents. Only the people using them need a Seat." No seat needed for reviewers or developers building an automation. — [license/faq.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/faq.mdx)
- "Automation" = owning code that programmatically calls `renderMedia()`, `renderStill()`, `renderFrames()`, the Lambda/Cloud Run/Vercel/web render APIs, `npx remotion render`, `npx remotion still`, or uses `<Player>`. — [license/faq.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/faq.mdx)
- A render = one successful video, audio file, GIF or image sequence; "Still renders don't count as renders (new as of November 2026)"; Studio/Player previews do not count. — [license/faq.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/faq.mdx)
- Non-profits qualify regardless of headcount, but government bodies, educational institutions, commercial subsidiaries and trade associations need written permission. — [license/faq.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/faq.mdx)
- 5.0 plan: telemetry (passing a licence key to renders) becomes mandatory for Company License holders. — [5-0-migration.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/5-0-migration.mdx)

### Inferences
- A solo operator or a business of up to 3 people producing videos (including selling them, or selling packs of rendered videos) falls under the Free Licence on these terms. Selling Remotion **source templates** as a product is a different question; the licence's restriction is on selling derivatives of Remotion itself, and the FAQ's "small commercial restrictions" section was not read, so this needs checking before any template-pack product launches.

### Gaps
- The FAQ section "What kind of commercial use is allowed?" and the full Terms and Conditions (`terms.mdx`) were not read; edge cases such as reselling templates, client work for larger companies, and agencies are not covered here.
- Annual billing or discounts were not looked up.

---

## 10. Output specs for Reels / TikTok / Shorts

### Takeaway
1080x1920 at 30 fps, H.264 MP4 is the standard vertical target and matches Remotion's defaults (`h264`, CRF 18). Safe-zone pixel figures vary between third-party guides and no official organic-post spec was found, so treat the numbers below as conservative working margins, not platform rules.

### Cited Findings
- Remotion's own layout guidance for 1080px-wide video: key text at least 80px from the sides and 100px from top and bottom; headline ≥ 84px; supporting text ≥ 44px. — [remotion-create/video-layout.md](https://github.com/remotion-dev/skills/blob/main/skills/remotion-create/video-layout.md)
- Remotion composition settings for a vertical short: `width={1080} height={1920} fps={30}`; default codec `h264`, default H.264 CRF 18. — [encoding.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/encoding.mdx)
- Third-party safe-zone figures from a single web search (pages not opened; figures are from the search summary and disagree with each other):
  - TikTok: roughly 108px blocked at top, 320px at bottom, 120px at right, 60px at left (about a 900x1492 safe area).
  - Instagram Reels: one guide gives about 210px top, 310px bottom, 84px right; ad-tool sites citing Meta's ad specs give about 269px top, 672px bottom, 65px each side.
  - YouTube Shorts: one guide gives about 120px top, 300px bottom, 96px right; another gives 288px top and 672px bottom.
  — [adaptlypost 2026 guide](https://adaptlypost.com/en/blog/social-media-safe-zones-2026-complete-guide), [adwave safe-zone tool](https://adwave.com/tools/safe-zones), [reap.video guide](https://reap.video/blog/short-form-video-safe-zones)
- The search summary noted that Meta, Google and TikTok publish safe-zone resources primarily for ads, and that such figures should not be presented as permanent rules for organic posts. — [reap.video guide](https://reap.video/blog/short-form-video-safe-zones)

### Inferences
- A cross-platform working rule that satisfies the stricter organic figures above: keep text and faces inside roughly the central 900x1300 area — about 90px from the left, 130px from the right, 270–290px from the top and 330px or more from the bottom — and place captions in the lower-middle band (roughly y = 1150–1500 on a 1920 canvas), never in the bottom 320px. For paid placements on Meta, the much larger ~670px bottom margin applies. These are derived working numbers, not a platform spec.
- Captions for sound-off viewing: 2–4 words per page (`combineTokensWithinMilliseconds` around 800–1200), font size 64–84px at 1080 wide with a heavy weight and stroke or shadow, consistent with Remotion's 84px headline minimum.
- Example render command for a short (untested):
  ```bash
  npx remotion render Reel out/reel.mp4 --codec=h264 --crf=18
  npx remotion still Reel out/qc.png --frame=45 --scale=0.5
  ```

### Gaps
- No official TikTok, Instagram or YouTube documentation for organic safe zones, maximum bitrate, or recommended audio settings was retrieved; the third-party pages were not opened, so attribution of individual figures to individual URLs is approximate.
- Platform maximum durations and file-size limits were not researched.
- 60 fps versus 30 fps platform handling was not researched; 30 fps is asserted as the common default only by convention.
