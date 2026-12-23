"""Encode the three browser takes between moving studio titles at 25 fps."""
import sys, subprocess, json
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor

root = Path('docs/viddeos')
cache = Path('.cache/films')

def duration(file):
    return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',file]))

def encode(out):
    name=out.name
    d=cache/name
    assert (d/'ready').exists(),name
    m=json.loads((out/'timing.json').read_text())
    _,a,b,c,e=m['starts']
    total=m['duration']
    mobile=name.startswith('20-')
    width,height,x,y=(456,950,1140,80) if mobile else (1536,948,192,80)
    command=['ffmpeg','-v','error','-y','-filter_complex_threads','4']
    for layer,seconds in [('open',a+.4),('pin',a+.4),('stage',e-a+.8),('end',total-e+.48)]:
        command.extend(['-loop','1','-framerate','25','-t',str(seconds),'-i',str(d/(layer+'.png'))])
    filters=[]
    for j,length in enumerate([b-a+.32,c-b,e-c+.32]):
        video=d/(str(j)+'.webm')
        ratio=min(1,(length-(1.65 if j==2 else 1.05))/duration(video))
        print(name,j,round(length,2),'speed',round(1/ratio,2),flush=True)
        command.extend(['-i',str(video)])
        filters.append(f'[{j+4}:v]setpts={ratio:.6f}*(PTS-STARTPTS),fps=25,tpad=stop_mode=clone:stop_duration=12,trim=end_frame={round(length*25)},setpts=PTS-STARTPTS[v{j}]')
    command.extend(['-i',str(out/(name+'.mp3'))])
    # The embossed pin arrives independently of the headline. Swipe across the full
    # frame only at chapter boundaries so the pointer stays continuous in between.
    common='format=yuv420p,setsar=1,fps=25,settb=1/25'
    filters.extend([
      "[1:v]crop=1120:1080:800:0,format=rgba,rotate='0.09*sin(1.18*t)-0.44*exp(-4*t)':c=none[pin]",
      "[0:v][pin]overlay=x='800+914*exp(-5*t)':y='9*sin(1.9*t)-7':shortest=1,"+common+"[intro]",
      f'[v0][v1][v2]concat=n=3:v=1:a=0,scale={width}:{height}:flags=lanczos,setsar=1[browser]',
      f'[2:v][browser]overlay={x}:{y}:shortest=1,'+common+'[live]',
      '[3:v]'+common+'[outro]',
      f'[intro][live]xfade=transition=smoothleft:duration=0.64:offset={a-.32:.2f}[cut]',
      f'[cut][outro]xfade=transition=smoothleft:duration=0.64:offset={e-.32:.2f},format=yuv420p[film]'])
    command.extend(['-filter_complex',';'.join(filters),'-map','[film]','-map','7:a','-t',str(total),
      '-c:v','libx264','-threads','4','-preset','veryfast','-crf','17','-c:a','aac','-b:a','192k',
      '-movflags','+faststart','-metadata','title='+m['journey'],'-metadata','artist=perche',str(out/(name+'.mp4'))])
    subprocess.run(command,check=True)
    print(name,'complete',flush=True)

folders=[f for f in sorted(root.glob('[0-9][0-9]-*')) if (f.name[:2] in sys.argv[1:] if len(sys.argv)>1 else not (f/(f.name+'.mp4')).exists())]
with ThreadPoolExecutor(max_workers=3) as pool:
    list(pool.map(encode,folders))
