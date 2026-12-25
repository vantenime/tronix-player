(()=>{
const P={play:'<path class="f" d="M7 4l13 8-13 8z"/>',pause:'<path class="f" d="M6 4h4v16H6zM14 4h4v16h-4z"/>',
next:'<path class="f" d="M5 5l10 7-10 7zM16 5h3v14h-3z"/>',prev:'<path class="f" d="M19 5L9 12l10 7zM5 5h3v14H5z"/>',
dots:'<path class="f" d="M10 4h4v4h-4zM10 10h4v4h-4zM10 16h4v4h-4z"/>',down:'<path d="M15 5l-7 7 7 7"/>',
moon:'<path d="M20 14A8 8 0 0110 4a8 8 0 1010 10z"/>',lib:'<path d="M4 4v16M9 4v16M14 5l5 15"/>',lock:'<path d="M6 11h12v9H6zM8 11V8a4 4 0 018 0v3"/>',
open:'<path d="M6 11h12v9H6zM8 11V8a4 4 0 017-2"/>',gear:'<path d="M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/>',
grid:'<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',list:'<path d="M3 6h18M3 12h18M3 18h18"/>',
pip:'<path d="M3 5h18v14H3zM12 12h7v5h-7z"/>',rot:'<path d="M4 12a8 8 0 018-8h6M15 1l3 3-3 3M20 12a8 8 0 01-8 8H6M9 23l-3-3 3-3"/>'};
const ic=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const LOGO='<svg viewBox="60 45 250 360" aria-hidden="true"><path fill="currentColor" d="M60 45L146.5 107.3 92.3 146.3 60 123zM161.7 118.2L228.75 166.5 174.6 205.5 107.6 157.3z"/><path fill="#ff5a14" d="M244 177.5L310 225 60 405 60 310z"/></svg>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s),dev=$('#dev'),screen=$('#screen'),player=$('#player'),sheetEl=$('#sheet');
const SIZES=[['Small',1],['Medium',1.18],['Large',1.36]];
const def={dark:false,size:0,grid:false,sort:'added',fav:[],resume:true,autoNext:true,loop:0,background:false,pip:true,gestures:true,skip:10,eq:[0,0,0,0,0]};
let S={...def};try{Object.assign(S,JSON.parse(localStorage.getItem('tronix-video')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('tronix-video',JSON.stringify(S))}catch(e){}};
const U={tab:'lib',view:'All',folder:null,q:'',limit:150,sel:null,pin:'',pinFirst:'',pinMsg:'',vault:false,sheet:null,land:innerWidth>innerHeight};
let V=[],secret=[],allowed=true;
let now=null,ui={aspect:0,zoom:1,mirror:false,night:false,locked:false,mute:false,rotate:0,show:true};

const fmt=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600),m=Math.floor(s/60)%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0')};
const mb=n=>n>=1e9?(n/1e9).toFixed(1)+' GB':Math.max(1,Math.round(n/1e6))+' MB';
const b=(act,inner,cls='',label='',arg='')=>`<button class="${cls}" data-act="${act}" data-arg="${esc(arg)}"${label?` aria-label="${esc(label)}"`:''}>${inner}</button>`;
const sw=(key,label)=>`<button class="sw" role="switch" aria-checked="${!!S[key]}" aria-label="${label}" data-act="sw" data-arg="${key}"></button>`;
const setRow=(key,l,s)=>`<div class="row"><div class="grow"><div class="lab">${l}</div><div class="sub">${s}</div></div>${sw(key,l)}</div>`;
let tt;function toast(m){$('#toasts').innerHTML=`<div class="toast" role="status">${esc(m)}</div>`;clearTimeout(tt);tt=setTimeout(()=>$('#toasts').innerHTML='',2600)}

function sync(){
 dev.dataset.t=S.dark?'dark':'light';dev.style.setProperty('--fs',SIZES[S.size][1]);
 Native.settings(S.resume,S.autoNext,S.loop,S.background,S.pip);Native.look(S.dark,SIZES[S.size][1]);
}
function load(){
 allowed=Native.allowed();
 let raw=[];try{raw=JSON.parse(Native.scan())}catch(e){}
 V=raw.map(v=>{const p=(v.path||'').replace(/\/$/,'');return{...v,name:v.file.replace(/\.[^.]+$/,''),path:p,folder:p.split('/').pop()||'Storage'}});
 secret=[];if(U.vault)try{secret=JSON.parse(Native.vaultList()).map(v=>({...v,name:v.file.replace(/\.[^.]+$/,''),folder:'Private',pos:0}))}catch(e){}
}
function listed(){
 let l=V;
 if(U.folder)l=l.filter(v=>v.path===U.folder);
 else if(U.view=='Favourites')l=l.filter(v=>S.fav.includes(v.id));
 else if(U.view=='Recent')l=l.filter(v=>v.last);
 const q=U.q.toLowerCase();if(q)l=l.filter(v=>(v.file+v.folder).toLowerCase().includes(q));
 const by={added:(a,c)=>c.added-a.added,name:(a,c)=>a.name.localeCompare(c.name),size:(a,c)=>c.size-a.size,dur:(a,c)=>c.dur-a.dur}[S.sort];
 return [...l].sort(U.view=='Recent'&&!U.folder?(a,c)=>c.last-a.last:by);
}
function card(v,isSecret){
 const sel=U.sel&&!isSecret,on=sel&&U.sel.has(v.id);
 return `<div class="vid" data-id="${v.id}">${b(isSecret?'playSecret':'play',`<span class="th"><img loading="lazy" alt="" src="https://thumb.local/${v.id}"><span>${fmt(v.dur)}</span>${v.pos&&v.dur?`<i style="width:${Math.min(100,v.pos/v.dur*100)}%"></i>`:''}</span><span class="info"><span class="name">${esc(v.name)}</span><div class="sub">${mb(v.size)}${v.h?' · '+Math.min(v.w,v.h)+'p':''} · ${esc(v.folder)}</div>${!isSecret&&!v.last&&Date.now()/1000-v.added<259200?'<span class="badge">NEW</span>':''}${S.fav.includes(v.id)?'<span class="badge">♥</span>':''}</span>`,'main','',v.id)}
 ${sel?b('play',on?'✓':'',`check ${on?'on':''}`,(on?'Deselect ':'Select ')+v.name,v.id):b(isSecret?'secretMenu':'menu',ic('dots'),'ib','Options for '+v.name,v.id)}</div>`;
}
function videoList(l,isSecret){
 return `<div class="${S.grid?'grid':''}">${l.slice(0,U.limit).map(v=>card(v,isSecret)).join('')}</div>${l.length>U.limit?b('more',`Show more (${l.length-U.limit})`,'cta'):''}`;
}
function library(){
 if(!allowed)return `<div class="pin"><p>Tronix needs permission to see the videos on this phone.</p>${b('access','Allow video access','cta or')}<p class="sub">If nothing happens, open Android Settings, Apps, Tronix Video, Permissions.</p></div>`;
 const views=['All','Folders','Recent','Favourites'];
 let h=`<input class="field" id="q" type="search" placeholder="Search videos" aria-label="Search videos" value="${esc(U.q)}">
 <div class="chips">${views.map(v=>b('view',v.toUpperCase(),'chip '+(U.view==v&&!U.folder?'on':''),'',v)).join('')}</div>`;
 if(U.folder)h+=`${b('back','‹ All folders','link')}<h3>${esc(U.folder.split('/').pop()||'Storage')}</h3>`;
 if(U.view=='Folders'&&!U.folder){
  const m=new Map();V.forEach(v=>{if(!U.q||v.folder.toLowerCase().includes(U.q.toLowerCase()))m.set(v.path,(m.get(v.path)||0)+1)});
  return h+([...m].sort().map(([p,n],i)=>`<div class="row">${b('folder',`<span class="num">${String(i+1).padStart(3,'0')}</span><span class="grow"><div class="name">${esc(p.split('/').pop()||'Storage')}</div><div class="sub">${n} video${n>1?'s':''} · ${esc(p)}</div></span>`,'main','',p)}</div>`).join('')||'<p class="sub">No folders with videos.</p>');
 }
 const l=listed();
 const last=[...V].filter(v=>v.last&&v.pos>0).sort((a,c)=>c.last-a.last)[0];
 if(last&&U.view=='All'&&!U.q&&!U.folder&&!U.sel)h+=b('play',`<span class="th"><img alt="" src="https://thumb.local/${last.id}"><i style="width:${last.pos/last.dur*100}%"></i></span><span class="info"><span class="badge">CONTINUE WATCHING</span><span class="name">${esc(last.name)}</span><div class="sub">${fmt(last.pos)} of ${fmt(last.dur)}</div></span>`,'resume','',last.id);
 h+=`<div class="tool"><span class="sub">${l.length} video${l.length==1?'':'s'}</span><span style="display:flex;gap:6px;align-items:center"><select id="sort" class="chip" aria-label="Sort by" style="background:var(--bg)">${[['added','Newest'],['name','Name'],['size','Size'],['dur','Length']].map(([k,n])=>`<option value="${k}" ${S.sort==k?'selected':''}>${n}</option>`).join('')}</select>${b('layout',ic(S.grid?'list':'grid'),'ib box',S.grid?'Show as list':'Show as grid')}</span></div>`;
 return h+(l.length?videoList(l,false):'<p class="sub">No videos here yet. New videos appear automatically.</p>');
}
function privateTab(){
 if(!U.vault){
  const create=!Native.hasPin();
  return `<div class="pin"><h3>${create?(U.pinFirst?'REPEAT YOUR PIN':'CREATE A PIN'):'PRIVATE FOLDER'}</h3><p class="sub">${create?'4 to 8 digits. It cannot be recovered if you forget it.':'Enter your PIN'}</p><div class="dots" aria-label="${U.pin.length} digits entered">${'•'.repeat(U.pin.length)||'····'}</div><div class="sub" role="alert">${esc(U.pinMsg)}</div><div class="keys">${[1,2,3,4,5,6,7,8,9].map(n=>b('key',n,'','',n)).join('')}${b('key','⌫','','Delete digit','del')}${b('key','0','','',0)}${b('key','OK','','Confirm PIN','ok')}</div></div>`;
 }
 return `<div class="tool"><h3>PRIVATE FOLDER</h3>${b('lockNow','Lock','chip on')}</div><p class="warn">These videos are stored inside this app. <b>Uninstalling the app or clearing its data deletes them.</b> Restore them first.</p>
 <p class="sub">To add videos, press and hold them in the library, then choose Hide.</p>${secret.length?videoList(secret,true):'<p class="sub">Nothing hidden yet.</p>'}`;
}
function settings(){
 return `<h3>FONT SIZE</h3><input type="range" id="size" min="0" max="2" step="1" value="${S.size}" aria-label="Font size" aria-valuetext="${SIZES[S.size][0]}">
 <div class="sizes">${SIZES.map(([n],i)=>b('size',n,S.size==i?'on':'','',i)).join('')}</div><div class="sample"><div class="lab">Holiday at the coast</div><div class="sub">This is how text looks at ${SIZES[S.size][0].toLowerCase()} size.</div></div>
 <h3>APPEARANCE</h3>${setRow('dark','Dark mode','Graphite panels, orange signals')}
 <h3>PLAYBACK</h3>${setRow('resume','Resume where you left off','Each video remembers its place')}${setRow('autoNext','Play next automatically','Continue through the list')}${setRow('gestures','Swipe gestures','Volume, brightness and seeking')}${setRow('background','Background audio','Keep playing after you leave the app')}${setRow('pip','Picture-in-picture on exit','Small floating window')}
 <div class="row"><div class="grow"><div class="lab">Double-tap skip</div></div>${[5,10,30].map(n=>b('skipSize',n+' s','chip '+(S.skip==n?'on':''),'',n)).join('')}</div>
 <h3>FILES</h3>${Native.canTrash()?b('trash','Open Trash','cta'):'<p class="sub">Trash needs Android 11 or newer. Deleting is permanent on this phone.</p>'}
 <p class="sub">Tronix Video has no internet permission. Your videos stay on your phone.</p>`;
}
const head=()=>`<div class="head"><div class="logo">${LOGO}<div><b>TRON<i>I</i>X</b><small>VIDEO PLAYER</small></div></div>${b('dark',ic('moon'),'ib box '+(S.dark?'on':''),'Toggle dark mode')}</div>`;
const selBar=()=>{const n=U.sel.size,off=n?'':' off';return `<div class="selbar"><div class="tool"><span class="lab">${n} selected</span><span>${b('selAll','Select all','chip')} ${b('selEnd','Cancel','chip')}</span></div><div class="two">${b('selHide','Hide','cta or'+off)}${b('selFav','Favourite','cta'+off)}${b('selShare','Share','cta'+off)}${b('selDelete','Delete','cta'+off)}</div></div>`};
function render(){
 if(now)return;
 const a=document.activeElement,typing=a?.id=='q',caret=typing?a.selectionStart:0;
 const v=$('#view'),top=v?v.scrollTop:0,key=U.tab+U.view+U.folder,same=screen.dataset.key==key;screen.dataset.key=key;
 dev.className='device'+(U.land?' land':'');
 const nav=`<nav class="tabs">${[['lib','LIBRARY','lib'],['private','PRIVATE',U.vault?'open':'lock'],['set','SETUP','gear']].map(([k,n,i])=>b('tab',ic(i)+n,U.tab==k?'on':'','',k)).join('')}</nav>`;
 const main=`<div class="col">${head()}<div class="view${same?'':' enter'}" id="view">${U.tab=='lib'?library():U.tab=='private'?privateTab():settings()}</div>${U.sel?selBar():U.land?'':nav}</div>`;
 screen.innerHTML=`<div class="app${U.land?' wide':''}">${U.land?nav+main:main}</div>`;
 if(same)$('#view').scrollTop=top;
 if(typing&&$('#q')){$('#q').focus();try{$('#q').setSelectionRange(caret,caret)}catch(e){}}
}
/* ---------- sheets ---------- */
const opt=(act,label,arg,on)=>b(act,label,'opt '+(on?'on':''),'',arg);
function drawSheet(){
 const s=U.sheet;if(!s){sheetEl.innerHTML='';return}
 let h='';
 const v=V.find(x=>x.id===s.id)||secret.find(x=>x.id===s.id);
 if(s.k=='menu')h=`<h3>${esc(v.name)}</h3>${opt('play','Play',v.id)}${opt('fav',S.fav.includes(v.id)?'Remove from favourites':'Add to favourites',v.id)}${opt('hideOne','Hide in private folder',v.id)}${opt('renameAsk','Rename',v.id)}${opt('shareOne','Share',v.id)}${opt('info','Details',v.id)}${opt('deleteOne',Native.canTrash()?'Move to Trash':'Delete',v.id)}`;
 if(s.k=='secretMenu')h=`<h3>${esc(v.name)}</h3>${opt('playSecret','Play',v.id)}${opt('restore','Restore to phone',v.id)}${opt('wipeAsk','Delete permanently',v.id)}`;
 if(s.k=='wipe')h=`<h3>DELETE FOR GOOD?</h3><p>${esc(v.name)} cannot be recovered.</p>${b('wipe','Delete permanently','cta or','',v.id)}`;
 if(s.k=='rename')h=`<h3>RENAME</h3><form id="renameForm" style="display:grid;gap:10px"><input class="field" id="newName" aria-label="New name" maxlength="120" value="${esc(v.name)}"><button class="cta or">Rename</button></form>`;
 if(s.k=='info')h=`<h3>DETAILS</h3><p class="name">${esc(v.file)}</p><p class="sub">Folder: ${esc(v.path||'Private')}<br>Size: ${mb(v.size)}<br>Length: ${fmt(v.dur)}<br>Resolution: ${v.w?v.w+' × '+v.h:'Unknown'}</p>`;
 if(s.k=='trash'){const t=JSON.parse(Native.trashed());h=`<h3>TRASH</h3><p class="sub">Android removes these for good after 30 days.</p>${t.map(x=>`<div class="row"><div class="grow"><div class="name">${esc(x.file)}</div><div class="sub">${mb(x.size)}</div></div>${b('untrash','Restore','chip','',x.id)}</div>`).join('')||'<p>Trash is empty.</p>'}${t.length?b('empty','Empty Trash','cta','',JSON.stringify(t.map(x=>x.id))):''}`}
 if(s.k=='more')h=`<h3>PLAYER OPTIONS</h3>${opt('open','Playback speed','speed')}${opt('open','Audio track','audio')}${opt('open','Subtitles','subs')}${opt('open','Picture size','aspect')}${opt('open','Loop and order','loop')}${opt('ab','A-B repeat','')}${opt('open','Sleep timer','sleep')}${opt('open','Equalizer','eq')}${opt('night','Night filter: '+(ui.night?'On':'Off'),'',ui.night)}${opt('mirror','Mirror picture: '+(ui.mirror?'On':'Off'),'',ui.mirror)}${opt('mute','Mute: '+(ui.mute?'On':'Off'),'',ui.mute)}${opt('sw2','Background audio: '+(S.background?'On':'Off'),'background',S.background)}${opt('lockScreen','Lock screen controls','')}`;
 if(s.k=='speed')h=`<h3>PLAYBACK SPEED</h3>${[.25,.5,.75,1,1.25,1.5,1.75,2,3,4].map(x=>opt('speed',x+'×',x,Math.abs(now.speed-x)<.01)).join('')}`;
 if(s.k=='audio')h=`<h3>AUDIO TRACK</h3>${(now.audio||[]).map((t,i)=>opt('audioTrack',esc(t.name)+(t.ok?'':' (not supported)'),i,t.on)).join('')||'<p>This video has no audio track.</p>'}`;
 if(s.k=='subs')h=`<h3>SUBTITLES</h3>${opt('subTrack','Off',-1,!(now.subs||[]).some(t=>t.on))}${(now.subs||[]).map((t,i)=>opt('subTrack',esc(t.name),i,t.on)).join('')}${now.secret?'':opt('subFile','Load subtitle file (.srt, .vtt, .ass)','')}<p class="sub">Subtitle text follows your font size setting.</p>`;
 if(s.k=='aspect')h=`<h3>PICTURE SIZE</h3>${['Fit','Fill and crop','Stretch','16:9','4:3'].map((n,i)=>opt('aspect',n,i,ui.aspect==i)).join('')}<p class="sub">Pinch the video to zoom.</p>`;
 if(s.k=='loop')h=`<h3>LOOP AND ORDER</h3>${['Play in order','Repeat this video','Repeat the list'].map((n,i)=>opt('loop',n,i,S.loop==i)).join('')}`;
 if(s.k=='sleep')h=`<h3>SLEEP TIMER</h3>${now.sleep?`<p class="sub">${fmt(now.sleep)} left</p>`:''}${[0,15,30,45,60].map(m=>opt('sleep',m?m+' minutes':'Off',m)).join('')}`;
 if(s.k=='eq')h=`<h3>EQUALIZER</h3><div class="eq">${['60','230','910','3.6k','12k'].map((f,i)=>`<label><span>${S.eq[i]>0?'+':''}${S.eq[i]}</span><input type="range" min="-12" max="12" value="${S.eq[i]}" data-eq="${i}" aria-label="${f} hertz">${f}</label>`).join('')}</div>`;
 const fresh=sheetEl.dataset.k!==s.k;sheetEl.dataset.k=s.k;
 const old=sheetEl.querySelector('.sheet'),st=old&&!fresh?old.scrollTop:0;
 sheetEl.innerHTML=`<div class="scrim${fresh?' enter':''}" data-act="close"><div class="sheet" role="dialog">${h}<div style="margin-top:14px">${b('close','Close','cta')}</div></div></div>`;
 sheetEl.querySelector('.sheet').scrollTop=st;
}
const openSheet=(k,id)=>{U.sheet={k,id};sheetEl.dataset.k='';drawSheet()};
const closeSheet=()=>{U.sheet=null;sheetEl.dataset.k='';drawSheet()};
/* ---------- player ---------- */
let hideAt=0,hudT;
const hud=(t,keep)=>{const h=$('#hud');if(!h)return;h.textContent=t;h.hidden=false;clearTimeout(hudT);if(!keep)hudT=setTimeout(()=>h.hidden=true,700)};
const wake=()=>{ui.show=true;hideAt=Date.now()+3500;paint()};
function buildPlayer(){
 player.innerHTML=`<div id="touch"></div><div id="night" hidden></div>
 <div class="ptop"><div class="head2">${b('closePlayer',ic('down'),'ib box','Back to library')}<div class="grow"><div class="t" id="ptitle"></div></div>${b('open',ic('dots'),'ib box','More options','more')}</div>
 <div class="quick">${b('open','<span id="qs">1×</span>','chip','Playback speed','speed')}${b('open','SIZE','chip','Picture size','aspect')}${b('open','CC','chip','Subtitles','subs')}${b('open','AUDIO','chip','Audio track','audio')}${b('rotate','<span id="qr">AUTO</span>','chip','Screen rotation')}${b('open','LOOP','chip','Loop and order','loop')}${b('ab','<span id="qab">A-B</span>','chip','A to B repeat')}</div></div>
 <div class="pbot"><input type="range" id="seek" min="0" step="0.1" aria-label="Seek"><div class="ptime"><span id="pel"></span><span id="pdur"></span></div>
 <div class="ctrls">${b('lockScreen',ic('lock'),'ib box','Lock controls')}${b('prev',ic('prev'),'ib box','Previous video')}${b('toggle','<span id="pico"></span>','play','Play or pause')}${b('next',ic('next'),'ib box','Next video')}${b('pipNow',ic('pip'),'ib box','Picture in picture')}</div></div>
 <div class="hud" id="hud" role="status" hidden></div><div class="err" id="err" hidden></div>${b('unlockScreen',ic('lock'),'ib box unlock','Unlock controls')}`;
}
function paint(){
 if(!now||!player.firstChild)return;
 $('#ptitle').textContent=now.title.replace(/\.[^.]+$/,'');
 $('#pico').innerHTML=ic(now.on?'pause':'play');
 const s=$('#seek');s.max=now.dur||1;if(!s.dataset.drag)s.value=now.pos;
 $('#pel').textContent=fmt(now.pos);$('#pdur').textContent=fmt(now.dur);
 $('#qs').textContent=now.speed+'×';$('#qr').textContent=['AUTO','WIDE','TALL'][ui.rotate];
 $('#qab').textContent=now.a<0?'A-B':now.b<0?'A '+fmt(now.a)+' · SET B':'A-B ON';
 $('#night').hidden=!ui.night;
 $('#err').hidden=!now.error;$('#err').textContent=now.error;
 player.classList.toggle('quiet',ui.locked||!ui.show);
 player.querySelector('.unlock').hidden=!ui.locked||!ui.show;
}
function openPlayer(){
 ui={aspect:0,zoom:1,mirror:false,night:false,locked:false,mute:false,rotate:0,show:true};
 U.sel=null;closeSheet();buildPlayer();player.hidden=false;screen.hidden=true;dev.classList.add('playing-mode');
 Native.picture(0,1,false);Native.mute(false);Native.speed(1);S.eq.forEach((v,i)=>Native.eq(i,v));
}
function closed(){now=null;U.sheet=null;sheetEl.innerHTML='';player.hidden=true;player.innerHTML='';screen.hidden=false;sync();load();render()}
window.onPlayer=st=>{
 if(!st.open)return;
 const fresh=!now,old=now;now=st;
 if(fresh){openPlayer();hideAt=Date.now()+3500}
 else if(old.id!==st.id){S.eq.forEach((v,i)=>Native.eq(i,v));wake()}
 if(ui.show&&st.on&&!U.sheet&&Date.now()>hideAt)ui.show=false;
 if(U.sheet&&['audio','subs'].includes(U.sheet.k)&&JSON.stringify(old[U.sheet.k])!==JSON.stringify(st[U.sheet.k]))drawSheet();
 paint();
};
window.onClosed=()=>{if(now)closed()};
window.onLibrary=()=>{load();if(!now)render()};
window.onLocked=()=>{U.vault=false;secret=[];U.pin='';if(!now){closeSheet();render()}};
window.onRotate=()=>setTimeout(()=>{U.land=innerWidth>innerHeight;if(now)dev.className='device playing-mode'+(U.land?' land':'');else render()},200);
window.onMessage=toast;
addEventListener('resize',()=>{const l=innerWidth>innerHeight;if(l!==U.land){U.land=l;if(now)dev.classList.toggle('land',l);else render()}});

function startList(list,id){const i=list.findIndex(v=>v.id===id);if(i>=0){closeSheet();Native.play(JSON.stringify(list.map(v=>v.id)),JSON.stringify(list.map(v=>v.file)),i)}}
function pinKey(k){
 U.pinMsg='';
 if(k=='del')U.pin=U.pin.slice(0,-1);
 else if(k!='ok'){if(U.pin.length<8)U.pin+=k}
 else if(U.pin.length<4)U.pinMsg='Use at least 4 digits';
 else if(!Native.hasPin()&&!U.pinFirst){U.pinFirst=U.pin;U.pin=''}
 else if(!Native.hasPin()&&U.pin!==U.pinFirst){U.pinMsg='PINs did not match. Start again';U.pin=U.pinFirst=''}
 else{U.pinMsg=Native.unlock(U.pin);U.pin=U.pinFirst='';if(!U.pinMsg){U.vault=true;load()}}
}
function hide(ids){
 closeSheet();
 if(!U.vault){U.tab='private';U.sel=null;U.pinMsg='Unlock, then hide your videos from the library';return render()}
 Native.hide(JSON.stringify(ids));U.sel=null;
}
function toggleFav(ids){const all=ids.every(i=>S.fav.includes(i));S.fav=all?S.fav.filter(i=>!ids.includes(i)):[...new Set([...S.fav,...ids])]}
const A={
 tab:a=>{U.tab=a;U.sel=null;U.folder=null;U.pin=U.pinFirst=U.pinMsg='';U.limit=150},
 view:a=>{U.view=a;U.folder=null;U.sel=null;U.limit=150},folder:a=>{U.folder=a},back:()=>{U.folder=null;U.sel=null},
 layout:()=>S.grid=!S.grid,more:()=>U.limit+=150,dark:()=>S.dark=!S.dark,size:a=>S.size=+a,skipSize:a=>S.skip=+a,
 sw:a=>S[a]=!S[a],access:()=>Native.askAccess(),
 play:a=>{if(U.sel&&!U.sheet){U.sel.has(a)?U.sel.delete(a):U.sel.add(a);return}const l=listed();startList(l.some(v=>v.id===a)?l:V,a)},
 playSecret:a=>startList(secret,a),
 menu:a=>openSheet('menu',a),secretMenu:a=>openSheet('secretMenu',a),info:a=>openSheet('info',a),renameAsk:a=>openSheet('rename',a),wipeAsk:a=>openSheet('wipe',a),
 fav:a=>{toggleFav([a]);closeSheet()},hideOne:a=>hide([a]),shareOne:a=>{closeSheet();Native.share(JSON.stringify([a]))},
 deleteOne:a=>{closeSheet();Native.remove(JSON.stringify([a]))},
 restore:a=>{closeSheet();Native.restore(JSON.stringify([a]));toast('Restoring')},wipe:a=>{closeSheet();Native.vaultDelete(a)},
 key:pinKey,lockNow:()=>{Native.lock();U.vault=false;secret=[]},
 selAll:()=>listed().forEach(v=>U.sel.add(v.id)),selEnd:()=>U.sel=null,
 selHide:()=>U.sel.size&&hide([...U.sel]),selFav:()=>{toggleFav([...U.sel]);U.sel=null},
 selShare:()=>{Native.share(JSON.stringify([...U.sel]));U.sel=null},selDelete:()=>{Native.remove(JSON.stringify([...U.sel]));U.sel=null},
 trash:()=>openSheet('trash'),untrash:a=>{closeSheet();Native.untrash(a)},empty:a=>{closeSheet();Native.deleteForever(a)},
 close:()=>closeSheet()
};
/* player actions do not redraw the library */
const PA={
 open:a=>openSheet(a),closePlayer:()=>{Native.close();closed()},toggle:()=>Native.toggle(),next:()=>Native.next(),prev:()=>Native.prev(),
 pipNow:()=>Native.pictureInPicture(),ab:()=>{Native.ab();closeSheet();if(now.a<0)hud('A set. Press A-B again for B')},
 rotate:()=>{ui.rotate=(ui.rotate+1)%3;Native.rotate(ui.rotate)},
 speed:a=>{now.speed=+a;Native.speed(+a);closeSheet()},audioTrack:a=>{Native.audioTrack(+a);closeSheet()},subTrack:a=>{Native.subTrack(+a);closeSheet()},
 subFile:()=>{closeSheet();Native.pickSubtitle()},aspect:a=>{ui.aspect=+a;Native.picture(ui.aspect,ui.zoom,ui.mirror);closeSheet()},
 loop:a=>{S.loop=+a;sync();closeSheet()},sleep:a=>{Native.sleep(+a);closeSheet();toast(+a?'Stops in '+a+' minutes':'Sleep timer off')},
 night:()=>{ui.night=!ui.night;drawSheet()},mirror:()=>{ui.mirror=!ui.mirror;Native.picture(ui.aspect,ui.zoom,ui.mirror);drawSheet()},
 mute:()=>{ui.mute=!ui.mute;Native.mute(ui.mute);drawSheet()},sw2:a=>{S[a]=!S[a];sync();drawSheet()},
 lockScreen:()=>{ui.locked=true;closeSheet();hud('Controls locked')},unlockScreen:()=>{ui.locked=false},
 close:()=>closeSheet()
};
/* ---------- input ---------- */
let press=null,swallow=0;
dev.addEventListener('click',e=>{
 if(Date.now()<swallow)return;
 const el=e.target.closest('[data-act]');if(!el)return;
 if(el.classList.contains('scrim')&&e.target!==el)return;
 const act=el.dataset.act,arg=el.dataset.arg;
 if(now){PA[act]?.(arg);save();wake();return}
 A[act]?.(arg);save();sync();render();
});
const endPress=()=>{if(press){clearTimeout(press.timer);if(press.fired)swallow=Date.now()+400;press=null}};
screen.addEventListener('pointerdown',e=>{
 const el=e.target.closest('#view .vid [data-act=play]');if(!el||U.sel)return;
 const p=press={x:e.clientX,y:e.clientY,fired:false};
 p.timer=setTimeout(()=>{p.fired=true;U.sel=new Set([el.dataset.arg]);render()},450);
});
addEventListener('pointermove',e=>{if(press&&!press.fired&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>10)endPress()});
addEventListener('pointerup',endPress);addEventListener('pointercancel',endPress);
screen.addEventListener('contextmenu',e=>e.preventDefault());
/* gestures on the picture */
const fingers=new Map();let g=null,tap=null;
player.addEventListener('pointerdown',e=>{
 if(e.target.id!='touch')return;
 e.target.setPointerCapture?.(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);
 if(fingers.size==2){clearTimeout(g?.hold);if(g?.fast)Native.speed(g.was);const[p,q]=[...fingers.values()];g={pinch:Math.hypot(p[0]-q[0],p[1]-q[1])||1,zoom:ui.zoom};return}
 const G=g={x:e.clientX,y:e.clientY,ly:e.clientY,axis:'',was:now.speed,pos:now.pos};
 G.hold=setTimeout(()=>{if(g===G&&!G.axis&&!ui.locked&&now.on){G.fast=true;Native.speed(2);hud('2× speed',true)}},550);
});
player.addEventListener('pointermove',e=>{
 if(!g||!fingers.has(e.pointerId))return;
 fingers.set(e.pointerId,[e.clientX,e.clientY]);
 if(ui.locked)return;
 if(g.pinch){if(fingers.size<2)return;const[p,q]=[...fingers.values()];ui.zoom=Math.max(1,Math.min(4,g.zoom*Math.hypot(p[0]-q[0],p[1]-q[1])/g.pinch));Native.picture(ui.aspect,ui.zoom,ui.mirror);hud('Zoom '+Math.round(ui.zoom*100)+'%');return}
 if(!S.gestures||g.fast)return;
 const dx=e.clientX-g.x,dy=e.clientY-g.y;
 if(!g.axis){if(Math.hypot(dx,dy)<14)return;g.axis=Math.abs(dx)>Math.abs(dy)?'seek':g.x<innerWidth/2?'light':'vol';clearTimeout(g.hold)}
 if(g.axis=='seek'){g.to=Math.max(0,Math.min(now.dur,g.pos+dx/innerWidth*Math.min(now.dur,120)));hud(fmt(g.to)+' / '+fmt(now.dur),true)}
 else{const step=(g.ly-e.clientY)/(innerHeight*.7);g.ly=e.clientY;const level=g.axis=='light'?Native.brightness(step):Native.volume(step);hud((g.axis=='light'?'Brightness ':'Volume ')+level+'%')}
});
function release(e){
 if(!fingers.delete(e.pointerId)||!g)return;
 if(fingers.size)return;
 const G=g;g=null;clearTimeout(G.hold);
 if(G.pinch)return;
 if(G.fast){Native.speed(G.was);$('#hud').hidden=true;return}
 if(G.axis=='seek'){Native.seek(G.to);now.pos=G.to;$('#hud').hidden=true;return}
 if(G.axis)return;
 const side=e.clientX<innerWidth/3?-1:e.clientX>innerWidth*2/3?1:0,t=Date.now();
 if(tap&&t-tap.t<280&&!ui.locked){clearTimeout(tap.timer);tap=null;
  if(side){Native.skip(side*S.skip);hud((side>0?'+':'−')+S.skip+' s')}else Native.toggle();return}
 tap={t,timer:setTimeout(()=>{tap=null;if(ui.show){ui.show=false;paint()}else wake()},280)};
}
player.addEventListener('pointerup',release);player.addEventListener('pointercancel',release);
dev.addEventListener('input',e=>{
 const t=e.target;
 if(t.id=='q'){U.q=t.value;U.limit=150;render()}
 else if(t.id=='size'){S.size=+t.value;save();sync()}
 else if(t.id=='seek'){t.dataset.drag=1;$('#pel').textContent=fmt(+t.value);hideAt=Date.now()+3500}
 else if(t.dataset.eq!==undefined){S.eq[t.dataset.eq]=+t.value;Native.eq(+t.dataset.eq,+t.value);t.parentNode.firstChild.textContent=(t.value>0?'+':'')+t.value;save()}
});
dev.addEventListener('change',e=>{
 const t=e.target;
 if(t.id=='sort'){S.sort=t.value;save();render()}
 else if(t.id=='size')render();
 else if(t.id=='seek'){delete t.dataset.drag;Native.seek(+t.value);now.pos=+t.value}
});
dev.addEventListener('submit',e=>{
 e.preventDefault();
 if(e.target.id!='renameForm')return;
 const v=V.find(x=>x.id===U.sheet.id),name=$('#newName').value.trim();
 if(!v||!name||/[\/\\:*?"<>|]/.test(name))return toast('Use a name without / \\ : * ? " < > |');
 const dot=v.file.lastIndexOf('.');closeSheet();Native.rename(v.id,name+(dot<0?'':v.file.slice(dot)));
});
window.goBack=()=>{
 if(U.sheet){closeSheet();return true}
 if(now){if(ui.locked){wake();return true}Native.close();closed();return true}
 if(U.sel)U.sel=null;else if(U.folder)U.folder=null;else if(U.tab!='lib')U.tab='lib';else return false;
 render();return true;
};
sync();load();render();
dev.insertAdjacentHTML('beforeend',`<div class="intro"><div>${LOGO}<b>TRONIX</b></div></div>`);
setTimeout(()=>$('.intro')?.remove(),1100);
Native.ready();
})();
