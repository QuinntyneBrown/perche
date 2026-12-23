import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';

const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:1920,height:1080}});
const base=pathToFileURL(process.cwd()+'/').href;
for(const n of readdirSync('docs/viddeos').filter(n=>/^\d\d-/.test(n))){
  const id=parseInt(n), dir='.cache/films/'+n, out='docs/viddeos/'+n;
  mkdirSync(dir,{recursive:true});
  const m=JSON.parse(readFileSync(out+'/timing.json'));
  const color=['forest','butter','mist','night'][(id-1)%4], dark=['forest','night'].includes(color);
  const logo=d=>'<img src="web/logo-'+(d?'dark':'light')+'.svg">';
  const rings='<div class="rings">'+Array.from({length:16},(_,i)=>'<i style="--n:'+i+'"></i>').join('')+'</div>';
  const title='<h1>'+m.headline.replace(' / ','<em>')+'</em></h1>';
  const pin='<img class="pin" src=".cache/films/pin'+id+'.png">';
  const mobile=id===20;
  const label=id===19?'Accessibility tree demo  ·  Scripted AI':([10,16].includes(id)?'Demo  ·  Scripted AI and clipboard':'Live app  ·  Scripted AI demo');
  const designs={
    open:'<main class="'+color+'">'+rings+'<header>'+logo(dark)+'<span>Journey &nbsp; '+n.slice(0,2)+' / 23</span></header>'+title+'<footer>'+m.journey+'<small>perche.dev &nbsp; ↗</small></footer></main>',
    pin:'<main>'+pin+'</main>',
    stage:'<main class="stage '+(mobile?'mobile':'')+'">'+rings+'<div class="strip"><div><b>'+n.slice(0,2)+'</b> &nbsp; '+m.journey+'</div><span>'+label+'</span></div><div class="window"></div>'+(mobile?logo(true)+title:'')+'</main>',
    end:'<main class="end '+(dark?'butter':'forest')+'">'+rings+logo(!dark)+'<h2>'+m.payoff+'</h2><small>Stress-test your thinking</small></main>'
  };
  for(const [key,html] of Object.entries(designs)){
    const file=dir+'/'+key+'.html';
    writeFileSync(file,'<!doctype html><meta charset=utf-8><base href="'+base+'"><link rel=stylesheet href="tools/films/studio.css">'+html);
    await page.goto(pathToFileURL(file).href);
    await page.evaluate(async()=>{
      await document.fonts.ready;
      await Promise.all([...document.images].map(i=>i.decode()));
      const h=document.querySelector('h1,h2');
      if(h){
        const max=h.tagName==='H1'?830:1650;
        while(h.getBoundingClientRect().width>max&&parseFloat(getComputedStyle(h).fontSize)>90)h.style.fontSize=parseFloat(getComputedStyle(h).fontSize)-2+'px';
        if(h.getBoundingClientRect().height>480)throw Error(h.textContent);
      }
    });
    await page.screenshot({path:dir+'/'+key+'.png',omitBackground:true});
    if(key==='open'){
      await page.locator('main').evaluate((el,pin)=>el.insertAdjacentHTML('beforeend',pin),pin);
      await page.evaluate(()=>document.querySelector('.pin').decode());
      await page.screenshot({path:out+'/poster.jpg',quality:91});
    }
  }
  console.log(n);
}
await browser.close();
