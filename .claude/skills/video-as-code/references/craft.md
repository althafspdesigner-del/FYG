# Craft numbers

Use these as defaults. They come from published motion guidelines (Material Design) and from measurements that authors of public video skills made on their own reels; treat them as well-tested starting points, not laws. Where sources disagree the starter takes the cautious value.

All frame counts assume 30 fps.

## Contents

1. Motion
2. Pacing and structure
3. Type and layout
4. Safe zones
5. Colour and depth
6. Captions
7. Audio
8. Format-specific numbers

## 1. Motion

| Thing | Value |
|---|---|
| Typical entrance | 8–12 frames (≈270–400 ms), decelerating |
| Typical exit | 5–7 frames (≈200 ms), accelerating; exits are faster than entrances |
| Median move in a designed film | about 10 frames |
| Stagger between siblings (words, list items) | 2–4 frames for one phrase; 6–12 frames for separate beats |
| Lead before a spoken word | start the entrance 2–4 frames before the word so it *lands* on the word |
| Overshoot / bounce | under 1 in 10 moves; one hero moment per scene |
| Simultaneous movers | one hero plus supporting elements; if three things move at once the eye follows none |
| Camera move between stations | 18–28 frames; then a slow creep (about 1% scale per second) while held |
| Hold after the last element settles | at least 12 frames before the next change |

Springs in `src/motion.ts`, by meaning:

- `SPRING.smooth` `{damping: 200}` — text and layout. No overshoot.
- `SPRING.snappy` `{damping: 22, stiffness: 220, mass: 0.8}` — UI, small objects, captions.
- `SPRING.bouncy` `{damping: 11, stiffness: 170}` — the one hero moment.
- `SPRING.heavy` `{damping: 26, stiffness: 90, mass: 1.6}` — big panels, bars, camera.

Prefer transform (position, scale) to opacity alone. A pure fade reads as a slideshow; roughly six moves to every fade is a healthy ratio. Cut or move the camera *during* motion, not after everything has stopped.

Nothing should ever be perfectly still: backgrounds drift, held objects float a few pixels, the camera creeps.

## 2. Pacing and structure

- The proposition lands in the first 1–3 seconds. Frame 0 already shows the subject, already moving. No intro card.
- Voice-led explainers: a new visual on roughly every named thing; never more than about 3 seconds without a change.
- Talking-head reels measured at about 1.1–1.4 seconds per framing change, with the first change inside the first second.
- Designed product films cut or change every 0.3–2.3 seconds. Product-promo first drafts are reliably too fast: give each UI action at least 12 frames and each result at least 20 frames on screen.
- Call to action: at most a quarter of the runtime. End hold: 0.6–1.4 seconds.
- Speaking rate: 150–170 words per minute. 30 s ≈ 75–85 words; 60 s ≈ 150–170 words.
- Length: say it in the shortest time that works. 20–45 s suits most reels; the vendor examples that inspired this workflow ran 78–127 s, which works only when every second carries a new picture.

## 3. Type and layout

Measured on a 1080-wide frame:

| Text | Minimum | Starter default |
|---|---|---|
| Headline / hook | 80 px | 96–118 px |
| Narrative text the viewer must read | 56–64 px | 60–68 px |
| Supporting text, labels | 32 px | 34–46 px |
| Captions (pop style) | 64 px | 78 px |
| Text inside a redrawn interface | readable after the camera zoom; zoom until UI text is ≥ 28 px on the frame | — |

- At most about 7 words on screen at once outside captions; a headline is 2–6 words.
- Line length under about 22 characters at headline size on a vertical frame.
- One accent colour for emphasis; highlight the one or two words that carry the meaning, not whole lines.
- Left-align body content; centre only short single statements.
- Give a scene one clear reading order: small label, headline, then the picture.
- Check sizes on the rendered frame, not in code. Use `npm run sheet -- <id> --tile 540`.

## 4. Safe zones

Published safe-zone figures for Reels, TikTok and Shorts conflict with each other and no platform publishes an official one for ordinary posts, so the starter is conservative.

Vertical 1080×1920 (in `src/theme.ts`):

| Edge | Keep clear | Why |
|---|---|---|
| Top | 260 px | account row, search, "Following / For you" |
| Bottom | 480 px | caption text, audio row, progress bar |
| Right | 160 px | like / comment / share column |
| Left | 70 px | margin |

Captions sit in a 240 px band at the bottom of that safe area, and scene content stays above it. That leaves a content box of 850 × 940 px. `contentBox()` and `<Camera>` do this arithmetic for you.

Landscape and square use 70–110 px margins.

## 5. Colour and depth

- A palette is: one background, one surface, one text colour, one muted text colour, one accent. Add a second accent only for a real contrast (before/after, good/bad).
- Dark backgrounds are forgiving; on light backgrounds lower shadow strength and avoid pure white (#F7F8FA reads better on phones).
- Text contrast at least 4.5:1 against what is directly behind it. Over footage, add a stroke or a dark gradient, never trust the footage.
- Depth comes from layering: a soft moving light in the background, a vignette, large soft shadows under objects. Avoid glow, neon outlines and gradient-filled text.

## 6. Captions

- 1–3 words per page for reels (`variant="pop"`); a single quieter line for product films (`variant="line"`).
- The active word changes colour; do not animate every word's position.
- Break pages on pauses and sentence ends, not in the middle of a phrase.
- Keep a page up until the next one starts so captions do not flicker.
- Never place captions over a speaker's mouth; on talking-head footage keep them in the lower third above the platform caption area.
- One caption style per video.

## 7. Audio

- Voice is the reference level. Music sits about 11 dB below it (a linear volume near 0.28); anywhere from 9 to 14 dB under is normal.
- With no voice, music can run at 0.6–0.8.
- Finished file: about −14 LUFS integrated, true peak no higher than −1 dBTP.
- Sound effects belong on visible actions (a click, a landing, a camera move), not on every cut. Keep them quieter than you think: 0.3–0.5.
- Encoded audio lands roughly one frame late, so `<Sfx>` places sounds one frame early.
- On a montage, measure where the first beat is in the music file. Do not assume it is at zero.

## 8. Format-specific numbers

**Talking head**

- Remove pauses longer than about 0.45 s (threshold around −32 dB); leave about 0.08 s of padding so words are not clipped.
- Punch-in zooms: 1.10–1.20×, landing within 3–4 frames like a cut, anchored on the eyes (upper third), alternating tight and wide so each sentence gets a new framing.
- An overlay graphic or keyword every sentence or two; it appears on the word and leaves before the next idea.

**Product demo**

- Cursor travel between targets: 12–22 frames. Pause 4–6 frames on the target before the click; the interface responds 4–6 frames after it.
- Typing: 2–3 frames per character.
- Zoom so the element being used fills a third to a half of the frame: usually 1.4–1.8× on a full browser window.
- One task, start to finish. Three clicks shown clearly beat ten shown fast.

**Montage**

- Every cut on a beat. At 120 BPM a beat is 15 frames.
- Vary shot length (1, 2, 4 beats); a constant length feels mechanical.
- Each shot moves from its first frame (slow push, pull or drift of 6–10%).
- Shortest readable shot: about 8 frames for a familiar image, 15+ for anything with text.
