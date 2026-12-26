/* The Now Playing screen and its queue. */
const nowEl=()=>$('#now');
let shown=null,skipDir=1,closing;
function openNow(queue){
 if(U.cur<0&&!U.on)return;
 clearTimeout(closing);
 const from=$('.mini .art')?.getBoundingClientRect(),el=nowEl();
 U.now=true;U.queue=false;shown=null;
 el.hidden=false;el.className='enter';
 el.innerHTML=`<div class="backdrop"></div>
 <div class="nowtop">${b('closeNow',ic('down'),'round glass','Close player')}<div class="grow"><small>NOW PLAYING</small><span class="cut small" id="nfrom"></span></div>${b('menuNow',ic('dots'),'round glass','Song options')}</div>
 <div class="body"><div class="stage"><div class="deck ${S.art}"><div class="disc"><div class="spin"></div></div><div class="sleeve"></div></div></div>
 <div class="side"><div class="meta"><div class="grow"><h2 class="cut" id="ntitle"></h2>${b('goArtist','','link dim cut','Go to artist')}</div>${b('fav',ic('heart'),'round glass heart','Favourite')}</div>
 <div class="console glass"><input type="range" id="seek" min="0" step="1" aria-label="Seek"><div class="times"><span id="el"></span><span id="du"></span></div>
 <div class="transport">${b('shuffle',ic('shuffle'),'round mode','Shuffle')}${b('prev',ic('prev'),'round','Previous song')}${b('toggle','','bigplay','Play or pause')}${b('next',ic('next'),'round','Next song')}${b('repeat','','round mode','Repeat')}</div></div>
 <div class="tools">${b('queue',ic('queue')+'Queue','glass','Queue')}${b('eq',ic('eq')+'Sound','glass','Equalizer')}${b('sleep',ic('timer')+'<span id="nsleep">Sleep</span>','glass','Sleep timer')}</div></div></div>
 <div id="queue" class="glass" hidden></div>`;
 paintNow();
 const to=$('.deck',el);
 if(from&&S.motion&&to.animate){const r=to.getBoundingClientRect();to.animate([{transform:`translate(${from.left+from.width/2-r.left-r.width/2}px,${from.top+from.height/2-r.top-r.height/2-innerHeight*.5}px) scale(${from.width/r.width})`},{transform:'none'}],{duration:420,easing:'cubic-bezier(.22,.8,.24,1)'})}
 if(queue)openQueue();
}
function closeNow(){
 U.now=false;U.queue=false;Native.queueClosed();
 const el=nowEl();el.className='leave';
 closing=setTimeout(()=>{el.hidden=true;el.innerHTML=''},S.motion?280:0);
 drawDock();
}
function paintNow(){
 if(!U.now)return;
 const t=G(U.cur),el=nowEl(),deck=$('.deck',el);
 if(shown!==t.id){
  const first=shown===null;shown=t.id;
  $('#ntitle',el).textContent=t.title;$('#nfrom',el).textContent=t.album;$('[data-act=goArtist]',el).textContent=t.artist;
  $('.sleeve',el).innerHTML=art(t.id);$('.disc .spin',el).innerHTML=art(t.id);
  $('.backdrop',el).style.backgroundImage=M.has(t.id)&&!noArt.has(t.id)?`url("${artUrl(t.id)}")`:'none';
  $('#seek',el).max=t.dur||1;$('#du',el).textContent=fmt(t.dur);
  if(!first){const c=skipDir<0?'from-left':'from-right';for(const x of [$('.sleeve',el),$('.meta .grow',el)]){x.classList.remove('from-left','from-right');void x.offsetWidth;x.classList.add(c)}skipDir=1}
 }
 deck.className=`deck ${S.art} ${U.on?'spinning':''}`;
 const play=$('.bigplay',el),want=U.on?'pause':'play';if(play.dataset.i!==want){play.dataset.i=want;play.innerHTML=ic(want)}
 const sh=$('[data-act=shuffle]',el);sh.classList.toggle('on',U.shuf);sh.setAttribute('aria-pressed',U.shuf);
 const rp=$('[data-act=repeat]',el),mode=String(U.rep);if(rp.dataset.i!==mode){rp.dataset.i=mode;rp.innerHTML=ic('repeat')+(U.rep==2?'<em>1</em>':'');rp.classList.toggle('on',U.rep>0);rp.setAttribute('aria-label',['Repeat off','Repeat all','Repeat one'][U.rep])}
 $('.heart',el).classList.toggle('on',S.fav.includes(U.cur));
 $('#nsleep',el).textContent=U.sleep?fmt(U.sleep):'Sleep';$('[data-act=sleep]',el).classList.toggle('on',U.sleep>0);
 paintTime();
}
function paintTime(){
 const d=G(U.cur).dur,f=d?Math.min(1,U.pos/d):0;
 const ring=$('.mini .ring');if(ring)ring.style.setProperty('--p',f);
 const s=U.now&&$('#seek');if(!s)return;
 if(!U.seeking){s.value=U.pos;s.style.setProperty('--p',f*100+'%');$('#el').textContent=fmt(U.pos)}
}
function queueRows(){
 const past=U.history.filter(i=>M.has(i)).slice(-15);
 const still=(t,extra)=>row(t,'queue',extra).replace('row playing','row');
 const next=U.following.map((id,i)=>M.has(id)?`<div class="up" data-id="${id}">${still(M.get(id),b('dequeue',ic('close'),'more','Remove from queue',i)+`<span class="handle" role="img" aria-label="Drag to reorder">${ic('drag')}</span>`)}</div>`:'').join('');
 return `${past.length?`<div class="label">Previously played</div><div class="past">${past.map(i=>still(M.get(i),'')).join('')}</div>`:''}<div class="label" id="qnow">Now playing</div>${M.has(U.cur)?row(M.get(U.cur),'queue',''):'<p class="dim">Nothing is playing.</p>'}<div class="label">Up next</div><div id="upnext">${next}</div>${next?'':'<p class="dim" style="padding:0 8px">Nothing follows this song. Play from a list, turn on repeat, or add songs with ⋮.</p>'}`;
}
function drawQueue(jumpToNow){
 const q=$('#queue');if(!q||!U.queue||U.dragging)return;
 const list=$('.list',q),top=list?list.scrollTop:0,sel=U.sel;U.sel=null;
 q.innerHTML=`<header><h2 class="grow">Queue</h2>${U.moved?b('resetOrder','Reset order','chip on'):''}${b('closeQueue',ic('close'),'round','Close queue')}</header><div class="list">${queueRows()}</div>`;
 U.sel=sel;
 const n=$('.list',q);n.scrollTop=jumpToNow?Math.max(0,$('#qnow',q).offsetTop-n.offsetTop-10):top;
}
function openQueue(){U.queue=true;const q=$('#queue');q.hidden=false;drawQueue(true)}
function closeQueue(){U.queue=false;U.moved=false;Native.queueClosed();const q=$('#queue');if(q){q.hidden=true;q.innerHTML=''}}
/* drag a queued song; the others move around it */
function startDrag(e){
 e.preventDefault();
 const item=e.target.closest('.up'),list=item.parentNode,box=item.closest('.list');
 const ids=()=>[...list.children].map(c=>+c.dataset.id),before=ids().join();
 U.dragging=true;item.firstElementChild.classList.add('lift');
 const move=ev=>{
  const y=ev.clientY,r=box.getBoundingClientRect();
  if(y<r.top+50)box.scrollTop-=12;else if(y>r.bottom-50)box.scrollTop+=12;
  let n;
  while((n=item.previousElementSibling)&&y<n.getBoundingClientRect().top+n.offsetHeight/2)list.insertBefore(n,item.nextSibling);
  while((n=item.nextElementSibling)&&y>n.getBoundingClientRect().top+n.offsetHeight/2)list.insertBefore(n,item);
 };
 const end=()=>{
  removeEventListener('pointermove',move);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);
  U.dragging=false;item.firstElementChild.classList.remove('lift');
  if(ids().join()!=before){U.following=ids();U.moved=true;Native.reorder(JSON.stringify(U.following))}
  drawQueue();
 };
 addEventListener('pointermove',move);addEventListener('pointerup',end);addEventListener('pointercancel',end);
}
