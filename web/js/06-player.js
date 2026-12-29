/* The player: controls, floating tool panel and queue. Carried over from Tronix Video. */
let hideAt=0,hudT;
const HIDE=4000;
const hud=(t,keep,level)=>{const h=$('#hud');if(!h)return;h.innerHTML=`${esc(t)}${level===undefined?'':`<i><b style="width:${level}%"></b></i>`}`;h.hidden=false;clearTimeout(hudT);if(!keep)hudT=setTimeout(()=>h.hidden=true,800)};
const wake=()=>{ui.show=true;hideAt=Date.now()+HIDE;paint()};
function buildPlayer(){
 player.innerHTML=`<div id="touch"></div><div id="night" hidden></div>
 <div class="ptop">${b('closePlayer',ic('down'),'ib','Back to library')}<div class="grow t" id="ptitle"></div>${b('rotate',ic('rot'),'ib','Screen orientation')}${b('tool',ic('queue'),'ib','Video queue','queue')}</div>
 <div class="pbot"><div class="ptime"><span id="pel"></span><span id="pdur"></span></div><input type="range" id="seek" class="bar2" min="0" step="0.1" aria-label="Seek">
 <div class="ctrls">${b('lockScreen',ic('lock'),'ib','Lock controls')}${b('prev',ic('prev'),'ib','Previous video')}${b('back10',ic('rew')+'<em class="n"></em>','ib skip','Rewind')}${b('toggle','<span id="pico"></span>','play','Play or pause')}${b('fwd10',ic('ff')+'<em class="n"></em>','ib skip','Fast forward')}${b('next',ic('next'),'ib','Next video')}${b('panel',ic('up'),'ib moreb','More controls')}</div></div>
 <div id="panel" class="dk" role="dialog" aria-label="Playback tools" hidden></div>
 <div class="hud" id="hud" role="status" hidden></div><div class="err" id="err" hidden></div>${b('unlockScreen',ic('lock'),'ib box unlock','Unlock controls')}`;
}
function paint(){
 if(!now||!player.firstChild)return;
 $('#ptitle').textContent=now.title.replace(/\.[^.]+$/,'');
 const pi=$('#pico'),want=now.on?'pause':'play';if(pi.dataset.i!==want){pi.dataset.i=want;pi.innerHTML=ic(want)}
 const s=$('#seek');s.max=now.dur||1;if(!s.dataset.drag)s.value=now.pos;bar(s);
 $('#pel').textContent=fmt(s.dataset.drag?+s.value:now.pos);$('#pdur').textContent=fmt(now.dur);
 player.querySelectorAll('.n').forEach(e=>e.textContent=S.skip);
 const r=player.querySelector('[data-act=rotate]');r.classList.toggle('on',ui.rotate>0);r.setAttribute('aria-label','Screen orientation: '+ROT[ui.rotate]);
 player.querySelector('.moreb').classList.toggle('on',!!U.panel);
 $('#night').hidden=!ui.night;
 $('#err').hidden=!now.error;$('#err').textContent=now.error;
 player.classList.toggle('quiet',ui.locked||!ui.show);
 player.classList.toggle('panel-open',!!U.panel);
 player.querySelector('.unlock').hidden=!ui.locked||!ui.show;
}
/* fills the played part of a slider */
const bar=s=>s.style.setProperty('--p',((s.value-(s.min||0))/((s.max||100)-(s.min||0))*100||0)+'%');
/* ---------- floating panel ---------- */
const ROT=['Auto','Landscape','Portrait'],LOOPS=['Play in order','Repeat one','Repeat all'];
const RATIOS=[['16:9',16/9],['4:3',4/3],['18:9',2],['1.85:1',1.85],['21:9',21/9],['2.39:1',2.39]];
const pick=(act,label,arg,on)=>b(act,label,'pk '+(on?'on':''),'',arg);
const tile=(act,i,label,arg,on)=>b(act,icon(i,label),'ptile '+(on?'on':''),label,arg);
const range=(id,label,min,max,val,shown,step=1)=>`<label class="sl"><span>${label}</span><output id="o-${id}">${shown}</output><input type="range" class="bar2" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" style="--p:${(val-min)/(max-min)*100}%" aria-label="${label}"></label>`;
const spdPos=s=>Math.round(1000*Math.log(s/.25)/Math.log(32)),spdAt=p=>Math.round(.25*Math.pow(32,p/1000)*20)/20;
const signed=n=>(n>0?'+':'')+n;
function panelBody(k){
 const marks=S.marks[now.id]||[];
 if(k=='main')return ['PLAYBACK TOOLS',`<div class="ptiles">${[
  tile('tool','speed',now.speed==1?'Speed':now.speed+'×','speed',now.speed!=1),tile('tool','ratio','Ratio','ratio',ui.aspect>0),tile('tool','cc','Subtitles','subs',(now.subs||[]).some(t=>t.on)),tile('tool','audio','Audio','audio'),
  tile('tool','rep',S.loop?LOOPS[S.loop]:'Repeat','repeat',S.loop>0),tile('shuffle','shuf','Shuffle','',S.shuffle),tile('ab','ab',now.a<0?'A–B':now.b<0?'Set B':'A–B on','',now.a>=0),tile('tool','filter','Filters','filters',S.filter.p!='Original'),
  tile('tool','eq','Equaliser','eq',S.eq.some(x=>x)),tile('tool','moon','Sleep','sleep',now.sleep>0),tile('tool','mark','Bookmarks','marks',marks.length>0),tile('tool','rot','Rotate','rotation',ui.rotate>0),
  now.secret?'':tile('shot','cam','Screenshot',''),now.secret?'':tile('pipNow','pip','Pop-up',''),now.secret?'':tile('bg','bg','Background','',S.background),tile('mute','mute','Mute','',ui.mute),
  tile('mirror','mirror','Mirror','',ui.mirror),tile('night','night','Night','',ui.night)].join('')}</div>`];
 if(k=='speed')return ['SPEED',`${range('spd','Speed',0,1000,spdPos(now.speed),now.speed+'×')}<div class="picks">${SPEEDS.map(x=>pick('speed',x+'×',x,Math.abs(now.speed-x)<.01)).join('')}</div>${now.speed>4?'<p class="hint">Very high speeds can stutter, depending on the phone and video.</p>':''}`];
 if(k=='ratio')return ['ASPECT RATIO',`<div class="picks">${['Fit','Fill','Stretch','Original'].map((n,i)=>pick('aspect',n,i,ui.aspect==i)).join('')}</div><h4>FIXED RATIOS</h4><div class="picks">${RATIOS.map(([n],i)=>pick('ratio',n,i,ui.aspect==4&&ui.ratio==RATIOS[i][1])).join('')}</div><p class="hint">Fit and Original keep the true shape. Fill crops the edges. Stretch and fixed ratios reshape the picture. Pinch to zoom.</p>`];
 if(k=='audio')return ['AUDIO TRACK',(now.audio||[]).map((t,i)=>pick('audioTrack',esc(t.name)+(t.ok?'':' (not supported)'),i,t.on)).join('')||'<p class="hint">This video has no audio track.</p>'];
 if(k=='subs')return ['SUBTITLES',`${pick('subTrack','Off',-1,!(now.subs||[]).some(t=>t.on))}${(now.subs||[]).map((t,i)=>pick('subTrack',esc(t.name),i,t.on)).join('')}
  ${now.secret?'':b('subFile',icon('plus','Load file (SRT, VTT, ASS)'),'wbtn')}${b('tool',icon('font','Appearance and timing'),'wbtn','','substyle')}`];
 if(k=='substyle')return ['APPEARANCE AND TIMING',`<h4>SIZE</h4><div class="picks">${SUBSIZE.map(([n],i)=>pick('subSize',n,i,S.sub.size==i)).join('')}</div><h4>COLOUR</h4><div class="picks">${SUBCOL.map(([n,c],i)=>pick('subColor',`<i class="dot" style="background:${c}"></i>${n}`,i,S.sub.color==i)).join('')}</div><h4>POSITION</h4><div class="picks">${SUBPOS.map(([n],i)=>pick('subPos',n,i,S.sub.pos==i)).join('')}</div><h4>DELAY</h4>${now.ext?`<div class="step">${b('delay','−0.5 s','pk','','-0.5')}<output>${signed(now.delay)} s</output>${b('delay','+0.5 s','pk','','0.5')}</div><p class="hint">Plus shows the words later, minus shows them sooner.</p>`:'<p class="hint">Delay works with subtitle files you load. Subtitles built into the video cannot be shifted.</p>'}`];
 if(k=='repeat')return ['REPEAT',`${LOOPS.map((n,i)=>pick('loop',n,i,S.loop==i)).join('')}${pick('shuffle','Shuffle: '+(S.shuffle?'On':'Off'),'',S.shuffle)}`];
 if(k=='filters')return ['VIDEO FILTERS',`<div class="looks">${FILTERS.map(([n,br,c,s,t])=>b('preset',`<i style="filter:brightness(${1+br/100}) contrast(${c}%) saturate(${s}%) sepia(${t>0?t*3:0}%) hue-rotate(${t<0?-t:0}deg)"></i><span>${n}</span>`,'sw2 '+(S.filter.p==n?'on':''),n,n)).join('')}</div>${range('f-b','Brightness',-50,50,S.filter.b,signed(S.filter.b))}${range('f-c','Contrast',50,150,S.filter.c,S.filter.c+'%')}${range('f-s','Saturation',0,200,S.filter.s,S.filter.s+'%')}`];
 if(k=='eq')return ['EQUALISER',['60 Hz','230 Hz','910 Hz','3.6 kHz','12 kHz'].map((f,i)=>range('eq'+i,f,-12,12,S.eq[i],signed(S.eq[i])+' dB')).join('')+b('eqReset','Reset','wbtn')];
 if(k=='sleep')return ['SLEEP TIMER',`${now.sleep?`<p class="hint">Stops in ${fmt(now.sleep)}</p>`:''}<div class="picks">${[0,15,30,45,60,90].map(m=>pick('sleep',m?m+' min':'Off',m,!m&&!now.sleep)).join('')}</div>`];
 if(k=='rotation')return ['ORIENTATION',ROT.map((n,i)=>pick('rotateTo',i?n:'Auto (follows the video)',i,ui.rotate==i)).join('')];
 if(k=='marks')return ['BOOKMARKS',`${b('markAdd',icon('plus','Add at '+fmt(now.pos)),'wbtn')}${marks.map((t,i)=>`<div class="mrow">${b('markGo',icon('mark',fmt(t)),'pk','',t)}${b('markDel',ic('trash'),'ib','Delete bookmark at '+fmt(t),i)}</div>`).join('')||'<p class="hint">No bookmarks for this video yet.</p>'}`];
 if(k=='queue')return ['QUEUE',queueHtml()];
}
function queueHtml(){
 if(!queue.length)return '<p class="hint">Loading…</p>';
 const i=now.index;
 return b('toCurrent','Go to current','wbtn')+queue.map((q,n)=>{const h=n==0&&i>0?'PREVIOUSLY PLAYED':n==i?'NOW PLAYING':n==i+1?'UP NEXT':'';
  return `${h?`<h4>${h}</h4>`:''}<div class="q${n==i?' cur':n<i?' past':''}" data-n="${n}">${n>i?`<span class="grab" data-drag="${n}" aria-label="Drag to reorder">${ic('drag')}</span>`:''}${b('qPlay',`<img alt="" src="${thumbUrl(q.id)}"><span>${esc(q.title.replace(/\.[^.]+$/,''))}</span>`,'qm','',n)}${n==i?'':b('qRemove',ic('close'),'ib','Remove from queue',n)}</div>`}).join('');
}
function drawPanel(){
 const el=$('#panel');if(!el)return;
 if(!U.panel){el.hidden=true;el.dataset.k='';return}
 const [title,body]=panelBody(U.panel),fresh=el.dataset.k!==U.panel,was=el.querySelector('.pbody'),st=was&&!fresh?was.scrollTop:0,opening=el.hidden;
 el.dataset.k=U.panel;el.hidden=false;
 el.innerHTML=`<div class="phead">${U.panel=='main'?'':b('tool',ic('down'),'ib','Back to playback tools','main')}<b>${title}</b>${b('panelClose',ic('close'),'ib','Close panel')}</div><div class="pbody">${body}</div>`;
 el.className='dk '+(U.panel=='eq'?'equaliser':U.panel)+(opening?' enter':'');
 placePanel();
 el.querySelector('.pbody').scrollTop=st;
 if(fresh&&U.panel=='queue')toCurrent();
}
function placePanel(){
 const el=$('#panel'),low=player.querySelector('.pbot'),top=player.querySelector('.ptop');if(!el||el.hidden)return;
 /* in landscape the panel may sit beside the buttons' row to gain height */
 const bottom=U.land?10:low.offsetHeight+16,roof=top.offsetHeight;
 el.style.bottom=bottom+'px';el.style.maxHeight=Math.max(120,Math.min(dev.clientHeight-bottom-roof,U.land?dev.clientHeight:dev.clientHeight*.56))+'px';
}
const toCurrent=()=>{const c=$('#panel .q.cur');if(c)$('#panel .pbody').scrollTop=Math.max(0,c.offsetTop-$('#panel .pbody').offsetTop-30)};
function openPanel(k){
 U.panel=k;if(k=='queue'){queue=[];Native.queueAsk()}
 if(k)ui.show=true;drawPanel();wake();
}
window.onQueue=q=>{queue=q;if(U.panel=='queue'){const before=$('#panel .pbody').scrollTop,first=!$('#panel .q');drawPanel();if(first)toCurrent();else $('#panel .pbody').scrollTop=before}};
function openPlayer(){
 ui={aspect:0,ratio:0,zoom:1,mirror:false,night:false,locked:false,mute:false,rotate:0,show:true};
 U.sel=null;U.pop=null;U.panel=null;drawPop();closeSheet();buildPlayer();player.hidden=false;root.classList.add('playing-mode');
 picture();Native.mute(false);Native.speed(1);S.eq.forEach((v,i)=>Native.eq(i,v));filter();subLook();
}
function closed(){now=null;U.sheet=null;U.panel=null;queue=[];sheetEl.innerHTML='';player.hidden=true;player.innerHTML='';root.classList.remove('playing-mode');sync();load();render()}
window.onPlayer=st=>{
 if(!st.open)return;
 const fresh=!now,old=now;now=st;
 if(fresh){hideAt=Date.now()+HIDE;openPlayer()}
 else if(old.id!==st.id){S.eq.forEach((v,i)=>Native.eq(i,v));if(U.panel&&U.panel!='queue')drawPanel();wake()}
 if(ui.show&&st.on&&!U.panel&&!U.busy&&Date.now()>hideAt)ui.show=false;
 if(!fresh&&U.panel){
  if(U.panel=='queue'&&(old.qv!==st.qv||old.index!==st.index))Native.queueAsk();
  const key={audio:'audio',subs:'subs',substyle:'delay',main:'a'}[U.panel];
  if(!U.busy&&key&&(JSON.stringify(old[key])!==JSON.stringify(st[key])||(U.panel=='main'&&old.b!==st.b)||(U.panel=='substyle'&&old.ext!==st.ext)))drawPanel();
 }
 paint();
};
window.onClosed=()=>{if(now)closed()};
window.onLibrary=()=>{load();if(!now)render()};
window.onLocked=()=>{U.vault=false;secret=[];U.pin='';if(!now){closeSheet();render()}};
function turned(){
 const l=innerWidth>innerHeight;if(l===U.land)return;
 U.land=l;U.pop=null;dev.classList.toggle('land',l);
 if(now)placePanel();else{drawPop();render()}
}
window.onRotate=()=>setTimeout(()=>{turned();look()},200);
window.onMessage=toast;
addEventListener('resize',()=>{turned();placePanel()});

