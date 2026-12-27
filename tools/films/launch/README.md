# Producing the build plan film

[Now build it](../../../docs/viddeos/build-plan/README.md) shows the build plan and the offer of help. One thread runs through seven sets, and the camera swipes along it on the beat.

- [cues.json](cues.json) holds each spoken line and the beat it starts on. The music runs at 112 beats a minute. Edit this source, not the transcript.
- [sound.py](sound.py) speaks the lines, ducks the music and writes the transcript and timing. It uses the Hugging Face API when `HF_TOKEN` is set, otherwise the same Kokoro voice locally.
- [capture.mjs](capture.mjs) clicks through the running app and saves a still and control positions for each state. It scripts only the model and clipboard.
- [film.js](film.js) builds the three.js scene. `renderAt(seconds)` draws any moment, so every render is identical.
- [render.mjs](render.mjs) renders 30 frames a second in parallel browsers and encodes the MP4.

## Rebuild

Use the [journey film setup](../README.md#rebuild) for Python, the voice model, music and ffmpeg. Run from the repository root:

```sh
npm install --prefix .cache/launch --no-save three@0.180.0
python3 tools/films/launch/sound.py --check
python3 tools/films/launch/sound.py
node tools/films/launch/capture.mjs
node tools/films/launch/render.mjs --stills 2,17,36
node tools/films/launch/render.mjs
```

Check the stills in `.cache/launch/stills` before the full render. Set `WORKERS` to change the number of browsers. The default is 5.
