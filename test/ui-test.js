// Drives the page (demo bridge) through every screen. Usage: node test/ui-test.js page.html outdir
const {chromium}=require('playwright');const path=require('path');
const page_=path.resolve(process.argv[2]||'app/src/main/assets/index.html'),out=process.argv[3]||'/tmp/shots';
require('fs').mkdirSync(out,{recursive:true});
(async()=>{
const br=await chromium.launch();const errors=[],issues=[];
for(const [name,w,h,size] of [['portrait',360,700,0],['landscape',740,360,0],['large',360,700,2],['largeland',740,360,2]]){
 const ctx=await br.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();
 await p.addInitScript(size=>{if(!localStorage.getItem('butr-video'))localStorage.setItem('butr-video',JSON.stringify({size}))},size);
 p.on('pageerror',e=>errors.push(name+': '+e.message));p.on('console',m=>m.type()=='error'&&!m.text().includes('ERR_FILE')&&errors.push(name+': '+m.text()));
 await p.route('http://butr.test/**',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:require('fs').readFileSync(page_,'utf8')}));await p.goto('http://butr.test/');await p.waitForTimeout(600);
 const shot=async n=>{await p.waitForTimeout(550);await p.screenshot({path:`${out}/${name}-${n}.png`});
  const bad=await p.evaluate(()=>{const o=[];document.querySelectorAll('.page,.sheet,#dock,.pbody,.pop,.pbot,.ptop').forEach(e=>{if(e.offsetParent!==null&&e.scrollWidth>e.clientWidth+1)o.push('sideways '+e.className)});
   document.querySelectorAll('button,.label,.set').forEach(e=>{if(e.closest('[hidden],.shelf,.chips'))return;const r=e.getBoundingClientRect();if(r.width&&(r.right>innerWidth+1||r.left<-1))o.push('outside '+(e.className||e.tagName)+' '+e.textContent.slice(0,20))});return o.slice(0,4)});
  if(bad.length)issues.push(name+' '+n+' '+JSON.stringify(bad))};
 const click=async s=>p.locator(s).first().click({timeout:3000});
 const check=(c,m)=>{if(!c)issues.push(name+': '+m)};
 const step=async(n,f)=>{try{await f()}catch(e){issues.push(name+' '+n+': '+e.message.split('\n').slice(0,9).join(' | '))}};
 await step('home',async()=>{await shot('home');await p.evaluate(()=>document.querySelector('.page').scrollTop=9999);await shot('home-end');await click('[data-act=topMenu]');await shot('topmenu');await click('.mi[data-act=fontMenu]');await click(`.mi[data-arg="${size}"]`)});
 await step('library',async()=>{await click('nav [data-arg=lib]');await shot('lib');await click('[data-act=layout]');await shot('lib-list');await click('[data-act=sortMenu]');await shot('sort');await click('.mi[data-arg=name]');
  await click('.vid [data-act=menu]');await shot('menu');await click('.opt[data-act=fav]');await click('[data-act=view][data-arg=Favourites]');check(await p.locator('.vid').count()==1,'favourite missing');await click('[data-act=view][data-arg=All]');
  await click('.vid [data-act=menu]');await click('.opt[data-act=renameAsk]');await p.fill('#newName','Renamed clip');await click('#renameForm button');await p.waitForTimeout(200);check(await p.locator('.name',{hasText:'Renamed clip'}).count()>0,'rename failed');
  const r=await p.locator('.vid .main').nth(0).boundingBox();await p.mouse.move(r.x+40,r.y+20);await p.mouse.down();await p.waitForTimeout(600);await p.mouse.up();await p.waitForTimeout(500);check(await p.locator('.selbar').count()==1,'long press did not select');await shot('select');await click('[data-act=selEnd]');
  await p.locator('#q').pressSequentially('coast');check(await p.evaluate(()=>document.activeElement.id=='q'),'search lost focus');check(await p.locator('.vid').count()==1,'search count');await p.fill('#q','')});
 await step('folders',async()=>{await click('nav [data-arg=folders]');await shot('folders');await click('.folders .card');await shot('folder');await click('[data-act=back]')});
 await step('private',async()=>{await click('nav [data-arg=set]');await click('.set[data-arg=private]');await shot('pin');for(const k of ['1','2','3','4','ok','1','2','3','4','ok'])await click(`[data-act=key][data-arg="${k}"]`);await shot('vault');
  await click('[data-act=tab][data-arg=home]');await click('nav [data-arg=lib]');await click('.vid [data-act=menu]');await click('.opt[data-act=hideOne]');await p.waitForTimeout(300);await click('nav [data-arg=set]');await click('.set[data-arg=private]');check(await p.locator('.vid').count()==1,'hidden video missing');await shot('vault-full');await click('.vid [data-act=secretMenu]');await click('.opt[data-act=restore]')});
 await step('settings',async()=>{await click('nav [data-arg=set]');await shot('set');await click('[data-act=accent][data-arg=teal]');await shot('set-teal');await click('[data-act=pickSet][data-arg="theme|light"]');await shot('set-light');await click('nav [data-arg=home]');await shot('home-light')});
 await step('player',async()=>{await click('.bigplay');await p.waitForTimeout(600);await shot('player');
  await click('#player [data-act=toggle]');await click('#player [data-act=fwd10]');await click('#player [data-act=next]');
  await click('#player [data-act=panel]');await shot('panel');
  for(const k of ['speed','ratio','subs','audio','repeat','filters','eq','sleep','marks','rotation']){
   if(await p.locator('#panel').isHidden())await click('#player [data-act=panel]');
   else if(await p.locator('#panel [data-arg=main][data-act=tool]').count())await click('#panel [data-arg=main]');
   await click(`#panel .ptile[data-arg=${k}]`);if(k=='marks')await click('#panel [data-act=markAdd]');await shot('p-'+k);
   if(k=='subs'){await click('#panel [data-arg=substyle]');await shot('p-substyle')}
   await p.locator('#panel [data-act=panelClose]').click({timeout:3000})}
  await click('#player [aria-label="Video queue"]');await p.waitForTimeout(200);await shot('p-queue');await click('#panel [data-act=panelClose]');
  await click('[aria-label="Lock controls"]');await shot('locked');await click('[aria-label="Unlock controls"]');
  await click('[data-act=closePlayer]');check(await p.locator('#player').isHidden(),'player did not close');await shot('after')});
 await step('remember',async()=>{const before=await p.evaluate(()=>JSON.parse(localStorage.getItem('butr-video')));check(before.accent=='teal'&&before.theme=='light','look not saved');await p.waitForTimeout(1500);await p.reload();await p.waitForTimeout(600);const l=await p.evaluate(()=>[document.documentElement.dataset.accent,document.documentElement.dataset.theme,localStorage.getItem('butr-video').slice(0,80)]);check(l[0]=='teal'&&l[1]=='light','look not remembered '+l)});
 await ctx.close();
}
console.log('issues:',issues.length?issues:'none');console.log('errors:',errors);await br.close();
})();