/* player actions do not redraw the library */
const redraw=f=>a=>{f(a);drawPanel()};
const PA={
 closePlayer:()=>{Native.close();closed()},toggle:()=>Native.toggle(),next:()=>Native.next(),prev:()=>Native.prev(),
 back10:()=>{Native.skip(-S.skip);hud('−'+S.skip+' s')},fwd10:()=>{Native.skip(S.skip);hud('+'+S.skip+' s')},
 panel:()=>openPanel(U.panel?null:'main'),tool:a=>openPanel(a),panelClose:()=>openPanel(null),
 rotate:()=>{ui.rotate=(ui.rotate+1)%3;Native.rotate(ui.rotate);hud('Orientation: '+ROT[ui.rotate]);if(U.panel=='rotation')drawPanel()},
 rotateTo:redraw(a=>{ui.rotate=+a;Native.rotate(ui.rotate)}),
 pipNow:()=>{openPanel(null);Native.pictureInPicture()},shot:()=>{openPanel(null);Native.screenshot()},
 ab:redraw(()=>{Native.ab();if(now.a<0)hud('A set. Press A–B again for B');else if(now.b>=0)hud('A–B repeat off')}),
 speed:a=>{now.speed=+a;Native.speed(+a);openPanel(null);hud(a+'×')},
 aspect:a=>{ui.aspect=+a;ui.ratio=0;picture();openPanel(null)},ratio:a=>{ui.aspect=4;ui.ratio=RATIOS[+a][1];picture();openPanel(null)},
 audioTrack:a=>{Native.audioTrack(+a);openPanel(null)},subTrack:a=>{Native.subTrack(+a);openPanel(null)},
 subFile:()=>{openPanel(null);Native.pickSubtitle()},
 subSize:redraw(a=>{S.sub.size=+a;subLook()}),subColor:redraw(a=>{S.sub.color=+a;subLook()}),subPos:redraw(a=>{S.sub.pos=+a;subLook()}),
 delay:a=>{now.delay=Math.round((now.delay+ +a)*10)/10;Native.subDelay(now.delay);drawPanel()},
 loop:redraw(a=>{S.loop=+a;sync()}),shuffle:redraw(()=>{S.shuffle=!S.shuffle;Native.shuffle(S.shuffle);hud('Shuffle '+(S.shuffle?'on':'off'))}),
 preset:redraw(a=>{const [p,br,c,s,t]=FILTERS.find(f=>f[0]==a);S.filter={p,b:br,c,s,t};filter()}),
 eqReset:redraw(()=>{S.eq=[0,0,0,0,0];S.eq.forEach((v,i)=>Native.eq(i,v))}),
 sleep:a=>{Native.sleep(+a);openPanel(null);hud(+a?'Stops in '+a+' minutes':'Sleep timer off')},
 markAdd:redraw(()=>{const t=Math.floor(now.pos),m=S.marks[now.id]||[];if(!m.includes(t))S.marks[now.id]=[...m,t].sort((a,c)=>a-c)}),
 markGo:a=>{Native.seek(+a);now.pos=+a;openPanel(null)},markDel:redraw(a=>{S.marks[now.id].splice(+a,1);if(!S.marks[now.id].length)delete S.marks[now.id]}),
 qPlay:a=>{Native.queueJump(+a)},qRemove:a=>Native.queueRemove(+a),toCurrent,
 night:redraw(()=>ui.night=!ui.night),mirror:redraw(()=>{ui.mirror=!ui.mirror;picture()}),mute:redraw(()=>{ui.mute=!ui.mute;Native.mute(ui.mute)}),
 bg:redraw(()=>{S.background=!S.background;sync();hud('Background audio '+(S.background?'on':'off'))}),
 lockScreen:()=>{openPanel(null);ui.locked=true;hud('Controls locked')},unlockScreen:()=>{ui.locked=false}
};
