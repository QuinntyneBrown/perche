---
name: creating-videos
description: Create a narrated 1080p video with commercial-grade motion design from text files (a transcript, timed HTML scenes and an outline), using a pleasant Hugging Face voice, a soca music bed, WebGPU/three.js animation and swipe transitions, with no captions unless asked. Use when asked to make, script, record, regenerate or fix a video, commercial, ad, promo, trailer, tutorial, walkthrough, demo, explainer, training lesson, screencast or slide deck for this repository or product.
---

# Creating videos

A video is **narration + animated scenes timed to it + a music bed**, all generated from text files checked into one folder. You author three text files; tooling turns them into media.

```
docs/videos/NN-kebab-topic/
  script.md      transcript the audio is synthesized from            (you write)
  slides.html    one <section> per slide, each cued to a script phrase (you write)
  README.md      outline: purpose, objectives, assets on screen, run sheet (you write)
  NN-kebab-topic.mp3   Hugging Face narration mixed with music        (generated)
  NN-kebab-topic.mp4   animated scenes + narration + music            (generated)
```

Paths above are the default. If the repo already has a videos/lessons folder or tooling, follow it instead. Large media should go through Git LFS if `.gitattributes` configures it; `.cache/` folders are never committed.

Before writing, read any existing video in the repo (length, structure, tooling) and the code/docs the video covers. Every file path, name, number and quote on screen or in the script must be verified against the repository, never recalled.

## Defaults

Apply these to every video without asking. The user's request overrides any of them for that video. An older tool's default or an existing video's style does not.

| Aspect | Default |
| --- | --- |
| Captions | **None.** No burned-in captions, subtitle track or SRT/VTT sidecar unless the user specifically asks for captions or subtitles |
| Voice | Warm, pleasant narrator through the Hugging Face API: Kokoro-82M, voice `af_heart` |
| Music | Soca: *Port of Spain Carnival Flow* from Pixabay, ducked under the narration |
| Bar | Ten times better than a Super Bowl commercial in design, quality and execution |
| Motion | Animated scenes with swipe transitions, objects and particles, using WebGPU, three.js or whatever serves the idea |

### No captions

Captions compete with the designed frame, so they are opt-in. A request for a "transcript", or for on-screen text such as headlines, labels and code, is not a request for captions. `script.md` is always there as the transcript. If a builder burns captions in by default, pass `--no-captions`, or change its default.

### Voice

Needs a token in `HF_TOKEN` with the "Make calls to Inference Providers" permission, and `python -m pip install -U huggingface_hub`. Usage is billed to that Hugging Face account. Never print or commit the token.

```python
import os
from huggingface_hub import InferenceClient

client = InferenceClient(provider="deepinfra", api_key=os.environ["HF_TOKEN"])
audio = client.text_to_speech(paragraph, model="hexgrad/Kokoro-82M", extra_body={"voice": "af_heart"})
```

Hosting changes, so confirm that the provider is `live` before relying on it: `https://huggingface.co/api/models/hexgrad/Kokoro-82M?expand=inferenceProviderMapping`. Check the returned audio format with ffprobe instead of trusting a file extension. For a second speaker use a contrasting voice such as `am_michael`.

If the token, credit or provider is missing, run the same Kokoro voice locally (`kokoro-onnx`), so the sound stays the same, and tell the user. Use Edge, Piper or Azure voices only if the user asks or Kokoro cannot run at all.

Listen for warmth and natural pacing before building. Fix a flat or rushed read by rewriting the sentence, shortening it or adding a pause.

### Music

