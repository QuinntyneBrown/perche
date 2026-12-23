// Check every deliverable, including actual seeking from the offline chapter deck.
import { chromium } from 'playwright';
import { readFileSync, mkdirSync, readdirSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const read = p => readFileSync(p,'utf8');
const journeys=read('docs/journeys.md').trim().split('\n').slice(2).map(l=>l.split('|')[1].trim());
const dir='docs/viddeos/';
const folders=readdirSync(dir).filter(f=>/^\d\d-/.test(f)).sort();
assert.equal(folders.length,23);
assert.equal(folders.length,journeys.length);
mkdirSync('.cache/films/checks',{recursive:true});
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL || 'chrome'});
const page=await browser.newPage({viewport:{width:1280,height:900}});
await page.goto(pathToFileURL(dir+'index.html').href);
assert.equal(await page.locator('.card').count(),23);
let total=0;
for(const [i,name] of folders.entries()){
  const path=dir+name+'/', file=path+name+'.mp4';
  const m=JSON.parse(read(path+'timing.json'));
  assert.equal(m.journey,journeys[i]);
  assert.equal(m.starts.length,5);
  assert(m.lines.every(line=>read(path+'script.md').includes(line)));
  for(const ext of ['mp4','mp3']){
    const {streams,format}=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',path+name+'.'+ext]));
    assert(Math.abs(Number(format.duration)-m.duration)<.1);
    assert.deepEqual(streams.map(s=>s.codec_name),ext==='mp4'?['h264','aac']:['mp3']);
    if(ext==='mp4'){
      const [v,a]=streams;
      assert.equal(v.width,1920);
      assert.equal(v.height,1080);
      assert.equal(v.pix_fmt,'yuv420p');
      assert(Math.abs(Number(v.duration)-Number(a.duration))<.06);
      assert.equal(a.channels,2);
    }
  }
  // Decode the complete recording, keeping one sample per chapter and measuring the mix.
  const sample=m.starts.map((t,k)=>'eq(n\\,'+Math.round((t+(m.starts[k+1]??m.duration))*.5*25)+')').join('+');
  const report=spawnSync('ffmpeg',['-hide_banner','-nostats','-xerror','-y','-i',file,
    '-vf','select='+sample+',scale=384:216,tile=5x1','-fps_mode','vfr','.cache/films/checks/'+name+'.jpg',
    '-vn','-af','ebur128=peak=true:framelog=verbose','-f','null','-'],{stdio:['ignore','ignore','pipe']});
  const log=report.stderr.toString();
  assert.equal(report.status,0,log.slice(-800));
  const loudness=Number(log.match(/I:\s+([-0-9.]+) LUFS/)?.[1]);
  const peak=Number(log.match(/Peak:\s+([-0-9.]+) dBFS/)?.[1]);
  assert(loudness>=-18&&loudness<=-14&&peak<0,name+' '+loudness+' LUFS '+peak+' dBFS');
  await page.goto(pathToFileURL(path+'slides.html').href);
  assert.equal(await page.locator('h1').innerText(),journeys[i]);
  const buttons=page.locator('[data-start]');
  assert.equal(await buttons.count(),5);
  await page.locator('video').evaluate(v=>{v.muted=true;});
  await buttons.nth(2).click();
  await page.waitForFunction(t=>{
    const v=document.querySelector('video');
    return v.readyState>=2 && !v.paused && v.currentTime>t;
  },m.starts[2],{timeout:5000});
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  total+=m.duration;
  console.log(name,m.duration,loudness,peak);
}
await browser.close();
console.log('Passed',folders.length,'films,',total.toFixed(2),'seconds');
