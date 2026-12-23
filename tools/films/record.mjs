// Drive the live controller through browser input. No mock pages or app state hooks.
import { chromium } from 'playwright';
import { readdirSync, mkdirSync, existsSync, writeFileSync, unlinkSync } from 'node:fs';
import assert from 'node:assert/strict';
const browser = await chromium.launch();
const base = process.env.PERCHE_URL || 'http://127.0.0.1:4173/';
const names = readdirSync('docs/viddeos').filter(n=>/^\d\d-/.test(n)).sort();
const pause = ms=>new Promise(r=>setTimeout(r,ms));
const pitch='A booking tool for local cafés.';
const detail=' Cut the Saturday morning queue.';
const target='Three deposits';
const shop='Independent bookshops';
const tab='@', submit='^Control+Enter';
const write=(id,text)=>[id,text];
const respond=['accept-who',write('reply-what',target),'send'];
const price=['accept-cost','send'];
const scenes={
  private:[[write('idea',pitch)],['start',1600,'~.question:first-of-type'],respond],
  assumption:[respond,price,['~.claim']],
  order:[['~#map section:last-child'],respond,['~.recommend','accept-cost']],
  answer:[[write('reply-who','Coffee shops on King Street')],['accept-who',1500,'accept-who'],['~#reply-who',1100,'send']],
  direction:[[write('reply-who',shop)],['accept-what','send'],['~.question:first-of-type','~#map section:first-of-type']],
  gaps:[['accept-who','send'],['~.question:first-of-type','~#map section:first-of-type'],[write('reply-what',target),'send']],
  map:[['~#map section:last-child'],['~[data-action="reopen-who"]'],['reopen-who','~.question:first-of-type']],
  review:[price,['~[data-action="edit-who"]','~[data-action="edit-what"]'],['~.claim']],
  correct:[['edit-who',write('revision',shop)],['save','~.notice'],['again','~.question:first-of-type']],
  keep:[['~.claim','confirm'],['copy'],['copy','~.manual textarea']],
  recover:[respond,['~#feedback','~#reply-what'],['send','~.question:first-of-type']],
  draft:[[write('idea','A booking tool for cafés.')],[write('idea',detail)],['~#idea','~.setup']],
  support:[['model'],['close','?requirements','~.setup details'],['check','~.setup']],
  setup:[['~.setup','download'],[write('idea',detail),2500],['start','~.question:first-of-type']],
  retry:[['download',2000,'~.setup'],[write('idea',detail)],['download',3500]],
  transfer:[[write('idea',pitch)],['copy'],['copy','~#idea']],
  stop:[respond,['stop','~#reply-what'],[write('reply-what','Five deposits'),'send']],
  keyboard:[[tab+'idea',write('idea',pitch),submit,tab+'reply-who'],[write('reply-who','yes'),tab+'reply-what',write('reply-what',target),submit],[tab+'reply-cost',write('reply-cost','yes'),submit,tab+'confirm','^Enter']],
  access:[['send','!alert'],[write('reply-who','yes'),'!status'],['send',1050,'!heading']],
  mobile:[['map','~#map section:last-child',800,'map'],respond,[...price,600,'~.claim']],
  fresh:[['discard'],['clear','~#idea'],['confirm',800,'new']],
  withdraw:[['correct'],['edit-cost',write('revision','Offer a $30 pilot.'),'save'],['~[data-action="edit-cost"]','confirm']],
  example:[[write('idea',pitch),'example-idea'],['replace','~#idea'],['undo','~#idea']]
};
const endings=['accept-cost','claim','send','accept-what','accept-cost','accept-cost','accept-who','claim','accept-cost','manual','accept-cost','start','start','accept-who','start','idea','accept-cost','new','accept-what','claim','idea','new','idea'];
// Predictable external services keep the same question tree across takes.
// Everything after the API boundary (validation, dependencies, editing, copy UI) is production.
function services(slug){
  let status=({setup:'downloadable',retry:'downloadable',support:'unavailable',transfer:'unavailable'})[slug]||'available';
  let checks=0, downloads=0, copies=0, turns=0;
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const decision=(id,title,question,challenge,recommendation,dependsOn=[])=>({id,title,question,challenge,recommendation,dependsOn});
  const who=decision('who','First audience','Who will you reach first?','A narrow group makes a quick test possible.','Start with five local café owners.');
  const what=decision('what','Success signal','What would count as demand?','A compliment is easy. A commitment tells you more.','Ask for two paid trials.');
  const cost=decision('cost','Pilot price','What would you charge?','Test willingness to pay before building the tool.','Offer a $40 pilot.',['who','what']);
  Object.defineProperty(window,'LanguageModel',{value:{
    async availability(){
      if(slug==='draft'&&!checks++)await wait(4800);
      if(slug==='support'&&checks++)status='available';
      return status;
    },
    async create({monitor,signal}){
      if(status==='downloadable'){
        const fails=slug==='retry'&&!downloads++;
        let update;
        monitor({addEventListener:(_,callback)=>{update=callback;}});
        for(let k=1;k<=20;k++){
          await wait(slug==='setup'?390:145);
          signal.throwIfAborted();
          update({loaded:k/20});
          if(fails&&k===8)throw Error('Interrupted');
        }
        status='available';
      }
      return {destroy(){}, async prompt(input){
        const turn=++turns;
        if(turn===2&&slug==='stop')await wait(10000);
        await wait(690);
        if(turn===2&&slug==='recover')throw Error('Interrupted');
        const {decisions:items}=JSON.parse(input);
        const get=id=>items.find(d=>d.id===id);
        const answer=id=>get(id)?.answer||get(id)?.reply;
        const books=answer('who')?.includes('bookshops');
        const audience=books?'independent bookshops':'local café owners';
        const ready=answer('who')&&answer('what');
        const decisions=!items.length?[who,what,cost]:ready&&!answer('cost')?[{...cost,question:slug==='correct'?'What would your first customers pay for a pilot?':'What would '+audience+' pay for a pilot?'}]:[];
        if(slug==='map'&&!items.length)decisions.push(decision('date','First visit','When will you visit?','Agree a date for the pilot.','This Friday.',['cost']));
        const summary=answer('cost')&&slug!=='map'?'Test a '+(answer('cost').includes('30')?'$30':'$40')+' booking pilot with '+audience+' before building the full tool.':'';
        return JSON.stringify({decisions,summary,retire:[],clarify:[],lead:ready?'Now test the price against your audience.':'One decision is still open.',
          assumptions:summary?[{claim:'Customers will pay before the tool is built.',test:'Ask five owners for a deposit and count the commitments.'}]:[]});
      }};
    }
  }});
  Object.defineProperty(navigator,'clipboard',{value:{async writeText(text){
    if(!text||copies++)throw Error('Denied');
  }}});
}
function pointer(mobile){
  const cursor=document.createElement('div');
  cursor.style.cssText='position:fixed;top:0;left:0;z-index:2147483647;pointer-events:none;transform:translate(-80px,-80px);filter:drop-shadow(0 2px 3px #13291d66)';
  cursor.setAttribute('aria-hidden','true');
  if(!mobile)cursor.innerHTML='<svg width="34" height="39" viewBox="0 0 34 39"><path d="M2 2L29 21L17 22L23 34L16 37L11 25L2 33Z" fill="#142f24" stroke="white" stroke-width="2.5" stroke-linejoin="round"/></svg>';
  document.body.append(cursor);
  window.point=async(x,y,hit)=>{
    const to='translate('+x+'px,'+y+'px)';
    if(!hit){
      if(!mobile)await cursor.animate([{transform:cursor.style.transform},{transform:to}],{duration:440,easing:'cubic-bezier(.23,.7,.26,1)'}).finished;
      cursor.style.transform=to;
      return;
    }
    const pulse=document.createElement('div');
    pulse.style.cssText='position:fixed;z-index:2147483646;pointer-events:none;top:'+(y-28)+'px;left:'+(x-28)+'px;width:50px;height:50px;border:3px solid #ee9a12;border-radius:100%;background:#ffde6070';
    document.body.append(pulse);
    pulse.animate([{transform:'scale(.3)'},{transform:'scale(1.35)',opacity:0}],{duration:540}).finished.then(()=>pulse.remove());
  };
}
async function record(name){
  const [id,slug]=name.split('-'), mobile=slug==='mobile', keys=['keyboard','access'].includes(slug);
  const dir='.cache/films/'+name;
  mkdirSync(dir,{recursive:true});
  const size=mobile?{width:390,height:812}:{width:1200,height:740};
  const page=await browser.newPage({viewport:size,hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'});
  try{
    if(existsSync(dir+'/ready'))unlinkSync(dir+'/ready');
    page.setDefaultTimeout(4800);
    await page.addInitScript(services,slug);
    await page.goto(base);
    await page.evaluate(()=>document.fonts.ready);
    await page.evaluate(pointer,mobile);
    const locator=key=>page.locator(key.startsWith('~')?key.slice(1):['idea','revision'].includes(key)||key.startsWith('reply-')?'#'+key:'[data-action="'+key+'"]');
    async function act(steps,live=false){
      for(const step of steps){
        if(typeof step==='number'){await pause(step);continue;}
        const [key,value]=Array.isArray(step)?step:[step];
        if(key.startsWith('!')){
          const node=page.locator(({alert:'[role=alert]',status:'#feedback',heading:'h1'})[key.slice(1)]).first();
          console.log(name,await node.ariaSnapshot());
          if(key==='!alert')assert(await locator('reply-who').evaluate(el=>el===document.activeElement));
          if(key==='!heading')assert(await node.evaluate(el=>el===document.activeElement));
          continue;
        }
        if(key.startsWith('^')){await page.keyboard.press(key.slice(1));await pause(900);continue;}
        if(key.startsWith('@')){
          const dest=locator(key.slice(1));
          await dest.waitFor();
          for(let k=0;k<22;k++){
            if(await dest.evaluate(el=>el===document.activeElement))break;
            await page.keyboard.press('Tab');await pause(165);
          }
          assert(await dest.evaluate(el=>el===document.activeElement),key);
          continue;
        }
        const el=key==='close'?locator('close').last():key==='?requirements'?page.locator('.setup summary'):locator(key);
        await el.waitFor();
        if(live&&!keys){
          await el.evaluate(e=>{
            const r=e.getBoundingClientRect();
            if(r.top<15||r.bottom>innerHeight-90&&!e.closest('.dock'))
              e.scrollIntoView({block:'center',behavior:'smooth'});
          });
          await pause(530);
          const box=await el.boundingBox();
          const x=box.x+box.width*(value? .24 : .5), y=box.y+box.height/2;
          await page.evaluate(([x,y])=>window.point(x,y,false),[x,y]);
          if(key.startsWith('~')){await pause(800);continue;}
          await page.evaluate(([x,y])=>window.point(x,y,true),[x,y]);
          await pause(95);
          if(mobile)await el.tap();else await el.click();
        }else if(!live)await el.click();
        else if(!value)await el.press('Enter');
        if(value){
          if(key==='revision'||key==='reply-what'&&slug==='stop')await el.selectText();
          if(key==='idea'&&value===detail)await el.press('Control+End');
          if(live)await el.pressSequentially(value,{delay:keys?47:54});
          else await el.fill(value);
        }
        if(live)await pause(270);
      }
    }
    const empty=['private','draft','transfer','keyboard','example'];
    const draftOnly=['setup','support','retry'];
    if(!empty.includes(slug))await act([write('idea',pitch)]);
    if(!empty.includes(slug)&&!draftOnly.includes(slug))await act(['start']);
    if(['map','review','correct','keep','fresh','withdraw'].includes(slug))await act(respond);
    if(['map','correct','keep','fresh','withdraw'].includes(slug))await act(price);
    if(slug==='withdraw')await act(['confirm']);
    if(slug==='map')await page.getByRole('button',{name:/Reopen First audience, plus 1/}).waitFor();
    if(!empty.includes(slug)&&!draftOnly.includes(slug))await page.locator('.question, .claim').first().waitFor();
    await pause(250);
    for(let j=0;j<3;j++){
      if(slug==='fresh'&&j===2)await act(['start',...respond,...price]);
      await page.screencast.start({path:dir+'/'+j+'.webm',size,quality:97,fps:25});
      await pause(520);
      await act(scenes[slug][j],true);
      await pause(1150);
      await page.screencast.stop();
      await page.screenshot({path:dir+'/'+j+'.png'});
    }
    const end=endings[Number(id)-1];
    await locator(['claim','manual'].includes(end)?'~.'+end:end).first().waitFor();
    if(slug==='example'||slug==='fresh')assert.equal(await locator('idea').inputValue(),slug==='fresh'?'':pitch);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    writeFileSync(dir+'/ready','ok');
    console.log(name,'OK');
  }catch(error){
    await page.screenshot({path:dir+'/error.png'});
    console.error(name,error.message.slice(0,400),error.stack.split('\n').filter(x=>x.includes('record.mjs')).slice(0,2));
    process.exitCode=1;
  }finally{await page.close();}
}
const queue=names.filter(n=>process.argv.length>2?process.argv.slice(2).includes(n.slice(0,2)):!existsSync('.cache/films/'+n+'/ready'));
await Promise.all(Array.from({length:4},async()=>{while(queue.length)await record(queue.shift());}));
await browser.close();
