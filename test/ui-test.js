// Drives the page (demo bridge) through every screen. Usage: node test/ui-test.js page.html outdir
const {chromium}=require('playwright');const path=require('path');
const page_=path.resolve(process.argv[2]||'app/src/main/assets/index.html'),out=process.argv[3]||'/tmp/shots';
require('fs').mkdirSync(out,{recursive:true});
(async()=>{
const br=await chromium.launch();const errors=[],issues=[];
for(const [name,w,h] of [['portrait',360,700],['landscape',740,360]]){
 const ctx=await br.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,hasTouch:false});const p=await ctx.newPage();
 p.on('pageerror',e=>errors.push(name+': '+e.message));p.on('console',m=>m.type()=='error'&&errors.push(name+': '+m.text()));
 await p.goto('file://'+page_);await p.waitForTimeout(600);
 const shot=async n=>{await p.waitForTimeout(550);await p.screenshot({path:`${out}/${name}-${n}.png`});
  const over=await p.evaluate(()=>[...document.querySelectorAll('#app,.page,.sheet,#dock')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.id||e.className));if(over.length)issues.push(name+' '+n+' sideways overflow '+over)};
 const click=async s=>{await p.locator(s).first().click({timeout:3000})};
 const check=(c,m)=>{if(!c)issues.push(name+': '+m)};
 const step=async(n,f)=>{try{await f()}catch(e){issues.push(name+' '+n+': '+e.message.split('\n')[0])}};
 await step('home',async()=>{await shot('home')});
 await step('play',async()=>{await click('[data-act=shuffleAll]');await shot('now-home')});
 await step('now',async()=>{if(!await p.locator('#now').isVisible())await click('[data-act=openNow]');await shot('now');
  const t=await p.textContent('#ntitle');await click('#now [data-act=next]');await p.waitForTimeout(300);check(t!=await p.textContent('#ntitle'),'next did not change track');
  await click('#now [data-act=toggle]');await click('#now [data-act=shuffle]');await click('#now [data-act=repeat]');await click('#now [data-act=fav]');
  check(await p.locator('#now .heart.on').count()==1,'fav not on');
  await p.locator('#seek').fill('40');await p.waitForTimeout(100);check((await p.textContent('#el'))=='0:40','seek label '+await p.textContent('#el'));
  const d=await p.locator('.deck').boundingBox();await p.mouse.click(d.x+d.width/2,d.y+d.height/2);await shot('now-vinyl');await click('#now [data-act=toggle]')});
 await step('queue',async()=>{await click('#now [data-act=queue]');await shot('queue');
  const h=p.locator('#queue .handle');if(await h.count()>2){const ids=()=>p.$$eval('#upnext .up',e=>e.map(x=>x.dataset.id).join());const a=await ids();const bb=await h.nth(0).boundingBox(),c=await h.nth(2).boundingBox();await p.mouse.move(bb.x+10,bb.y+10);await p.mouse.down();await p.mouse.move(c.x+10,c.y+30,{steps:8});await p.mouse.up();await p.waitForTimeout(200);check(a!=await ids(),'drag did not reorder');await click('[data-act=resetOrder]');await p.waitForTimeout(200);check(a==await ids(),'reset order failed')}else issues.push(name+': no queue rows');
  await click('[data-act=closeQueue]')});
 await step('sheets',async()=>{await click('#now [data-act=eq]');await click('[data-act=preset][data-arg=Bass]');await shot('eq');await p.mouse.click(5,5);
  await click('#now [data-act=sleep]');await click('[data-act=setSleep][data-arg="15"]');await click('#now [data-act=menuNow]');await shot('menu');
  await click('[data-act=addTo]');await p.fill('#pln','Road trip');await click('#addNew button');await click('[data-act=closeNow]')});
 await step('library',async()=>{await click('nav [data-arg=library]');await shot('library');
  for(const s of ['Albums','Artists','Playlists','Genres','Folders']){await click(`[data-act=seg][data-arg=${s}]`);await shot('lib-'+s)}
  await click('[data-act=seg][data-arg=Playlists]');await click('.card[data-arg="playlist|Road trip"]');await shot('playlist');
  await click('[data-act=listMenu]');await click('[data-act=rename]');await p.fill('#pln','Long drive');await click('#nameForm button');check((await p.textContent('.page .hero h2'))=='Long drive','rename failed');
  await click('[data-act=back]');await click('[data-act=seg][data-arg=Albums]');await click('.tile');await shot('album');await click('[data-act=back]');
  await click('[data-act=seg][data-arg=Songs]');
  const m=p.locator('.page .row .main').nth(1);await m.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(200);const r=await m.boundingBox();await p.mouse.move(r.x+60,r.y+20);await p.mouse.down();await p.waitForTimeout(600);await p.mouse.up();await p.waitForTimeout(800);
  check(await p.locator('.selbar').count()==1,'long press did not select');await shot('select');await click('[data-act=selEnd]')});
 await step('search',async()=>{await click('nav [data-arg=search]');await shot('search');await p.locator('#q').pressSequentially('low');await shot('results');check(await p.evaluate(()=>document.activeElement.id=='q'),'search lost focus');await p.fill('#q','zzzz');check(await p.locator('.empty').count()==1,'no empty state')});
 await step('settings',async()=>{await click('nav [data-arg=settings]');await shot('settings');await click('[data-act=accent][data-arg=violet]');await shot('settings-violet');
  await click('[data-act=pick][data-arg="theme|light"]');await shot('settings-light');await click('[data-act=switch][data-arg=rShort]');await p.waitForTimeout(400);
  await click('[data-act=review]');await shot('review');await p.mouse.click(5,5);await click('[data-act=rescan]');await p.waitForTimeout(1200);
  await click('nav [data-arg=home]');await shot('home-light');await p.reload();await p.waitForTimeout(700);
  check(await p.evaluate(()=>document.documentElement.dataset.accent=='violet'&&document.documentElement.dataset.theme=='light'),'look not remembered')});
 await ctx.close();
}
console.log('issues:',issues.length?issues:'none');console.log('errors:',errors);await br.close();
})();
