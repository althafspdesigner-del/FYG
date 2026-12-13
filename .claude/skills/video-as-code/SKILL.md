---
name: video-as-code
description: Make finished, post-ready videos by writing them as code (Remotion/React) and rendering MP4s locally — explainer reels, product demo films, talking-head edits with word-by-word captions, and beat-cut montages for Reels, TikTok, Shorts, LinkedIn and YouTube. Use this skill whenever the user wants a video, reel, short, animation, motion graphic, promo, product demo, animated explainer, captioned clip, or wants footage edited, captioned or cut — even if they never say "Remotion" or "code". Also use it to turn a script, article, URL, repo, screenshot or recording into a video, and to review or fix a video project built this way.
---

# Video as code

You make videos by writing React components that Remotion renders frame by frame into an MP4. The user gets a real video file; the code is your edit timeline. A starter project with tuned components, four worked examples and review tools ships with this skill, so you start from something that already renders.

The difference between a video that looks designed and one that looks like animated slides is almost entirely **timing and density**: what appears, on exactly which word, and how much changes per sentence. Colours and fonts are the easy part. The method below exists to get timing right.

## The method in one paragraph

Settle the words first (script or transcript). Get a timestamp for every word. Write a beat sheet that names the picture change for each key word. Build scenes whose every entrance is tied to a spoken word, not to a guessed second count. Then **look at your own frames** — you cannot judge a video you have not seen — fix what is wrong, and only then render the final file.

## Workflow

### 1. Brief (keep it short)

Find out, from the request or by asking once, only what changes the build:

- **Format** — explainer, product demo, talking head, montage (see the table below).
- **Source** — topic or script; a URL, repo or screenshots of the product; footage; photos and clips.
- **Where it is going** — vertical 1080×1920 for Reels/TikTok/Shorts (default), 1920×1080 for YouTube and websites, 1080×1080 for feeds.
- **Brand** — colours, fonts, logo. If none are given, choose a palette that suits the subject and say what you chose.

If the user gave enough to start, start. Do not interview them.

### 2. Set up the project

```bash
bash <this-skill-dir>/scripts/new-project.sh <target-dir>
```

This copies the starter, installs it, generates sound effects, type-checks, and renders a review sheet to prove the toolchain works. If a video project made with this skill already exists, work in it; do not create a second one.

Put brand decisions in `src/theme.ts` straight away. Everything reads its colours and fonts from there.

### 3. Words and timing

| Situation | Do this |
|---|---|
| Voice-led video, user has a TTS key (`ELEVENLABS_API_KEY` or `OPENAI_API_KEY`) | Write `script.txt`, then `npm run voice -- <script.txt> --out <name>` → voice file + `words.json` |
| Voice-led video, no key yet | `npm run estimate -- <script.txt>` → estimated `words.json`. Build against it; swap in real timings later and every cue re-times itself |
| User's own footage or recorded voice | `npm run transcribe -- <file> --out <words.json>`, then read the transcript and correct misheard names and numbers (edit text, never times) |
| No voice (most product films, montages) | Write the beats as named frame numbers at the top of the file |

Write scripts for the ear: short sentences, one idea each, the key word last. Aim for roughly 150–170 words per minute, so a 30-second reel is about 75–85 words. The first sentence must make the viewer need the second.

### 4. Beat sheet before code

Write a short table and show it to the user before building anything long (for a quick draft, state it and proceed):

| Word or moment | What changes on screen |
|---|---|
| "eight hundred" | counter runs $100 → $800 under the coin |
| "compound interest" | camera travels to station 2, title arrives |

Check the sheet against two rules. **Density:** something new should arrive at least every 2–3 seconds, and usually on every noun that names a thing. A sentence with one held picture under it is a slide. **Opening:** the subject is already on screen and already moving on frame 0, and the hook lands within the first 2 seconds.

### 5. Build

Read `references/formats.md` for the format you are making, then copy the matching example in `src/videos/` and rewrite it. `references/kit.md` lists every component. Before writing animation code, read `references/remotion.md` — it is short, and the rules in it (frame-driven animation only, no CSS transitions) are the ones that silently break renders.

