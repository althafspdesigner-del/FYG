# Keyframes (getkeyframes.com): production method as described in its public guides (read Dec 13, 2026)

**How to read these notes (provenance caveat).** getkeyframes.com could not be fetched directly in this session, and dev.to, news.ycombinator.com and wpnews.pro were also unreachable (outside the session's allowed network domains). Every getkeyframes.com finding below was therefore read through search-engine extracts of the pages (about 35 targeted queries), not from the full article text. The extracts consistently surfaced the opening third of each article; "how-to" sections deeper in the articles (fix lists, step lists, "what they lack" sections) mostly did not surface. Short quoted phrases are wording the search extracts attributed to the page; I could not check them against the live page. All view/watch-time figures are the vendor's self-reported numbers. The vendor is the only source for nearly everything here; independent confirmation is close to nil.

Guide URLs referred to throughout (all under https://getkeyframes.com/blogs/guides/):
claude-video-skills, claude-motion-graphics, hyperframes-vs-remotion, claude-code-voiceover, opus-5-5-motion-graphics, video-shotcraft, how-people-make-claude-reels, can-claude-make-videos, claude-animation, claude-3d-animation, manim-claude-code, claude-video-looks-generic, faceless-youtube-claude-code, remotion-templates, claude-after-effects, antigravity-video-editing, openmotion, lemo-opuscar, claude-video-connectors, how-long-should-a-reel-be, how-long-should-an-explainer-video-be, ai-infographic-video. Other pages: /pages/about, /products/full-visual, /products/full-visual-complete, /products/keyframes-for-business.

---

## 1. How the agent should work: planning, scene structure, timing, transitions, typography, colour, motion rules, pacing and hooks

### Takeaway
The vendor's publicly stated method is not a motion-design rulebook (easing, springs, stagger) but a sequencing and timing doctrine: write the script for the ear, generate the voice first, get a timestamp for every word, then make the picture change on the exact word that names the thing, as one continuously moving picture with no cuts and no title card. The stated diagnosis of "generic" AI video is that the agent copies look (colour, font, layout) but is never told when things move.

### Cited Findings
- Order of work stated for the flagship "Full Visual" folder: the agent researches the subject, writes the opening, makes the voice first, then draws each scene on its word using the real interface. — [how-people-make-claude-reels](https://getkeyframes.com/blogs/guides/how-people-make-claude-reels)
- The four "decisions" the vendor says make the reels hold viewers: the voice comes first; the picture changes on the word that names it; one idea per beat; real interfaces are redrawn rather than represented with icons. — [how-people-make-claude-reels](https://getkeyframes.com/blogs/guides/how-people-make-claude-reels)
- No cuts: "one picture keeps moving for the whole reel"; the six example reels run 78 to 127 seconds. — [how-people-make-claude-reels](https://getkeyframes.com/blogs/guides/how-people-make-claude-reels)
- Nothing is keyframed by hand: each move is written down and timed to a word of the voice. — [how-people-make-claude-reels](https://getkeyframes.com/blogs/guides/how-people-make-claude-reels)
- Same rule restated for faceless YouTube: "The voice comes first, and every picture is timed to a word"; Claude never generates footage, it writes the script with the user, a voice reads it, and Claude writes each scene as code. — [faceless-youtube-claude-code](https://getkeyframes.com/blogs/guides/faceless-youtube-claude-code)
- Diagnosis of generic output: Claude copies a reel's look, not its rhythm; a prompt or screenshot supplies colours, fonts and layout but "never when each thing moves", so the result plays like a slideshow. With no rules, Claude "picks the safe average every time". — [claude-video-looks-generic](https://getkeyframes.com/blogs/guides/claude-video-looks-generic)
- Admired reels are described as ones where the picture changes on the word the voice is saying and where the first frame is already moving, with no title card. — [claude-video-looks-generic](https://getkeyframes.com/blogs/guides/claude-video-looks-generic)
- Baseline experiment: on Nov 1, 2026 the founder set up Remotion as its docs instruct a new Claude Code user, added Remotion's own skills, and gave one sentence (a 10-second vertical reel on why a phone screen responds to a finger but not a pen). Result: four slides in 10 seconds, each holding one picture while a title explains it. In the founder's own reel, one spoken sentence brings in six pictures (on the words glass, grid, rows, crosses, charge, checks). — [dev.to post by Keyframes](https://dev.to/keyframes/i-put-a-one-line-claude-code-video-next-to-my-135m-view-reel-4-pictures-in-10-seconds-vs-6-in-one-4e8p); [claude-animation](https://getkeyframes.com/blogs/guides/claude-animation)
- The same post says "generic" is two separate faults: one visible in a screenshot, one that does not show in a screenshot at all (the one people miss). The one-line result is judged adequate for a title card or product promo. — [dev.to post by Keyframes](https://dev.to/keyframes/i-put-a-one-line-claude-code-video-next-to-my-135m-view-reel-4-pictures-in-10-seconds-vs-6-in-one-4e8p)
- "The direction a one-sentence brief leaves out is what I wrote down in Keyframes" (founder's description of what the product is). — [claude-animation](https://getkeyframes.com/blogs/guides/claude-animation)
- Style should be written as numbers rather than adjectives. — [claude-motion-graphics](https://getkeyframes.com/blogs/guides/claude-motion-graphics)
- A look only holds across videos when it is written once as rules the agent reads every time; the OpenMotion review names a Motion.md (the video described shot by shot in Markdown) and a separate DESIGN.md for visual rules. — [openmotion](https://getkeyframes.com/blogs/guides/openmotion)
- Script writing rule: write it to be said: short sentences, one idea each, the word that matters at the end "where the voice lands on it". — [claude-code-voiceover](https://getkeyframes.com/blogs/guides/claude-code-voiceover)
- Why voice first: "The video lasts as long as the voice"; build the picture first and you end up stretching scenes to fit a voice not written for them; a voice added afterwards "runs on a second clock". — [claude-code-voiceover](https://getkeyframes.com/blogs/guides/claude-code-voiceover)
- Hook/length guidance: a long reel only gets watched if the opening holds; open with a question; have the subject on screen before the first word. On the founder's account every reel past 1M views ran 78 to 107 s; keep under 3 minutes (the limit Instagram recommends to new audiences). — [how-long-should-a-reel-be](https://getkeyframes.com/blogs/guides/how-long-should-a-reel-be)
- Self-reported retention: five reels held viewers 30 to 47 s on average on videos of 78 to 127 s; the touchscreen reel is 84 s with about 30.5 s average watch. — [how-people-make-claude-reels](https://getkeyframes.com/blogs/guides/how-people-make-claude-reels); [how-long-should-a-reel-be](https://getkeyframes.com/blogs/guides/how-long-should-a-reel-be)
- Format description: no face, a voice, a word-by-word caption, real interfaces moving on the word. — [faceless-youtube-claude-code](https://getkeyframes.com/blogs/guides/faceless-youtube-claude-code)
- What code-based video suits: 2D explainers work best: text, numbers, charts and redrawn interfaces that move on the spoken word; code tools suit exact text, numbers, charts, interfaces and styled cartoons. — [claude-animation](https://getkeyframes.com/blogs/guides/claude-animation)
- Product page wording of the mechanism: the agent researches and writes the script; "every scene animated on the exact word"; each word gets a synced caption and a matching visual. The pack is described as containing a research and transcript workflow, an AI edit harness, a look and voice setup, and a setup guide. — [products/full-visual](https://getkeyframes.com/products/full-visual)
- Conflicting view counts for the same touchscreen reel across the vendor's own pages: 13.3M, 13.5M and 18M (Instagram, Nov 29, 2026); a third-party tracker notes a "24 million views" claim is unverified. — [can-claude-make-videos](https://getkeyframes.com/blogs/guides/can-claude-make-videos); [claude-video-looks-generic](https://getkeyframes.com/blogs/guides/claude-video-looks-generic); [GitHub issue topc-social/topc-tasks#475](https://github.com/topc-social/topc-tasks/issues/475)

### Inferences
- Density is the measurable core of the method: roughly one new picture per named noun (six in one sentence) versus about one picture per 2.5 s in the unguided baseline. An independent skill would encode a "visual event per content word" target and derive scene timing from word timestamps rather than from fixed scene durations.
- "No cuts / one picture keeps moving" implies a single persistent canvas with camera moves and element morphs instead of scene components swapped by a transition library. This is my reading; no extract described the camera mechanics (pan/zoom/world-space) in technical terms.
- The storyboard artefact is effectively the timestamped transcript annotated with "on word X, show Y". The vendor does not publicly use the words storyboard, beat sheet or scene list for its own pack (those appear only in its reviews of other tools).
- The two "generic" faults are most likely (a) default look (visible in a still) and (b) missing rhythm/timing (invisible in a still). The extracts support (b) explicitly; (a) is inferred.

### Gaps
- No extract surfaced any statement on easing curves, spring configs, stagger values, transition types, type scale, font choices, colour palettes or a brand system. Either the guides do not teach these (plausible: the paid folder holds them) or they sit in sections the search did not expose. Treat the vendor as publicly silent on motion-design specifics.
- The actual fix list in claude-video-looks-generic did not surface.
- The eight per-example breakdowns in claude-motion-graphics did not surface.
- No numeric pacing rule (seconds between visual changes) was found.

---

## 2. Talking-head edits: transcription, word-level captions, silence cutting, b-roll/overlays, zooms

### Takeaway
A Talking Head pack exists ($59) but its method is not described in anything the search could reach. What the guides do state generically is that editing your own footage is transcript-driven: a word-level timestamped transcript is the basis for both captions and cut lists, with ffmpeg doing the cutting.

### Cited Findings
- Talking Head is one of the listed packs, priced $59 (launch pricing read Nov 28, 2026); the company describes its range as vertical explainers, product films and talking-head edits. — [pages/about](https://getkeyframes.com/pages/about)
- In Claude Code, Claude can cut, crop and caption your own footage with ffmpeg and can remove silences from a talking-head take using the transcript. — [can-claude-make-videos](https://getkeyframes.com/blogs/guides/can-claude-make-videos)
- Claude reads video as frames plus a transcript; captions and cut lists start from a word-level timestamped transcript. — [can-claude-make-videos](https://getkeyframes.com/blogs/guides/can-claude-make-videos)
- Transcription route the vendor names for its own format: ElevenLabs (character-level timing from the TTS API, or transcribing the finished MP3), with Remotion's @remotion/elevenlabs converting an ElevenLabs transcript into captions. — [claude-code-voiceover](https://getkeyframes.com/blogs/guides/claude-code-voiceover)
- The vendor's top-graded footage-editing skill is video-use (grade A "for planning first and checking every cut"; MIT; needs an ElevenLabs key; reads a transcript with a time on every word; raw takes in, a cut, graded, subtitled final.mp4 out). — [claude-video-skills](https://getkeyframes.com/blogs/guides/claude-video-skills)
- A guide describes a talking-head tool that cuts filler words, grades colour, burns in subtitles and adds overlays made with HyperFrames, Remotion or Manim. The extract did not make clear which tool this is; it is probably video-use, not the Keyframes pack. — [claude-video-skills](https://getkeyframes.com/blogs/guides/claude-video-skills)
- Captions are English only (stated limitation of the pack). — [products/full-visual](https://getkeyframes.com/products/full-visual)
- A reseller listing (secondhand, low reliability) describes the Talking Head pack as automatic footage editing with synchronised captions and subtitles. — [themegacourses listing](https://themegacourses.com/products/keyframes-bundle-full-visual-talking-head)

### Inferences
- The pack most likely uses ElevenLabs speech-to-text rather than local Whisper for word timings, since ElevenLabs is the only transcription service the vendor names anywhere. Not confirmed for the Talking Head pack specifically.
- Given the house doctrine ("picture changes on the word"), overlay graphics in the talking-head pack are presumably triggered by word timestamps in the same way. Inference only.

### Gaps
- No vendor statement found on: Whisper, silence thresholds, filler-word removal rules, punch-in zoom amounts, b-roll placement, caption styling (words per line, highlight colour, position), or safe zones for talking-head captions.
- The Talking Head product page was not indexed by the search tool.

---

## 3. Product demos / product films: screen recordings, device frames, rebuilt UI, cursor, callouts

### Takeaway
The stated principle is "read the real interface before drawing a frame": the agent takes a URL, repo, app, design or recording as input, studies the actual UI, and redraws it in code, following written direction for research, story, design, animation, sound and checks. Mechanics (device frames, cursors, callouts) are not publicly described.

### Cited Findings
- Product Demo pack ($39) inputs: a URL, repo, app, design or recording; the agent follows the folder's written direction for research, story, design, animation, sound and checks. — [pages/about](https://getkeyframes.com/pages/about); [video-shotcraft](https://getkeyframes.com/blogs/guides/video-shotcraft)
- The agent reads the real interface from the site, the repo or the recording before it draws a frame, "so no screen in the film is a guess". — [video-shotcraft](https://getkeyframes.com/blogs/guides/video-shotcraft)
- House rule across formats: real interfaces redrawn instead of icons. — [how-people-make-claude-reels](https://getkeyframes.com/blogs/guides/how-people-make-claude-reels)
- The vendor's description of the free competitor video-shotcraft gives a full product-promo pipeline: capture the real pages, storyboard the film from shot recipe cards (124 cards yielding 150 shots), animate in Remotion, cut to the beat, add sound design, check the frames, render. Output 1920x1080, 30 fps H.264 MP4 with music and sound design plus the Remotion project; ffmpeg and ffprobe do the frame checks and final check. Skill layout: SKILL.md entry point, the recipe cards, a Remotion implementation of each card, a runnable template, reusable components, scripts for page capture and sound. Install: `npx skills add Vincentwei1021/video-shotcraft`. — [video-shotcraft](https://getkeyframes.com/blogs/guides/video-shotcraft)
- A "Keyframes for Business" product exists: a video pack built for a specific company. — [products/keyframes-for-business](https://getkeyframes.com/products/keyframes-for-business)

### Inferences
- The Product Demo pack includes a sound stage ("sound" is in its listed direction), unlike Full Visual which is voice-only. So the vendor does have some sound-design direction, but only in the product-film pack.
- Because UIs are rebuilt as code rather than screen-recorded, text stays sharp at any zoom and can be animated per element; a recording is treated as reference material, not as footage. This is consistent with all extracts but not stated outright.

### Gaps
- Nothing found on device frames, cursor animation, click ripples, callouts, zoom-to-region, or whether raw screen recordings are ever embedded as video.
- The Product Demo product page was not indexed.

---

## 4. Montage, explainer reels and "character" animation

### Takeaway
Explainer reels are the flagship and best-documented format (subject, link or transcript in; vertical video with AI voice and word-by-word captions out). The character add-on builds "your own animated character" from one photo of the buyer; its technical form (SVG, Lottie, rig) is not disclosed. No montage method was found.

### Cited Findings
- Full Visual takes a subject, a link or the user's own transcript and returns a vertical video with an AI voice and word-by-word captions, rendered with Remotion. — [pages/about](https://getkeyframes.com/pages/about)
- Full Visual makes only one format. — [products/full-visual](https://getkeyframes.com/products/full-visual)
- Full Visual + Character ($129) adds "your own animated character" on top of the base template; the base pack does not include a character; requirement: "One photo of you for your character". — [pages/about](https://getkeyframes.com/pages/about); [products/full-visual-complete](https://getkeyframes.com/products/full-visual-complete)
- Full Visual Complete ($249) adds the complete project files for six posted reels; the download is a folder with the Full Visual and Character formats, the chosen reel projects, instructions, working tools and a local workspace. — [products/full-visual-complete](https://getkeyframes.com/products/full-visual-complete)
- An Instagram side-by-side (as described by a third party who inspected three stills): plain Claude gave flat cards, text and a box diagram; the Keyframes version showed close-ups of a chip and memory modules, a dial graphic, a dashed outline and large one-line captions. — [GitHub issue topc-social/topc-tasks#475](https://github.com/topc-social/topc-tasks/issues/475)
- The vendor has a separate guide on animating a logo with Claude as SVG, Lottie or MP4. — [claude-animation](https://getkeyframes.com/blogs/guides/claude-animation)
- 3D guide's working loop (for Blender/three.js, not the packs): render one still, compare it with a reference picture, fix the biggest gap, and only then animate. — [claude-3d-animation](https://getkeyframes.com/blogs/guides/claude-3d-animation)

### Inferences
- Since everything is "written as code" and rendered by Remotion, the character is most plausibly a code-drawn (SVG/React) figure derived from the photo with a small set of poses or expressions, not a Lottie file or an externally rigged asset. This is a guess from the product's general architecture; no source states it.
- "Large one-line captions" suggests captions are shown one short line at a time rather than as multi-line blocks (from the third-party still description).
- Shipping complete reel projects as examples implies the agent is expected to learn from worked examples as well as written rules: a "reference project" pattern an independent skill could replicate with its own originals.

### Gaps
- Character format, rig, pose system and how it is timed to speech: not public.
- No montage pack or montage method surfaced in any extract.

---

## 5. Quality control: still frames, overflow, safe zones, re-render loops

### Takeaway
The vendor's clearest QC statement is that the agent cannot see its render unless told to read frames, so the instructions must ask for a frame check; that is what catches overlaps and cut-off words. "Checks" is a named stage in the packs, but its contents are not public.

### Cited Findings
- "Claude can't see the render unless you ask it to read frames", so a prompt that asks for a frame read catches overlaps and cut-off words before the human does. — [claude-video-skills](https://getkeyframes.com/blogs/guides/claude-video-skills)
- Stills technique described for Manim: render a single frame (`-s` saves the last frame of a scene as PNG) or pull frames with ffmpeg, then have Claude open the stills and fix anything that overlaps or leaves the frame. — [manim-claude-code](https://getkeyframes.com/blogs/guides/manim-claude-code)
- HyperFrames loop as described: write the HTML, run check, look at a snapshot, then render. — [hyperframes-vs-remotion](https://getkeyframes.com/blogs/guides/hyperframes-vs-remotion)
- Still-first loop for 3D: one still, compare to reference, fix the biggest gap, then animate. — [claude-3d-animation](https://getkeyframes.com/blogs/guides/claude-3d-animation)
- "Checks" is the last named stage of the Product Demo direction (research, story, design, animation, sound, checks). — [video-shotcraft](https://getkeyframes.com/blogs/guides/video-shotcraft)
- Tools the vendor rates highly are rated for their checks: video-use gets an A for planning first and checking every cut; claude-motion is singled out for "motion rules in numbers, a frame-by-frame self-check and a sound engine". — [claude-video-skills](https://getkeyframes.com/blogs/guides/claude-video-skills)
- Claude perceives video only as frames plus a transcript. — [can-claude-make-videos](https://getkeyframes.com/blogs/guides/can-claude-make-videos)

### Inferences
- A faithful independent QC stage: render stills at each word-triggered change (not at even intervals), have the agent open them, check for overlap, clipping and truncated words, fix, re-render; do this before the full render.
- For a word-timed format, the natural extra check is sync: confirm that the visual for a word is on screen at that word's timestamp. Not stated by the vendor.

### Gaps
- No mention found of platform safe zones (caption/UI overlays on Reels, TikTok, Shorts), margins, minimum font sizes, contrast checks, or a maximum number of re-render passes.

---

## 6. Audio: music, sound effects, voiceover/TTS, beat sync

### Takeaway
Voice is the spine of the method and is generated first through the user's own ElevenLabs account, with word timestamps driving everything. Full Visual reels are voice-only by default; music and sound are left for the user to add in an editor. Beat sync appears only in the vendor's descriptions of other tools.

### Cited Findings
- Claude Code does not speak: it sends the script to a voice service such as ElevenLabs, saves the MP3 in the Remotion project, and times each caption word and each picture change to the words. — [claude-code-voiceover](https://getkeyframes.com/blogs/guides/claude-code-voiceover)
- Two ways to get per-word times: ElevenLabs' API can return audio with "precise character-level timing", or transcribe the finished MP3; Remotion's free @remotion/elevenlabs turns an ElevenLabs transcript into captions. — [claude-code-voiceover](https://getkeyframes.com/blogs/guides/claude-code-voiceover)
- ElevenLabs' agent-skills install is listed as 12 skills including text-to-speech and speech-to-text "with timestamps". — [claude-code-voiceover](https://getkeyframes.com/blogs/guides/claude-code-voiceover)
- Contrast with Remotion's own agent skills: they generate one ElevenLabs clip per scene, then size the composition to the audio. — [claude-code-voiceover](https://getkeyframes.com/blogs/guides/claude-code-voiceover)
- Choose the voice by testing on a paragraph of the real script, not the demo sentence. — [claude-code-voiceover](https://getkeyframes.com/blogs/guides/claude-code-voiceover)
- Caption behaviour: the caption shows each word as it is said. — [claude-code-voiceover](https://getkeyframes.com/blogs/guides/claude-code-voiceover)
- Voice is generated through the buyer's account and billed by the voice provider, not Keyframes; ElevenLabs is suggested and is free to start. — [products/full-visual](https://getkeyframes.com/products/full-visual); [pages/about](https://getkeyframes.com/pages/about)
- Reels are voice-only by default; add your own music or sound afterwards in any editor. — [products/full-visual](https://getkeyframes.com/products/full-visual)
- Cost claim: "cents a reel". — [faceless-youtube-claude-code](https://getkeyframes.com/blogs/guides/faceless-youtube-claude-code)
- Beat-cutting and sound design are attributed to video-shotcraft (cuts to the beat, adds sound design) and a sound engine to claude-motion, not to Full Visual. — [video-shotcraft](https://getkeyframes.com/blogs/guides/video-shotcraft); [claude-video-skills](https://getkeyframes.com/blogs/guides/claude-video-skills)

### Inferences
- Keyframes appears to generate one continuous voice track for the whole script (single clock), in deliberate contrast to Remotion's per-scene clips; this fits "no cuts" and "the video lasts as long as the voice". The extracts imply it but none says "one file".
- Leaving out music sidesteps licensing and lets creators use platform-native trending audio. Not stated as the reason.

### Gaps
- Voice settings (model, stability, speed), pronunciation handling, loudness targets, music ducking levels: nothing surfaced.
- Whether the Product Demo pack's "sound" stage uses generated SFX/music or bundled assets is unknown.

---

## 7. Tools compared or recommended, and the reasons given

### Takeaway
The vendor positions Remotion (React, rendered locally via headless Chrome) as its engine and treats HyperFrames as the HTML-writing alternative that is lighter and friendlier for agents and teams of four or more. Its recurring argument is that tools and templates supply look and plumbing, while the missing ingredient is written direction about timing.

### Cited Findings
- Definition: Claude video skills are folders of instructions, slash commands and scripts installed in Claude Code or Codex so the agent can make motion graphics, edit footage or watch a video, all as code. — [claude-video-skills](https://getkeyframes.com/blogs/guides/claude-video-skills)
- Remotion vs HyperFrames chooser: HyperFrames (Apache 2.0) if the agent should write HTML; Remotion's skills if it should write React. Summary line: Remotion for React developers and data-driven video, HyperFrames for agents and teams of 4+. — [claude-video-skills](https://getkeyframes.com/blogs/guides/claude-video-skills); [hyperframes-vs-remotion](https://getkeyframes.com/blogs/guides/hyperframes-vs-remotion)
- Same-scene test (one 8-second vertical 1080x1920 scene, M4 Mac mini, Node 24): Remotion 4.8 s per render vs HyperFrames 8.2 s; project size 955 MB (Remotion) vs 2 MB (HyperFrames); 216 lines of TSX vs 192 lines of HTML. HyperFrames requires Node 22 and FFmpeg. — [hyperframes-vs-remotion](https://getkeyframes.com/blogs/guides/hyperframes-vs-remotion)
- Licensing: Remotion is free for individuals and companies of up to 3 people, then $25 per seat per month; HyperFrames is Apache-2.0. Remotion's skills repo is noted as having no licence file at the repository root (check before commercial use). — [hyperframes-vs-remotion](https://getkeyframes.com/blogs/guides/hyperframes-vs-remotion); [claude-video-skills](https://getkeyframes.com/blogs/guides/claude-video-skills)
- HyperFrames ships a remotion-to-hyperframes skill that ports compositions and flags what it cannot translate (e.g. React state). — [hyperframes-vs-remotion](https://getkeyframes.com/blogs/guides/hyperframes-vs-remotion)
- After Effects: two routes: drive AE through a third-party MCP server, or skip AE and have Claude write code that Remotion renders. Trade-off named: with Remotion you get a folder of code and an MP4, not an After Effects project; no keyframe is set by hand. — [claude-after-effects](https://getkeyframes.com/blogs/guides/claude-after-effects)
- Antigravity: edits video as code, not on a timeline; works on its $0 plan with Gemini, HyperFrames or Remotion skills and FFmpeg; project skills live in `.agents/skills`, which `npx skills add` writes to; Antigravity's migration can import CLAUDE.md instructions as a plugin. — [antigravity-video-editing](https://getkeyframes.com/blogs/guides/antigravity-video-editing)
- Remotion templates: Remotion's templates page lists about 20 free and 3 paid; the TikTok starter runs with `npx create-video@latest --tiktok`; paid packs cited at 510 templates for $99 and 1,000+ for $149; MIT GitHub libraries named: React Video Editor (81), RenderComp (50), Remocn (933 components), snapcn (21). The article has a "what they lack" section whose text did not surface. — [remotion-templates](https://getkeyframes.com/blogs/guides/remotion-templates)
- Skills the vendor grades or reviews: video-use (A; editing), claude-motion (Remotion; numeric motion rules, frame self-check, sound engine; MIT), Remotion agent skills, HyperFrames, video-shotcraft, OpenMotion (Motion.md + DESIGN.md), Lemo Opuscar, Manim skills. — [claude-video-skills](https://getkeyframes.com/blogs/guides/claude-video-skills); [openmotion](https://getkeyframes.com/blogs/guides/openmotion)
- Manim vs Remotion table: Remotion renders with `npx remotion render` through headless Chrome; install is Node.js then `npx create-video`. — [manim-claude-code](https://getkeyframes.com/blogs/guides/manim-claude-code)
- Claude itself has no video-generation model; "Claude Motion" is said to be available on Team/Enterprise plans, while Claude Code (Pro, $20/month, and up) writes scenes as code and renders an MP4. Viral "Opus 5.5 videos" are programs that draw each frame in Canvas, SVG, Three.js or Remotion; the most-copied prompt is a one-line request for a 15-second showreel. — [can-claude-make-videos](https://getkeyframes.com/blogs/guides/can-claude-make-videos); [opus-5-5-motion-graphics](https://getkeyframes.com/blogs/guides/opus-5-5-motion-graphics)
- Outside criticism: the Show HN listing drew the objection that these are templates for $99 when Remotion is free and open source. — [hnshowcase listing](https://hnshowcase.com/post/50806083/keyframes-claude-code-writes-vertical-explainer-videos-as-co)

### Inferences
- The vendor's competitive framing gives an independent skill its design brief: free tools already cover rendering, captions, TTS and frame checks; the differentiator to build is a timing doctrine (voice-first, word-triggered visuals, continuous canvas) plus written visual direction.
- The 955 MB vs 2 MB figure is mostly node_modules/Chromium for Remotion; relevant if a skill must scaffold many projects (share one workspace rather than one project per video). The "local workspace" in the download suggests Keyframes does exactly that.

### Gaps
- The reasons given against the After Effects MCP beyond "you don't get an AE project" did not surface.
- The claude-video-connectors article (CapCut and nine other connectors) was not mined.

---

## 8. Technical setup: Node, Remotion, render commands, project layout, CLAUDE.md/AGENTS.md/skills

### Takeaway
Publicly, the product is "a folder you add to Claude Code or Codex" containing instructions, working tools and a local Remotion workspace, rendering on the user's own Mac or Windows machine. The guides give generic Remotion commands but no Keyframes-specific Node or Remotion version, file tree, or instruction-file names.

### Cited Findings
- Keyframes is a folder added to Claude Code or Codex that produces finished animated explainer videos as Remotion code, voice and captions included; the agent writes every scene as code and Remotion renders the MP4 locally. — [manim-claude-code](https://getkeyframes.com/blogs/guides/manim-claude-code); [pages/about](https://getkeyframes.com/pages/about)
- Runs on Claude Code or Codex, on a Mac or Windows computer with 10 GB of disk space; requires Claude Pro or ChatGPT Plus or higher; agent usage and the voice account are billed separately. — [pages/about](https://getkeyframes.com/pages/about); [homepage](https://getkeyframes.com/)
- Download contents (Complete tier): the Full Visual and Character formats, chosen reel projects, instructions, working tools and a local workspace. Full Visual is described as a research and transcript workflow, an AI edit harness, a look and voice setup, and a setup guide. — [products/full-visual-complete](https://getkeyframes.com/products/full-visual-complete); [products/full-visual](https://getkeyframes.com/products/full-visual)
- A third party reading the vendor's Instagram post reports adapters for Cursor, Gemini CLI and Grok in addition to Claude Code and Codex, and English only. — [GitHub issue topc-social/topc-tasks#475](https://github.com/topc-social/topc-tasks/issues/475)
- Generic commands given in the guides: `npx create-video` (new Remotion project), `npx create-video@latest --tiktok` (vertical starter), `npx remotion render`, `npx remotion skills add` inside a project or `npx skills add remotion-dev/skills` elsewhere. — [manim-claude-code](https://getkeyframes.com/blogs/guides/manim-claude-code); [remotion-templates](https://getkeyframes.com/blogs/guides/remotion-templates); [claude-after-effects](https://getkeyframes.com/blogs/guides/claude-after-effects)
- Remotion works with Claude Code, Codex, Kimi Code and OpenCode (per the vendor's comparison). — [hyperframes-vs-remotion](https://getkeyframes.com/blogs/guides/hyperframes-vs-remotion)
- The founder's test machine ran Node 24 (M4 Mac mini); test output 1080x1920. — [hyperframes-vs-remotion](https://getkeyframes.com/blogs/guides/hyperframes-vs-remotion)
- Packs and launch prices (read Nov 28, 2026): Full Visual $99, Full Visual + Character $129, Full Visual + Six Reels, Full Visual Complete $249, Product Demo $39, Talking Head $59, Keyframes Bundle; range $29 to $249; one-time purchase. Maker: Hugues Bouissonnié. — [pages/about](https://getkeyframes.com/pages/about)

### Inferences
- "A folder you add" with adapters for several agents implies agent-neutral Markdown instructions plus thin per-agent entry files (CLAUDE.md, AGENTS.md and similar), rather than a packaged Claude skill installed via `npx skills add`. Not confirmed.
- The 10 GB disk requirement implies a bundled or auto-installed Remotion workspace with Chromium and dependencies.
- "AI edit harness" and "working tools" suggest helper scripts (voice generation, timestamp extraction, frame export, render) that the agent calls, so the instructions can stay about direction rather than plumbing.

### Gaps
- No Keyframes-specific Node version, Remotion version, fps, codec/CRF, file tree, or names of instruction files surfaced. No mention of CLAUDE.md or AGENTS.md in connection with the packs themselves.
- The founder's X, Reddit and YouTube posts: none surfaced in search. The Instagram account exists (referenced by others) but its captions were not retrievable. The dev.to article and the Show HN thread could not be opened (hosts blocked), so their full text is unread.
