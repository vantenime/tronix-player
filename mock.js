const {chromium}=require('playwright');
const names=['Holiday at the coast with the whole family and friends','Screen recording 2026-12-01','VID_20261224_183000','Wedding speech','Drone flight over the harbour','Match highlights'];
(async()=>{const br=await chromium.launch();const errs=[];const issues=[];
for(const [w,h] of [[360,700],[740,360]])for(const size of [0,1,2]){
const p=await br.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(([names,size])=>{localStorage.setItem('tronix-video',JSON.stringify({size}));window.log=[];let pin=null;
 const V=names.map((n,i)=>({id:String(i+1),file:n+'.mp4',dur:600+i*97,size:(i+1)*2.3e8,w:1920,h:1080,path:i%2?'DCIM/Camera/':'Movies/',added:1700000000+i,pos:i==0?200:0,last:i==0?5:0}));
 const st={open:true,id:'1',title:names[0],secret:false,on:true,pos:200,dur:600,speed:1,a:-1,b:-1,index:1,qv:1,shuffle:false,ext:true,delay:0,audio:[{name:'English',on:true,ok:true}],subs:[],sleep:0,error:''};
 window.Native=new Proxy({allowed:()=>true,scan:()=>JSON.stringify(V),trashed:()=>'[]',canTrash:()=>true,hasPin:()=>!!pin,unlock:x=>{pin=pin||x;return x==pin?'':'Wrong PIN'},vaultList:()=>JSON.stringify([{id:'v1',file:'Secret clip.mp4',dur:30,size:1e7}]),
  brightness:()=>60,volume:()=>40,play:(i,t,s)=>{log.push('play '+i+' '+s);clearInterval(window._t);window._t=setInterval(()=>onPlayer(JSON.parse(JSON.stringify(st))),400)},close:()=>clearInterval(window._t),queueAsk:()=>setTimeout(()=>onQueue(V.map(v=>({id:v.id,title:v.file}))),20),queueMove:(a,c)=>log.push('queueMove '+a+' '+c)},{get:(o,k)=>o[k]||((...a)=>log.push(k+' '+a.join()))})},[names,size]);
 await p.goto('file://'+__dirname+'/app/src/main/assets/index.html');await p.waitForTimeout(1200);
 const tag=`${w}x${h}-s${size}`;
 const check=async name=>{await p.waitForTimeout(400);await p.screenshot({path:`/tmp/v-${tag}-${name}.png`});
  const bad=await p.evaluate(()=>{const out=[];const vw=innerWidth;document.querySelectorAll('#dev button,#dev .lab,#dev .sub,#dev .name,#dev h3,#dev input').forEach(e=>{if(e.closest('[hidden],.intro,.quick,.chips'))return;const r=e.getBoundingClientRect();if(!r.width)return;
    const clipped=e.scrollWidth>e.clientWidth+2&&!['INPUT'].includes(e.tagName)&&getComputedStyle(e).display!='inline';if(r.right>vw+1||r.left<-1||clipped)out.push((e.className||e.tagName)+':'+e.textContent.slice(0,24))});return out.slice(0,4)});
  if(bad.length)issues.push(tag+' '+name+' '+JSON.stringify(bad))};
 await check('lib');
 await p.click('[data-act=sortMenu]');await check('sort');await p.click('.mi[data-arg=name]');
 await p.click('[data-act=sortMenu]');await p.click('.mi[data-arg=name]');
 await p.click('[data-act=topMenu]');await check('topmenu');await p.click('.mi[data-act=fontMenu]');await check('fontmenu');await p.click(`.mi[data-arg="${size}"]`);
 await p.click('[data-act=topMenu]');await p.click('.mi[data-arg=private]');await check('pin');
 for(const k of ['1','2','3','4','ok','1','2','3','4','ok'])await p.click(`[data-act=key][data-arg="${k}"]`);await check('vault');
 await p.click('[data-arg=folders][data-act=tab]');await check('folders');await p.click('[data-act=folder] >> nth=0');await check('folder');
 await p.click('[data-arg=set][data-act=tab]');await check('set');
 await p.click('[data-arg=lib][data-act=tab]');await p.click('[data-act=layout]');await check('grid');await p.click('[data-act=layout]');
 const bb=await p.locator('.vid .main >> nth=0').boundingBox();await p.mouse.move(bb.x+30,bb.y+10);await p.mouse.down();await p.waitForTimeout(600);await p.mouse.up();await p.waitForTimeout(450);await check('select');await p.click('[data-act=selEnd]');
 await p.click('.vid [data-act=menu] >> nth=0');await check('menu');await p.click('.sheet .cta >> nth=-1');
 await p.click('.vid [data-act=play] >> nth=0');await p.waitForTimeout(200);await check('player');
 for(const k of ['speed','ratio','subs','substyle','audio','repeat','filters','eq','sleep','marks','rotation']){
  await p.click('#player [data-act=panel]');
  if(k=='substyle'){await p.click('#panel [data-arg=subs]');await p.click('#panel [data-arg=substyle]')}else await p.click(`#panel .tile[data-arg=${k}]`);
  if(k=='marks')await p.click('#panel [data-act=markAdd]');
  await check('p-'+k);await p.click('#panel [data-act=panelClose]');}
 await p.click('#player [data-act=panel]');await check('p-main');
 await p.mouse.click(18,h*.4);if(!await p.locator('#panel').isHidden())issues.push(tag+' panel did not close on outside tap');
 await p.click('#player [aria-label="Video queue"]');await check('p-queue');
 if(tag=='360x700-s0'){const g=await p.locator('.grab').nth(0).boundingBox(),r=await p.locator('.q[data-n="3"]').boundingBox();await p.mouse.move(g.x+5,g.y+5);await p.mouse.down();await p.mouse.move(g.x+5,r.y+r.height/2,{steps:8});await p.mouse.up()}
 await p.click('#panel [data-act=panelClose]');
 if(tag=='360x700-s0'){const drag=async(x1,y1,x2,y2)=>{await p.mouse.move(x1,y1);await p.mouse.down();await p.mouse.move(x2,y2,{steps:6});await p.mouse.up()};
  await drag(80,400,80,300);await drag(300,400,300,300);await drag(80,330,260,335);await p.waitForTimeout(400);await p.mouse.click(320,330);await p.mouse.click(320,330);await p.waitForTimeout(400);
  await p.mouse.click(180,250);await p.waitForTimeout(400);const q=await p.evaluate(()=>document.querySelector('#player').classList.contains('quiet'));
  await p.mouse.click(180,250);await p.waitForTimeout(400);const q2=await p.evaluate(()=>document.querySelector('#player').classList.contains('quiet'));console.log('tap toggles:',q,q2);
  await p.waitForTimeout(4600);console.log('auto hidden:',await p.evaluate(()=>document.querySelector('#player').classList.contains('quiet')));await p.mouse.click(180,250);await p.waitForTimeout(400);
  await p.click('#player [data-act=panel]');await p.waitForTimeout(5000);console.log('stays with panel:',await p.evaluate(()=>!document.querySelector('#player').classList.contains('quiet')));
  console.log('back:',await p.evaluate(()=>[goBack(),document.querySelector('#panel').hidden]));
  await p.click('[aria-label="Lock controls"]');console.log('locked back:',await p.evaluate(()=>goBack()));await p.click('[aria-label="Unlock controls"]');
  const l=await p.evaluate(()=>log.filter(x=>/^(play |speed|brightness|volume|seek|skip|queueMove|filter [^0]|subStyle)/.test(x)).slice(-14));console.log(l)}
 await p.close()}
console.log('issues:',issues.length?issues:'none');console.log('errors:',errs);await br.close()})();