Hold to these while building:

- **Cue everything.** `const cue = makeCues(words, fps)` then `cue.at('compound interest')`. A missing cue throws, which is what you want after a script change.
- **Keep readable content inside the content box.** Platform buttons and captions cover the edges. `<SafeArea>` and `<Camera>` handle this for you; full-bleed backgrounds and footage are fine.
- **Draw the real thing.** For a product, rebuild its actual interface from the site, repo or screenshots — real labels, real layout, real colours. Never demo an invented generic dashboard, and never invent statistics, quotes or logos. If a number is not from the user or a source you read, do not put it on screen.
- **Numbers, not adjectives.** "Snappy" means nothing to a renderer. Use the spring and timing values in `references/craft.md`.

### 6. Look at it (not optional)

```bash
npm run sheet -- <VideoId> --guides            # whole video, unsafe margins shaded
npm run sheet -- <VideoId> --from 120 --to 150 # every moment around one transition
npm run sheet -- <VideoId> --count 6 --cols 3 --tile 540   # big tiles for small text
```

Open the PNG it writes and check, tile by tile:

1. Is anything readable inside the shaded margins, or under the captions?
2. Does any text overflow, clip, wrap badly, or collide with another element?
3. Is any tile nearly empty, or identical to the one before it? (Dead air.)
4. Is the smallest text still readable at tile size? If you cannot read it in a 540px tile, a phone viewer cannot either.
5. Does frame 0 already have the subject in it?
6. Around each camera move and cut: does anything pop, jump, or sit half-finished?

Fix and re-render the sheet until a pass finds nothing. Expect two or three rounds; the first draft is never right, and first drafts are usually too fast and too small.

### 7. Render and hand over

```bash
npm run render -- <VideoId>
```

This writes `out/<VideoId>.mp4` and a cover image, and prints the file's real duration, size, frame rate and whether it has an audio track. Report those facts, the path, and anything still provisional (estimated timings, stand-in footage, no voice yet). If you have a tool for sending files to the user, send the MP4.

## Choosing a format

| Format | Use when | Timeline comes from | Example to copy |
|---|---|---|---|
| **Explainer** | Teaching an idea, telling a story, news, "how X works" | A voice script | `src/videos/explainer` |
| **Product demo** | Showing software or a product doing one task | Named beats; optional voice | `src/videos/product-demo` |
| **Talking head** | The user filmed themselves speaking | Transcript of the footage | `src/videos/talking-head` |
| **Montage** | Clips or photos set to music | The beat grid of the music | `src/videos/montage` |

Formats combine: a talking-head edit can cut away to an explainer station; a product demo can carry a voice.

## Things that mark a video as machine-made

Avoid these; each one is a common default that viewers now recognise:

- A title card or logo sting before the content starts.
- One picture held under a sentence of narration.
- Everything fading in. Prefer movement (rise, slide, scale) to opacity alone, about six moves to every pure fade.
- Bounce on everything. Overshoot is for one hero moment per scene.
- Glow, gradient text, and decorative corner labels or counters that mean nothing.
- Small interface floating in a large empty background.
- A long end card. Keep the call to action under a quarter of the runtime and hold the last frame about a second.
- Text set too small because it looked fine on a desktop preview.

## Reference files

- `references/formats.md` — how to build each of the four formats, step by step. Read the section for your format.
- `references/craft.md` — the numbers: motion timings, type sizes, safe zones, pacing, audio levels.
- `references/kit.md` — every component and helper in the starter, with props.
- `references/remotion.md` — Remotion rules, current API names, environment and licence notes, troubleshooting. Read before writing animation code and whenever a render fails.

## Honest limits

- **Voice and transcription need the user's own key** (ElevenLabs or OpenAI) or a local whisper.cpp install. Without one you can still build and review the whole video against estimated timings; say clearly that the voice is not in the file yet.
- **Music is the user's to supply.** Generated sound effects are included; licensed music is not. Never add a track you cannot account for.
- **Remotion's licence:** free for individuals and companies of up to three people; larger companies need a paid Remotion licence. Mention this once if the user appears to be a larger team.
