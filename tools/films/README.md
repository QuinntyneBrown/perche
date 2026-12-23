# Producing the Perche journey films

The [offline library](../../docs/viddeos/index.html) has one short film per [journey](../../docs/journeys.md), in table order. Play the MP4 directly or open its slides.html to jump between five timed scenes. The first and last scenes are studio graphics. The middle three are browser recordings. Transcripts stay separate from the video.

## Sources

- [stories.txt](stories.txt) contains one pipe-delimited row per film with its slug, two-line title, closing line and five spoken paragraphs. Edit this source before regenerating the transcripts.
- [record.mjs](record.mjs) operates a local build using Playwright. It records the actual app with a visible pointer, tap rings or keyboard focus. The isolated context supplies fictional model replies and simulates setup and clipboard outcomes. No real download or system clipboard access is needed. Film 19 checks Chromium’s accessibility tree and focus. Its narrator describes the feedback.
- [art.py](art.py) creates the brass and enamel illustrations in Blender. [design.mjs](design.mjs) lays them out with the app’s fonts and logos. [build.py](build.py) fits the browser takes to narration and swipes between the graphics and app.
- [sound.py](sound.py) uses Kokoro AF Heart and the supplied Port of Spain Carnival Flow track. It lowers the music during narration. The original recording and model weights stay outside Git. The supplied music remains subject to its own licence.

## Rebuild

Use the repository Node environment and Playwright Chromium, Chrome for H.264 playback checks, Blender 5, Python 3 with numpy and kokoro-onnx, and ffmpeg with libx264 and ffprobe. Set KOKORO_DIR to a folder containing kokoro.onnx and af_heart.npz, and MUSIC to the local MP3. Defaults use Tutti’s sibling model cache and the matching track in Downloads.

Run npm start in another terminal from the project root. Leave the server running during capture. The default URL is http://127.0.0.1:4173/. Set PERCHE_URL to use a different local port.

```sh
python3 tools/films/sound.py --check
python3 tools/films/sound.py
blender -b -t 8 -P tools/films/art.py
node tools/films/design.mjs
node tools/films/record.mjs
python3 tools/films/build.py
python3 tools/films/library.py
node tools/films/verify.mjs
npm run check
```

The recorder resumes missing takes. The encoder skips existing MP4s. To replace selected films, pass two-digit numbers to both commands, for example `node tools/films/record.mjs 09 21` and `python3 tools/films/build.py 09 21`. For artwork changes, remove the corresponding generated pin PNG in .cache/films before rendering. Review the contact sheets under .cache/films/checks and the exported videos. Keep the cache out of Git.
