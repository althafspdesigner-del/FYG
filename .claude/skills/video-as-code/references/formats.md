# The four formats

Each section is: what makes the format work, the inputs you need, the build steps, and the checks specific to it. Numbers referred to here are in `craft.md`.

## Contents

1. Explainer (voice-led, continuous picture)
2. Product demo
3. Talking head
4. Montage
5. Other sizes and re-cuts

---

## 1. Explainer

**What makes it work.** A voice carries the story and the picture changes on the exact word that names each thing. The picture is *one continuous world*: a camera travels between "stations" instead of cutting between slides, so the viewer never gets a natural point to swipe away.

**Inputs.** A topic, an article or link, or the user's own script. If you research the topic, keep a short list of sources and put no fact on screen you cannot trace to one.

**Steps.**

1. Write `src/videos/<name>/script.txt`. Open with a question or a claim that needs resolving; have the subject on screen before the first word finishes. End on the point, not on a summary.
2. Timings: `npm run voice` if a key is available, otherwise `npm run estimate`.
3. Beat sheet: for each sentence list the nouns and numbers, and decide the visual for each. Group them into 3–6 stations (one idea per station).
4. Lay stations out on a grid in world space, at least one frame-width or frame-height apart (the example uses x = 540 / 2000, y = 960 / 3100). Draw each station around its coordinate inside the content box.
5. Write `shots`: one camera move just before each station's first word (`cue.at(...) - 6`), plus one or two small pushes within a station on emphasis words.
6. Give every element `delay={cue.at('its word')}`. Draw the subjects themselves — a coin, a battery, a map, a chart — as SVG or styled divs; avoid generic icons standing in for the thing.
7. Add `<Captions>` and, if there is a voice file, `<Audio>`.
8. Length is `makeCues(words, fps).total(1.2)`.

**Checks.** On the sheet, no two adjacent tiles should look the same. Each station's last element should be on screen for at least half a second before the camera leaves. Read the captions against the pictures: when the caption says the word, is the thing visible?

**When the real voice arrives.** Run `npm run voice`, set the voice path, re-render the sheet. Cue names stay valid; only frames move. Look for stations that are now too short or too long and adjust the script or add a beat.

---

## 2. Product demo

**What makes it work.** The viewer watches one task succeed. The interface is recognisably the real product, large enough to read, and the camera always shows the part being used.

**Inputs.** The product's URL, repo, screenshots or a screen recording, and the one task to show. If you have a repo or site, read the actual components and copy their labels, layout, colours and radii. If you only have a recording, you can play it inside `<Browser>`/`<Phone>` with `<Footage>` and add camera moves, callouts and captions on top instead of redrawing.

**Steps.**

1. Decide the story in three parts: the problem in one line (≤ 2 s), the task performed, the result and call to action.
2. Write the beats as a named object of frame numbers at the top of the file (`const B = {ui: 50, clickNew: 96, …}`). Every later number refers to a beat, so re-timing is one edit.
3. Build the interface as a normal React component at its natural pixel size inside `<Browser>` or `<Phone>`. State changes are functions of the frame: `frame >= B.sent`.
4. Place it in a `<Camera captions={false}>` world. Work out the world coordinates of the things the cursor touches (frame position + offsets inside the interface) and write `Cursor` steps and camera `shots` from them.
5. Add one `<Callout>` for the result that matters. Add `<Sfx>` on clicks and on the result.
6. Open on the problem line over the background, bring the interface in by 1.5–2 s, close on a one-line benefit and the URL.

**Checks.** Render a dense strip across each click (`--from <click-8> --to <click+16>`): the cursor must be on the control when it presses, and the response must follow the click, not precede it. Check with big tiles that interface text is readable at the zoom used. Confirm nothing in the interface is invented: every label should exist in the real product.

**Vertical version.** Use `<Phone>` if the product has a mobile layout. For a desktop product on a vertical frame, keep the browser but zoom much further (the frame is only 1080 wide): show one panel at a time and let the camera do the travelling.

---

## 3. Talking head

**What makes it work.** The speaker never waits: pauses are gone, framing changes every sentence, captions make it watchable without sound, and a graphic appears whenever they mention something that can be shown.

**Inputs.** The footage in `public/footage/`. Run `npm run probe` first: note duration, size and frame rate. If the footage is landscape and the output is vertical, `objectFit: 'cover'` crops the sides; check the speaker stays in frame and shift with `objectPosition` if needed.

**Steps.**

1. `npm run transcribe -- public/footage/take.mp4 --out src/videos/<name>/words.json`. Read the transcript; fix names and numbers in the `text` fields.
2. `npm run silences -- public/footage/take.mp4`. Paste the `keep` array into `KEEP`. Read it against the transcript and delete ranges that are false starts or repeated sentences. `tighten()` then moves the word timings onto the cut timeline for you.
3. Set `FOOTAGE`. Length is `makeCues(words, fps).total(0.6)`.
4. Punch-ins: write a `useZoom` list that alternates tight and wide on the emphasis word of each sentence.
5. Overlays: one keyword card, number, or small diagram per idea, entering on its word and leaving before the next idea. Keep them in the upper part of the safe area, clear of the face. For anything longer than a keyword, cut away to a full-screen graphic for 1.5–3 s while the voice continues.
6. `<Captions variant="pop">`. Add a name line for the first 3 seconds only if the speaker is not well known to the audience.
7. Sound: none is needed beyond the voice. A quiet music bed and a soft `pop` on overlays are optional.

**Checks.** Sheet a strip across two or three cut points: no half-words in captions, no frame of black between segments. Make sure captions and overlays never cover the mouth or eyes. Watch total length against the original; removing pauses usually takes 15–30% off.

---

## 4. Montage

**What makes it work.** Every cut is on the beat and every shot is moving. Rhythm does the persuading; text is minimal.

**Inputs.** Images or clips in `public/`, and a music track the user has the right to use. You need the track's tempo (BPM) and where its first beat falls; ask the user, or measure by finding the first loud transient with `npm run silences` (the end of the first silence is the first beat).

**Steps.**

1. Fill in `MONTAGE` (`bpm`, `offsetSeconds`, `music`, `shots`). Order shots to tell a small story: establish, build, peak, resolve.
2. Give each shot a length in beats. Use mostly 1 and 2, and a 4 for the shot you want remembered. Put the best image on the strongest beat (a downbeat or the drop).
3. Give each shot a `move` that differs from its neighbour's.
4. One or two words per shot at most, or none. End on a title that lands on a downbeat.
5. Video clips are muted by default so the music is clean.

**Checks.** `npm run sheet -- Montage --count 24 --cols 8`: every shot should appear, none should be a near-duplicate of its neighbour, and labels should be readable over the image (add a gradient under them if not). Compare cut frames to the beat grid: cut N should be at `round(offset·fps + beats·60/bpm·fps)`.

---

## 5. Other sizes and re-cuts

- A second aspect ratio is a second entry in `Root.tsx` pointing at the same component with a different `FORMATS` value. Components that use `SafeArea`, `Camera` and `contentBox` adapt; check the sheet for each size, because a layout that works at 9:16 rarely survives 16:9 untouched.
- A shorter cut for another platform is a new script and a new video folder that reuses stations, not a time-stretched version of the long one.
- Series (the same format every week): keep the theme and the reusable stations in shared files, and make each episode only a script, `words.json` and a small scene file.
