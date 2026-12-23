"""Build the five narration cues and ducked stereo soundtrack for each film."""
import os, sys, json, hashlib, subprocess, wave
from pathlib import Path
import numpy as np

root = Path('docs/viddeos')
cache = Path('.cache/films')
cache.mkdir(exist_ok=True, parents=True)
models = Path(os.getenv('KOKORO_DIR', '../tutti/.cache/kokoro'))
stories = Path('tools/films/stories.txt').read_text().strip().splitlines()
journeys = [row.split('|')[1].strip() for row in Path('docs/journeys.md').read_text().splitlines()[2:]]
assert len(stories) == len(journeys) == 23
sr = 24000

def run(*args, data=None):
    return subprocess.run(['ffmpeg','-loglevel','error','-y',*map(str,args)],input=data,stdout=subprocess.PIPE,check=True).stdout

def rms(x):
    return max(.0001, np.sqrt(np.mean(x*x)))

dry = '--check' in sys.argv
if not dry:
    music = Path(os.environ['MUSIC']) if 'MUSIC' in os.environ else next(Path.home().glob('Downloads/*port-of-spain-carnival-flow*.mp3'))
    bed = np.frombuffer(run('-i', music, '-ar', sr, '-ac', 2, '-f','f32le','-'),dtype='<f4').reshape(-1,2)
    from kokoro_onnx import Kokoro
    voice = Kokoro(str(models/'kokoro.onnx'), str(models/'af_heart.npz'))

for i, story in enumerate(stories):
    slug, headline, payoff, *lines = story.split('|')
    assert len(lines)==len(set(lines))==5 and all(0<len(line)<220 for line in lines)
    name = f'{i+1:02}-{slug}'
    print(name, sum(len(line.split()) for line in lines),'words',flush=True)
    if dry: continue
    folder = root/name
    folder.mkdir(parents=True, exist_ok=True)
    parts, starts = [], []
    for j, line in enumerate(lines):
        key = hashlib.sha256(('heart-1.01-'+line).encode()).hexdigest()
        file = cache/(key+'.npy')
        if not file.exists():
            x, rate = voice.create(line,voice='af_heart',speed=1.01,lang='en-us')
            assert rate == sr
            np.save(file,x)
        x = np.load(file)
        assert len(x)>sr and rms(x)>.001
        x = x*.117/rms(x)
        starts.append(round(sum(map(len,parts))/sr,3))
        lead = .75 if j==0 else .55
        length = max([4.6,6.6,6.6,6.6,4.6][j],lead+len(x)/sr+(1.85 if j==4 else .78))
        parts.append(np.pad(x,(int(sr*lead),int(np.ceil(length*25)*sr/25)-len(x)-int(sr*lead))))
    speech = np.concatenate(parts)
    duration = len(speech)/sr
    t = np.arange(len(speech))/sr
    offset = (i*7) % int(len(bed)/sr-duration)
    track = bed[offset*sr:offset*sr+len(t)]
    envelope = np.maximum.reduce([np.minimum(1,np.maximum(0,np.minimum((t-a-.1)*4,(b-t-.15)*3))) for a,b in zip(starts,starts[1:]+[duration-1.18])])
    gain = (.068-.045*envelope)*np.clip(np.minimum(t*4,(duration-t)/1.28),0,1)
    mix = speech[:,None]+track/rms(track)*gain[:,None]
    run('-f','f32le','-ar',sr,'-ac',2,'-i','-','-af','highpass=f=42,loudnorm=I=-16:TP=-1.8:LRA=7','-ar',48000,'-b:a','192k',folder/(name+'.mp3'),data=mix.astype('<f4').tobytes())
    info = dict(name=name, journey=journeys[i], headline=headline, payoff=payoff, lines=lines, starts=starts, duration=duration, musicOffset=offset)
    (folder/'timing.json').write_text(json.dumps(info,ensure_ascii=False,indent=2)+'\n')
    (folder/'script.md').write_text('# '+name[:2]+' · '+journeys[i]+'\n\n'+'\n\n'.join(lines)+'\n')
