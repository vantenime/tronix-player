/* Navigation, events and the link to the player. */
const top=()=>U.stack[U.stack.length-1];
const isDark=()=>S.theme=='system'?Native.systemDark():S.theme=='dark';
function save(){try{localStorage.setItem('butr',JSON.stringify(S))}catch(e){}}
const syncHidden=()=>{if(T.length)Native.setHidden(JSON.stringify(S.filter?hiddenTracks().map(t=>t.id):[]))};
function look(){
 const dark=isDark(),a=ACCENTS.find(x=>x[0]==S.accent)||ACCENTS[0],hex=a[2]||(dark?'#f5f5f4':'#111113'),root=document.documentElement;
 root.dataset.theme=dark?'dark':'light';root.dataset.accent=a[0];root.dataset.motion=S.motion?'on':'off';
 const n=parseInt(hex.slice(1),16),light=(.299*(n>>16)+.587*((n>>8)&255)+.114*(n&255))>140;
 root.style.setProperty('--accent',hex);root.style.setProperty('--onaccent',light?'#0c0c0d':'#ffffff');
 Native.look(dark,S.rotate,hex);
}
let toastTimer;
function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,2000)}
/* draw the current page; anim is push, back, tab or nothing for a quiet refresh */
function render(anim){
 const screen=$('#screen'),r=top(),old=$('.page',screen);
 if(!anim&&old){const st=old.scrollTop,shelves=$$('.shelf,.chips',old).map(x=>x.scrollLeft);old.className='page';old.innerHTML=view(r);old.scrollTop=st;$$('.shelf,.chips',old).forEach((x,i)=>x.scrollLeft=shelves[i]||0);watch(old)}
 else{const p=document.createElement('main');p.className='page '+(anim||'');p.innerHTML=view(r);screen.replaceChildren(p);p.scrollTop=r.scroll||0;watch(p)}
 drawDock();
}
let dockKey='';
function drawDock(){
 const dock=$('#dock'),t=G(U.cur),tab=U.stack[0].n;
 const key=[U.sel?U.sel.size:'x',tab,U.cur,U.on].join();
 if(key==dockKey)return;
 const sameTrack=dockKey.split(',')[2]==String(U.cur);dockKey=key;
 const nav=`<nav class="glass" aria-label="Main">${[['home','Home'],['library','Library'],['search','Search'],['settings','Settings']].map(([k,n])=>b('tab',ic(k)+`<span>${n}</span>`,tab==k?'on':'',n,k)).join('')}</nav>`;
 if(U.sel){const n=U.sel.size;dock.innerHTML=`<div class="selbar glass"><div class="top" style="margin:0"><span class="grow">${n} selected</span>${b('selAll','Select all','chip')}${b('selEnd',ic('close'),'round','Cancel selection')}</div><div class="actions">${join('selAdd','Add to playlist','plus')}${join('selQueue','Add to queue','queue','',true)}</div></div>`;return}
 const mini=M.has(U.cur)?`<div class="mini glass"><span class="ring">${art(t.id)}</span>${b('openNow',`<span class="cut">${esc(t.title)}</span><span class="dim small cut">${esc(t.artist)}</span>`,'info'+(sameTrack?'':' from-right'),'Open player')}${b('toggle',ic(U.on?'pause':'play'),'round play',U.on?'Pause':'Play')}${b('next',ic('next'),'round','Next song')}</div>`:'';
 dock.innerHTML=mini+nav;paintTime();
}
function go(route){const p=$('.page');if(p)top().scroll=p.scrollTop;U.stack.push(route);U.sel=null;render('push')}
function back(){if(U.stack.length<2)return false;U.stack.pop();U.sel=null;render('back');return true}
const tabTo=n=>{const same=U.stack[0].n==n&&U.stack.length==1;U.stack=[{n}];U.sel=null;if(same){$('.page').scrollTo({top:0,behavior:'smooth'});drawDock()}else render('tab')};
const redraw=()=>{dockKey='';render()};
function play(id,ids){
 if(!ids?.length)return;
 U.cur=id;U.on=true;U.pos=0;mark();drawDock();paintNow();
 Native.playFrom(String(id),JSON.stringify(ids));
}
/* move the "now playing" marker without redrawing the page */
function mark(){
 document.documentElement.classList.toggle('on-air',U.on);
 $$('#screen .row[data-id]').forEach(r=>r.classList.toggle('playing',+r.dataset.id===U.cur));
}
function setFav(id){
 const was=S.fav.includes(id);S.fav=was?S.fav.filter(x=>x!=id):[...S.fav,id];Native.toggleFav(String(id));
}
function addTo(name,ids){
 const list=name=='Favourites'?S.fav:S.lists[name],fresh=ids.filter(i=>!list.includes(i));
 if(name=='Favourites')fresh.forEach(setFav);else list.push(...fresh);
 U.sel=null;closeSheet();save();redraw();
 toast(fresh.length?`Added ${plural(fresh.length,'song')} to ${name}`:'Already in '+name);
}
const nameTaken=n=>n=='Favourites'||Object.hasOwn(S.lists,n)||n=='__proto__';
const leaveSheet=()=>closeSheet();
const A={
 tab:a=>tabTo(a),back:()=>back(),
 seg:a=>{U.seg=a;if(top().n=='library')render();else{U.stack=[{n:'library'}];U.sel=null;render('tab')}},
 open:a=>{const i=a.indexOf('|');go({n:a.slice(0,i),name:a.slice(i+1)})},
 sort:a=>{S.sort=a;render()},
 track:a=>{
  const [id,key]=a.split('|'),n=+id;
  if(U.sel&&key!='queue'){U.sel.has(n)?U.sel.delete(n):U.sel.add(n);const r=$(`#screen .row[data-id="${n}"]`);if(r)r.outerHTML=row(M.get(n),key);drawDock();return}
  if(key=='queue'){U.cur=n;U.on=true;Native.jump(id)}else play(n,U.lists[key]);
  if(key!='queue'&&!U.now)openNow();
 },
 playAll:a=>{const l=U.lists[a];Native.setShuffle(false);play(l?.[0],l)},
 shuffleList:a=>{const l=U.lists[a];if(!l?.length)return;Native.setShuffle(true);play(l[Math.floor(Math.random()*l.length)],l)},
 shuffleAll:()=>{U.lists.all=visible().map(t=>t.id);A.shuffleList('all')},
 resume:()=>{if(!M.has(U.cur))return;U.on=true;Native.toggle();openNow()},
 toggle:()=>{U.on=!U.on;mark();drawDock();paintNow();Native.toggle()},
 next:()=>{skipDir=1;Native.next()},prev:()=>{skipDir=-1;Native.prev()},
 shuffle:()=>{U.shuf=!U.shuf;paintNow();Native.shuffle();toast('Shuffle '+(U.shuf?'on':'off'))},
 repeat:()=>{U.rep=(U.rep+1)%3;paintNow();Native.repeat();toast(['Repeat off','Repeat all','Repeat one'][U.rep])},
 openNow:()=>openNow(),closeNow,queue:openQueue,closeQueue,
 fav:()=>{if(M.has(U.cur)){setFav(U.cur);paintNow()}},
 favId:a=>{setFav(+a);closeSheet();redraw();paintNow()},
 menu:a=>{const [id,key]=a.split('|');openSheet({k:'menu',id:+id,from:key})},
 menuNow:()=>{if(M.has(U.cur))openSheet({k:'menu',id:U.cur,from:'now'})},
 closeSheet:leaveSheet,
 playNext:a=>{Native.enqueue(a,true);closeSheet();toast('Plays next')},addQueue:a=>{Native.enqueue(a,false);closeSheet();toast('Added to queue')},
 addTo:a=>openSheet({k:'add',ids:[+a]}),addSel:a=>addTo(a,U.sheet.ids),
 removeFrom:a=>{const l=S.lists[top().name];const i=l.indexOf(+a);if(i>=0)l.splice(i,1);closeSheet();redraw()},
 goAlbum:a=>{const t=G(+a);closeSheet();if(U.now)closeNow();go({n:'album',name:t.album})},
 goArtist:a=>{const t=G(a?+a:U.cur);if(!M.has(t.id))return;closeSheet();if(U.now)closeNow();go({n:'artist',name:t.artist})},
 mark:a=>{const n=+a;S.keep=S.keep.filter(x=>x!=n);if(!S.hide.includes(n))S.hide.push(n);S.filter=true;syncHidden();closeSheet();redraw();toast('Marked as voice note')},
 keep:a=>{const n=+a;if(S.keep.includes(n))S.keep=S.keep.filter(x=>x!=n);else{S.keep.push(n);S.hide=S.hide.filter(x=>x!=n)}syncHidden();drawSheet();redraw()},
 newList:()=>openSheet({k:'name'}),listMenu:a=>openSheet({k:'list',name:a}),
 rename:a=>openSheet({k:'name',old:a}),askDelete:a=>openSheet({k:'delete',name:a}),
 deleteList:a=>{delete S.lists[a];closeSheet();if(top().n=='playlist')back();redraw();toast('Playlist deleted')},
 selAll:()=>{const key={library:'songs',search:'search',home:'fresh'}[top().n]||'detail';(U.lists[key]||[]).forEach(i=>U.sel.add(i));redraw()},
 selEnd:()=>{U.sel=null;redraw()},
 selAdd:()=>{if(U.sel.size)openSheet({k:'add',ids:[...U.sel]})},
 selQueue:()=>{const n=U.sel.size;if(!n)return;U.sel.forEach(i=>Native.enqueue(String(i),false));U.sel=null;redraw();toast(plural(n,'song')+' added to queue')},
 dequeue:a=>{U.following.splice(+a,1);drawQueue();Native.dequeue(+a)},
 resetOrder:()=>{U.moved=false;Native.resetOrder()},
 eq:()=>openSheet({k:'eq'}),sleep:()=>openSheet({k:'sleep'}),review:()=>openSheet({k:'review'}),
 setSleep:a=>{U.sleep=+a*60;Native.sleep(+a);closeSheet();paintNow();if(top().n=='settings')render();toast(+a?'Stops in '+a+' minutes':'Sleep timer off')},
 preset:a=>{S.eq=PRESETS[a].slice();S.eq.forEach((v,i)=>Native.eq(i,v));drawSheet()},
 accent:a=>{S.accent=a;look();render()},
 theme:()=>{S.theme=isDark()?'light':'dark';look();render()},
 pick:a=>{const [k,v]=a.split('|');S[k]=v;look();render()},
 switch:a=>{S[a]=!S[a];look();syncHidden();const el=$(`.sw[data-arg="${a}"]`);el?.setAttribute('aria-checked',S[a]);setTimeout(()=>{if(top().n=='settings')render()},S.motion?280:0)},
 rescan:()=>{if(U.scanning)return;U.scanning=true;U.before=T.length;Native.rescanDevice();toast('Scanning your phone');render()},
 access:()=>Native.askAccess()
};
let swallow=0;
document.addEventListener('click',e=>{
 if(Date.now()<swallow)return;
 const el=e.target.closest('[data-act]');if(!el)return;
 if(el.classList.contains('scrim')&&e.target!==el)return;
 A[el.dataset.act]?.(el.dataset.arg);save();
});
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.id=='q'){U.q=t.value;const r=$('#results');r.innerHTML=results();watch($('.page'));return}
 if(t.type!='range')return;
 t.style.setProperty('--p',(t.value-t.min)/(t.max-t.min)*100+'%');
 if(t.id=='seek'){U.seeking=true;$('#el').textContent=fmt(+t.value)}
 else if(t.dataset.eq){const i=+t.dataset.eq;S.eq[i]=+t.value;Native.eq(i,S.eq[i]);t.closest('label').firstElementChild.textContent=(S.eq[i]>0?'+':'')+S.eq[i];save()}
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.id=='seek'){U.seeking=false;U.pos=+t.value;Native.seek(U.pos);paintTime()}
 else if(t.id=='short'){S.short=+t.value;save();syncHidden();render()}
});
document.addEventListener('submit',e=>{
 e.preventDefault();
 const name=$('#pln').value.trim(),s=U.sheet;
 if(!name)return toast('Enter a name');
 if(name!==s.old&&nameTaken(name))return toast('That name is taken');
 if(e.target.id=='addNew'){S.lists[name]=[];addTo(name,s.ids);return}
 if(s.old){if(name!==s.old){S.lists[name]=S.lists[s.old];delete S.lists[s.old];if(top().n=='playlist')top().name=name}}else{S.lists[name]=[];toast('Playlist created')}
 closeSheet();save();redraw();
});
/* press and hold selects; drag handles reorder; swipes on the player and mini player */
let press=null,swipe=null;
document.addEventListener('pointerdown',e=>{
 if(e.target.closest('.handle'))return startDrag(e);
 const rowBtn=e.target.closest('#screen .row>[data-act=track]');
 if(rowBtn&&!U.sel){press={x:e.clientX,y:e.clientY};press.timer=setTimeout(()=>{swallow=Date.now()+700;U.sel=new Set([+rowBtn.dataset.arg.split('|')[0]]);press=null;navigator.vibrate?.(20);redraw()},450)}
 const zone=e.target.closest('.mini')?'mini':e.target.closest('#now')&&!e.target.closest('#queue,input,.console,.tools,.meta')?'now':null;
 if(zone)swipe={zone,x:e.clientX,y:e.clientY,deck:!!e.target.closest('.deck')};
});
const endPress=()=>{if(press){clearTimeout(press.timer);press=null}};
addEventListener('pointermove',e=>{if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>10)endPress()});
addEventListener('pointercancel',()=>{endPress();swipe=null});
addEventListener('pointerup',e=>{
 endPress();const s=swipe;swipe=null;if(!s)return;
 const dx=e.clientX-s.x,dy=e.clientY-s.y,ax=Math.abs(dx),ay=Math.abs(dy);
 if(Math.max(ax,ay)<12){if(s.zone=='now'&&s.deck){S.art=S.art=='cover'?'vinyl':'cover';save();paintNow()}return}
 if(ax>ay&&ax>60){swallow=Date.now()+300;dx<0?A.next():A.prev()}
 else if(ay>ax&&s.zone=='now'&&dy>90){swallow=Date.now()+300;closeNow()}
 else if(ay>ax&&dy<-50){swallow=Date.now()+300;s.zone=='mini'?openNow():openQueue()}
});
document.addEventListener('contextmenu',e=>e.preventDefault());
/* callbacks from Android */
window.onState=st=>{
 if(st.cur===undefined)return;
 const changed=U.cur!==st.cur,shelfStale=changed&&top().n=='home',favChanged=(st.fav||[]).join()!=S.fav.join(),queueKey=[U.cur,U.following,U.history,U.moved].join('|');
 Object.assign(U,{cur:st.cur,on:st.on,pos:st.pos,shuf:st.shuf,rep:st.rep,following:st.upcoming,history:st.history,moved:st.moved,sleep:st.sleep});
 S.fav=st.fav||S.fav;save();mark();
 if(shelfStale||(favChanged&&(top().n=='home'||top().name=='Favourites')))render();else drawDock();
 paintNow();
 if(U.queue&&queueKey!==[U.cur,U.following,U.history,U.moved].join('|'))drawQueue();
};
window.onMessage=toast;
window.onLibrary=()=>{const before=JSON.stringify(T);load();if(JSON.stringify(T)!==before){noArt.clear();syncHidden();redraw()}else if(!T.length)redraw()};
window.onScanned=()=>{if(!U.scanning)return;U.scanning=false;load();noArt.clear();syncHidden();const n=T.length-U.before;toast(n>0?plural(n,'new file')+' found':'Your library is up to date');redraw()};
window.onRotate=()=>setTimeout(()=>{look();paintNow()},200);
window.goBack=()=>{
 if(U.sheet)closeSheet();else if(U.queue)closeQueue();else if(U.now)closeNow();else if(U.sel){U.sel=null;redraw()}else if(!back()){if(U.stack[0].n=='home')return false;tabTo('home')}
 return true;
};
setInterval(()=>{if(U.on&&!document.hidden){U.pos=Native.position();paintTime()}},500);
setInterval(()=>{if(U.sleep>0){U.sleep--;const n=$('#nsleep');if(n)n.textContent=U.sleep?fmt(U.sleep):'Sleep'}},1000);
load();look();syncHidden();S.eq.forEach((v,i)=>Native.eq(i,v));Native.initFavs(JSON.stringify(S.fav));render('tab');Native.ready();
