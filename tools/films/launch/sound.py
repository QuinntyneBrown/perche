"""Speak each cue on its beat, duck the soca track under it, and write the timing file.

Uses the Hugging Face API when HF_TOKEN is set, otherwise the same Kokoro voice locally.
"""
import hashlib, json, os, subprocess, sys
from pathlib import Path
import numpy as np

here = Path(__file__).parent
out = Path('docs/viddeos/build-plan')
cache = Path('.cache/launch/voice')
cache.mkdir(parents=True, exist_ok=True)
out.mkdir(parents=True, exist_ok=True)
sr, beat, first, tail = 24000, 60 / 112, .435, 151
cues = json.loads((here / 'cues.json').read_text())

def run(*args, data=None):
    return subprocess.run(['ffmpeg', '-v', 'error', '-y', *map(str, args)], input=data, stdout=subprocess.PIPE, check=True).stdout

local = None
def speak(text):
    global local
    source = 'api' if os.getenv('HF_TOKEN') else 'local'
    file = cache / (hashlib.sha256((source + text).encode()).hexdigest() + '.npy')
    if not file.exists():
        if source == 'api':
            from huggingface_hub import InferenceClient
            audio = InferenceClient(provider='deepinfra', api_key=os.environ['HF_TOKEN']).text_to_speech(
                text, model='hexgrad/Kokoro-82M', extra_body={'voice': 'af_heart'})
            x = np.frombuffer(run('-i', '-', '-ar', sr, '-ac', 1, '-f', 'f32le', '-', data=audio), dtype='<f4')
        else:
            if local is None:
                from kokoro_onnx import Kokoro
                models = Path(os.getenv('KOKORO_DIR', '../tutti/.cache/kokoro'))
                local = Kokoro(str(models / 'kokoro.onnx'), str(models / 'af_heart.npz'))
            x, rate = local.create(text, voice='af_heart', speed=1.0, lang='en-us')
            assert rate == sr
        loud = np.flatnonzero(np.abs(x) > .012)
        np.save(file, x[max(0, loud[0] - 400):loud[-1] + 2400])
    return np.load(file)

total = first + tail * beat
speech = np.zeros(int(total * sr))
busy = 0
for cue in cues:
    x = speak(cue.get('say', cue['text']))
    x = x * .117 / np.sqrt(np.mean(x[np.abs(x) > .01] ** 2))
    cue['start'] = round(first + cue['beat'] * beat, 3)
    cue['end'] = round(cue['start'] + len(x) / sr, 3)
    print(f"{cue['id']:10} {cue['start']:6.2f} {cue['end']:6.2f}  gap {cue['start'] - busy:.2f}")
    assert cue['start'] >= busy - .1, cue['id'] + ' overlaps'
    busy = cue['end']
    i = int(cue['start'] * sr)
    speech[i:i + len(x)] += x
if '--check' in sys.argv: sys.exit()

music = Path(os.environ['MUSIC']) if 'MUSIC' in os.environ else next(Path.home().glob('Downloads/*port-of-spain-carnival-flow*.mp3'))
raw = cache / 'speech.f32'
raw.write_bytes(speech.astype('<f4').tobytes())
run('-f', 'f32le', '-ar', sr, '-ac', 1, '-i', raw, '-i', music, '-filter_complex',
    f'[0:a]highpass=f=60,aresample=48000,aformat=channel_layouts=stereo,asplit=2[v][key];'
    f'[1:a]aresample=48000,volume=0.42[m];[m][key]sidechaincompress=threshold=0.03:ratio=7:attack=25:release=420[duck];'
    f'[v][duck]amix=inputs=2:duration=first:normalize=0,afade=t=out:st={total - 1.6}:d=1.6,loudnorm=I=-15:TP=-1.8:LRA=9[a]',
    '-map', '[a]', '-ar', 48000, '-b:a', '192k', out / 'build-plan.mp3')
timing = dict(duration=round(total, 3), beat=beat, first=first,
              cues=[{k: c[k] for k in ('id', 'part', 'text', 'start', 'end') if k in c} for c in cues])
(out / 'timing.json').write_text(json.dumps(timing, ensure_ascii=False, indent=1) + '\n')
script = '# Now build it\n'
for c in cues:
    script += ('\n\n## ' + c['part'] + '\n\n' if 'part' in c else ' ') + c['text']
(out / 'script.md').write_text(script + '\n')
