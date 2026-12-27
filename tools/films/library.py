"""Write an offline library, cue players, and a run sheet beside each video."""
from pathlib import Path
import json, html

base=Path('docs/viddeos')
rows=[line.split('|')[1:3] for line in Path('docs/journeys.md').read_text().splitlines()[2:]]
movies=sorted(base.glob('[0-9][0-9]-*'))
assert len(movies)==len(rows)==23

def time(t):
    secs=round(t)
    return f'{secs//60}:{secs%60:02}'

def page(title,body,prefix=''):
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)} · perche</title>
<link rel="stylesheet" href="{prefix}library.css">
</head>
<body>
<main>
<a href="{prefix}index.html"><img class="logo" src="{prefix}../../web/logo-light.svg" alt="perche"></a>
{body}
</main>
</body>
</html>
"""

cards=[]
index=['# Perche journey films','','Open the [video library](index.html) in a browser or choose a film below. The [production guide](../../tools/films/README.md) explains how to rebuild them.','',
'These are recordings of the local Perche app in Chromium. The demo supplies scripted responses from the model, device support and download events, and clipboard results. The screen reader film demonstrates browser accessibility information with narration. It does not record a screen reader voice.','',
'Kokoro AF Heart narrates over *Port of Spain Carnival Flow* by u_98673jp944. The player has no captions. Each folder includes a separate transcript, soundtrack, chapter player and run sheet.','',
'**New:** [Now build it](build-plan/README.md) shows the build plan and the offer of help in 81 seconds.','','| Film | Journey | Runtime |','| --- | --- | ---: |']
for i,(folder,(journey,description)) in enumerate(zip(movies,rows),1):
    m=json.loads((folder/'timing.json').read_text())
    name=folder.name
    title=m['journey']
    assert title==journey.strip() and name==m['name'] and int(name[:2])==i
    length=time(m['duration'])
    index.append(f'| [{i:02}]({name}/README.md) | [{title}]({name}/{name}.mp4) | {length} |')
    cards.append(f'<a class="card" href="{name}/slides.html"><img src="{name}/poster.jpg" loading="lazy" alt=""><span>{title}</span><small>{length}</small></a>')
    sheet=[f'# {i:02} · {title}','','[Watch with chapters](slides.html) · [MP4]('+name+'.mp4) · [Soundtrack]('+name+'.mp3) · [Transcript](script.md) · [All films](../README.md)','',
        '## What you’ll learn','',description.strip(),'','This film is for people using Perche for the first time. You can watch offline. To try the interview yourself, see [browser requirements](../../../README.md#prerequisites).','',
        '## Run sheet','','| Start | Scene | Narration |','| --- | --- | --- |']
    chapters=[]
    for k,(cue,sec,part) in enumerate(zip(m['lines'],m['starts'],['Opening','First step','Decision','Result','Close'])):
        sheet.append(f'| {time(sec)} | {part} | {cue} |')
        chapters.append(f'<section data-part="{k}" data-cue="{html.escape(cue)}"><button data-start="{sec}">{time(sec)} &nbsp; {part}</button></section>')
    sheet.extend(['',f'The film runs {length}. The opening uses an original Blender render. Three takes show [the running app](../../../web/). Model replies, setup events and clipboard results are scripted for repeatability. See the [recording steps](../../../tools/films/record.mjs) and [production guide](../../../tools/films/README.md).'])
    if i==19:sheet.extend(['','The narrator describes the alert, status and heading exposed by Chromium. No screen reader audio is included.'])
    (folder/'README.md').write_text('\n'.join(sheet)+'\n')
    after=movies[i].name+'/slides.html' if i<len(movies) else 'index.html'
    (folder/'slides.html').write_text(page(title,f"""<div class="line"><h1>{title}</h1><a href="../{after}">{'Next film' if i<len(movies) else 'All films'} →</a></div>
<video playsinline controls preload="metadata" poster="poster.jpg" src="{name}.mp4"></video>
<nav aria-label="Jump to a scene">{''.join(chapters)}</nav>
<p><a href="script.md">Read the transcript</a> &nbsp; · &nbsp; <a href="{name}.mp4" download>Download MP4</a></p>
<script src="../player.js"></script>""",'../'))
(base/'README.md').write_text('\n'.join(index)+'\n')
(base/'index.html').write_text(page('Journey films',"""<h1>One idea. <em>23 journeys.</em></h1>
<p>Watch a café booking idea take shape in Perche. Each short film shows the running app with scripted AI and browser services.</p>
<p><a href="build-plan/slides.html">New: watch the build plan film</a></p>
<div class="grid">"""+'\n'.join(cards)+'</div>'))