- **Track:** [Port of Spain Carnival Flow](https://pixabay.com/music/folk-port-of-spain-carnival-flow-330709/) by u_98673jp944, about 86 seconds.
- **Find it:** use `$MUSIC` if set, then `~/Downloads/*port-of-spain-carnival-flow*.mp3`. If neither exists, ask the user to download it from the page above. Don't silently substitute another track.
- **Licence:** the [Pixabay Content License](https://pixabay.com/service/license-summary/) allows use inside a video but not redistribution of the track on its own. Keep the raw MP3 out of Git and credit the title, artist and link in the video's `README.md`.
- **Mix:** keep the voice clearly on top, let the music rise in gaps, and end on a music-only tail of about 3 seconds. Cut scenes and swipes on the beat where narration allows. Loop at a musical boundary for longer videos.

This mix ducks the music and lands near -16 LUFS. `$TOTAL` is the narration length plus 3, and `$FADE` is `$TOTAL` minus 2:

```sh
ffmpeg -i narration.wav -stream_loop -1 -i "$MUSIC" -filter_complex "[0:a]aresample=48000,aformat=channel_layouts=stereo,apad,asplit=2[v][key];[1:a]aresample=48000,volume=0.35[m];[m][key]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=400[duck];[v][duck]amix=inputs=2:duration=longest:normalize=0,atrim=0:$TOTAL,afade=t=out:st=$FADE:d=2,loudnorm=I=-16:TP=-1.5:LRA=11[a]" -map "[a]" -ar 48000 -b:a 192k mix.mp3
```

### Creative bar

Aim for ten times better than a Super Bowl commercial. Expensive commercials work because one idea is executed with total control, so spend effort there before adding effects:

- **One idea.** Write it in a sentence before the script. Cut every scene that doesn't serve it.
- **Hook in 3 seconds.** Open on a striking image, a tension or a surprise. Skip logo intros and "in this video".
- **A story.** Set up a tension, turn it, pay it off. End on one memorable image and line.
- **Art direction.** Use the product's own brand, type and colour. Compose each frame with a clear focal point, depth, considered light and room to breathe. Pause on any frame: it should work as a poster.
- **Choreographed motion.** Ease everything, overlap actions and match movement across cuts. Keep something meaningful moving, and hold still when a moment needs weight.
- **The product as hero.** Show the real interface, large enough to read, moving through the scene as an object.

Generic gradients, floating cubes, bullet lists on a dark background and particles with no purpose all miss the bar. Quality never licenses false claims: features, numbers and quotes must still be true.

### Motion toolkit

Choose what serves the idea. This list is a starting point, not a limit:

- **WebGPU and three.js:** 3D objects, product models, materials, lighting, depth of field, camera moves, shaders.
- **Particles:** forming a logo, carrying data between objects, dissolving one scene into the next.
- **Swipe transitions:** the default between scenes. Vary direction with the story and carry an object or colour across. Use a hard cut, morph or match cut where it lands harder.
- **Objects and type:** kinetic headlines, illustrated props, UI panels lifted into 3D, SVG drawing, masks.
- **Also:** Canvas, CSS and Web Animations, GSAP, Lottie, Blender renders, real screen recordings.

**Render motion frame by frame.** A still screenshot per slide loses all of this, and live screen capture drops frames. Give each deck a `window.renderAt(seconds)` that puts the whole scene in the exact state for that time and resolves once it is drawn. Step through at 30 or 60 fps, screenshot each frame, and pipe them to ffmpeg.

- Compute state from the time passed in, never from `Date.now()`, `requestAnimationFrame` deltas or unseeded `Math.random()`. Particles need a seeded generator and a position derived from time.
- For CSS and Web Animations, pause each entry of `document.getAnimations()` and set its `currentTime`. For video clips, seek and wait for `seeked`.
- Headless Chrome may expose `navigator.gpu` but return no adapter. On macOS launch with `--enable-unsafe-webgpu --use-angle=metal`, confirm that `requestAdapter()` is not null, and otherwise use three.js with WebGL2.
- Install three.js locally at a pinned version, so a render doesn't depend on a CDN.
- Avoid rapid full-screen flashing (more than three a second), which can trigger seizures.

If the repository's builder supports only stills, extend it or add a frame renderer. Don't fall back to a static slideshow.

## Workflow

1. **Scope.** One topic and one audience per video. Pick the next free `NN` and a kebab-case folder. Define the single question or outcome the video delivers. Update an existing video instead of duplicating a topic.
2. **Research** the source material and note exact paths and short excerpts for slides.
3. **Write `script.md`** (format below). Default target ~5-10 minutes (~150 words per minute); longer only if asked.
4. **Write `README.md`** (outline below).
5. **Design, then write `slides.html`** (structure below). Storyboard each scene first: its focal point, motion, transition and the beat it lands on. Cue each scene to a verbatim phrase in the script.
6. **Validate offline** with the repo's audio tool in dry-run mode (script format, word count and estimated duration). If no tool exists yet, create the two small tools described under "Tooling" before continuing.
7. **Synthesize audio** with the default voice above. Synthesis also writes a timing manifest (per-section and per-paragraph start/end, in `.cache/`) that the video is synced to. Keep acronyms and code identifiers in a pronunciation lexicon (`pronunciations.json`) as plain-text spoken replacements and check them with a pronunciation test. Then mix in the music.
8. **Build the video** (needs Chrome/Edge - `EDGE_PATH` overrides - and ffmpeg with libx264 - `FFMPEG_PATH` overrides):
   - `--check`: every `data-cue` is found; prints the schedule.
   - `--slides-only`: renders sample frames (start, middle, end and mid-transition of each scene) to `.cache/<folder>/`. View them before encoding; overflowing code, clipped tables and unreadable text are the common failures.
   - full build: renders every frame and encodes the 1920x1080 MP4 with the mixed audio and no captions. `--captions` adds them only when the user asked.
9. **Verify:** `ffprobe -v error -show_entries format=duration:stream=codec_name,width,height <mp4>` gives 1920x1080, h264 + audio, duration about equal to the mixed audio, and no subtitle stream. Watch the result, or review a contact sheet plus consecutive frames through each transition, against the creative bar and rework weak scenes. Spot-check frames at cue times with `ffmpeg -ss <t> -i <mp4> -frames:v 1 <scratch>.png`.
10. **Register** the video in the folder's index README, if one exists.
11. **Commit** only the text files and media; no secrets, no `.cache/`.

## `script.md` format

- First line `# NN · Title`.
- `## Section` headings group narration; synthesize each paragraph separately and keep sections under ~9 minutes of speech.
- Plain paragraphs and `-` list items are spoken by the narrator. `**Name:** ...` paragraphs for a second speaker (e.g. `**Interviewer:**`, `**Host:**`) use a second voice.
- `[pause 5s]` on its own line inserts silence.
- Inline `` `code` `` is allowed and spoken via the pronunciation lexicon.
- **Not allowed:** tables, fenced code blocks, links, HTML. It must make sense with eyes closed: describe code, don't read it. Spell numbers as they should be spoken when it matters.

Suggested section order (adapt to the topic): untitled intro paragraph (what and why) → the questions/outcomes → concept sections → how it applies in this repo (exact paths) → the recommended approach in steps → pitfalls → optional Q&A/practice → recap ("things to remember", then a one-sentence preview of what's next).

Voice: second person, conversational, concrete, opinionated with trade-offs stated aloud. No filler, clichés or empty hype: persuade with specifics. Time-sensitive facts carry "as of <month year>".

## `README.md` (outline) structure

```markdown
# NN · Title

> **Runtime:** ~N min · **Audience:** ... · **Prerequisites:** ...

**Video:** [NN-topic.mp4](NN-topic.mp4) · [Slides](slides.html) · **Audio:** [NN-topic.mp3](NN-topic.mp3) · [Transcript](script.md)

## Why this video exists
## Learning objectives     (bulleted "By the end, the viewer can:")
## Key questions           (| Question | What a strong answer includes |)
## Code / assets on screen (| File | What to show |)
## Run sheet               (| Time | Segment | Content |, mm:ss-mm:ss summing to the runtime)
## Demo commands           (exact, copy-pasteable)
## Pitfalls
## References              (official docs; no invented URLs)
## Credits                 (voice; music title, artist, link, licence)
```

## `slides.html` structure

Use one shared stylesheet and runtime (`assets/slides.css`, `assets/slides.js`) next to the video folders; copy the head and footer of an existing deck. Never inline new global styles.

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Video NN Slides</title>
<link rel="stylesheet" href="../assets/slides.css">
</head>
<body data-video-number="NN" data-video-title="Title" data-parts="Introduction|Concepts|...|Recap">

<section id="title" data-part="0">
  <div class="kicker">Product · Video NN</div>
  <h1>Title</h1>
  <p class="lead">One-line subtitle</p>
</section>

<section id="concepts" data-part="1" data-cue="Phrase copied verbatim from script.md">
  <h2>Heading</h2>
  <ul><li>...</li></ul>
</section>

<script src="../assets/slides.js"></script>
</body>
</html>
```

Rules:

- **Every slide except the first has a `data-cue`**: a phrase copied *verbatim* from `script.md` (a heading or the start of a sentence), unique in the script, with cues in **narration order**. A slide appears when narration reaches its cue.
- `data-part` indexes `data-parts` (header label and progress bar); parts line up with `##` sections.
- Roughly one slide every 20-40 seconds for lessons, faster for commercials. Each slide is a scene that keeps developing, never a frozen card. Cue changes inside a section are estimated from word counts (within a second or two); section boundaries are exact.
- Slides support the narration, they don't transcribe it: one strong visual with few words, a diagram that builds, or a short code excerpt.
- Code: `<pre class="code" data-lang="cs|ts|json|yaml|sql|sh|md|xml" data-mark="2,5">` (escape `<`, `>`, `&`); add `tight` for longer excerpts. Keep excerpts to ~16 lines, copied from the real file.
- Progressive builds: `<template id="x">` with `class="item"` children, then `<section data-template="x" data-show="3">` (reveal) or `data-highlight="2-4">` (focus).
- Screen recordings of the real UI: `<section data-clip="clips/x.mp4">` with an `<aside class="clip-notes">` plays a 1408x792 recording (`<video class="clip phone">` for 390 wide) made by `tools/video-record/record-clips.mjs` from the folder's `clips/clips.mjs`; `data-clip-delay="s"` holds its first frame. Give each clip slide at least as much narration as the clip runs (the builder speeds clips up to fit and warns above x1.6). See `docs/videos/README.md`.
- Reuse existing classes in `slides.css` (e.g. `kicker`, `lead`, `quote`, `muted`, `small`, `cols`, `card`, `file`, `tag`, `steps`, `question`, `recap`). Add a class only if none fits, and check it doesn't change other decks.
- If no shared stylesheet/runtime exists, create them first: 1920x1080 slides, one visible at a time, `?slide=N` or hash navigation for review, `window.renderAt(seconds)` for rendering, header label and progress bar from `data-parts`.

## Tooling

Keep two small scripts under `tools/` (language of the repo's choice; a .NET single-file app, Node or Python all work):

- **Audio generator** (`tools/video-audio/`): parses `script.md` strictly; `--dry-run` validates and estimates length without network. Otherwise it calls the default voice once per paragraph, with `pronunciations.json` applied as spoken text replacements, and inserts `[pause 5s]` as ffmpeg-generated silence. Normalize clips to a common audio format, measure their actual durations with ffprobe, concatenate clips and silence, write the timing manifest from those durations, and mix the music.
- **Video builder** (`tools/video-build/`): opens `slides.html` in headless Chrome/Edge, resolves each `data-cue` to a time using the manifest (section boundaries exact, in-section by word count), calls `renderAt` for every frame at 1920x1080, and pipes the frames to ffmpeg (libx264, yuv420p, aac). Supports `--check`, `--slides-only` and an opt-in `--captions`.

Prefer an existing equivalent if the repo already has one, adapting it to the defaults above. In this repository, `tools/films/` already produces journey films with this voice, music and swipe transitions and no captions. Read its `README.md` first.

## Quality checklist

- [ ] Every path, identifier, number and quote checked against the repo.
- [ ] Default voice and soca track used, or the change was requested or reported.
- [ ] Voice clear over the music throughout; music credited, raw track not committed.
- [ ] One idea, a hook in the first 3 seconds, a memorable ending.
- [ ] Scenes animate and transitions are smooth in the encoded file, not only in the browser.
- [ ] Audio dry-run clean; estimated length matches the target.
- [ ] Cue check clean; no slide shorter than ~4 s or longer than ~90 s.
- [ ] Rendered PNGs reviewed: nothing clipped or overflowing at 1920x1080.
- [ ] MP4 is 1080p with audio; duration matches the mixed audio.
- [ ] No captions, subtitle track or caption file, unless the user asked.
- [ ] Index README updated, if present.
- [ ] No secrets or `.cache/` files committed; media via LFS if configured.

## When the tooling can't run

If `dotnet`/Node/Python, a working voice, the music file, a browser or ffmpeg isn't available, still deliver the three text files, run whatever validation is possible, and tell the user precisely which commands remain and what they need. Never fabricate an MP3/MP4 or claim media was built or checked when it wasn't.
