(()=>{
const P={play:'<path class="f" d="M7 4l13 8-13 8z"/>',pause:'<path class="f" d="M6 4h4v16H6zM14 4h4v16h-4z"/>',
next:'<path class="f" d="M5 5l10 7-10 7zM16 5h3v14h-3z"/>',prev:'<path class="f" d="M19 5L9 12l10 7zM5 5h3v14H5z"/>',
dots:'<path class="f" d="M10 4h4v4h-4zM10 10h4v4h-4zM10 16h4v4h-4z"/>',down:'<path d="M15 5l-7 7 7 7"/>',
moon:'<path d="M20 14A8 8 0 0110 4a8 8 0 1010 10z"/>',lib:'<path d="M4 4v16M9 4v16M14 5l5 15"/>',lock:'<path d="M6 11h12v9H6zM8 11V8a4 4 0 018 0v3"/>',
open:'<path d="M6 11h12v9H6zM8 11V8a4 4 0 017-2"/>',gear:'<path d="M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/>',
grid:'<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',list:'<path d="M3 6h18M3 12h18M3 18h18"/>',
pip:'<path d="M3 5h18v14H3zM12 12h7v5h-7z"/>',rot:'<path d="M4 12a8 8 0 018-8h6M15 1l3 3-3 3M20 12a8 8 0 01-8 8H6M9 23l-3-3 3-3"/>',
rew:'<path class="f" d="M12 6l-9 6 9 6zM21 6l-9 6 9 6z"/>',ff:'<path class="f" d="M12 6l9 6-9 6zM3 6l9 6-9 6z"/>',
menu:'<path d="M4 7h16M4 12h16M4 17h10"/>',up:'<path d="M5 15l7-7 7 7"/>',tools:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
speed:'<path d="M4 18a8 8 0 1116 0M12 17l4-5"/>',ratio:'<path d="M3 6h18v12H3zM7 10v4M17 10v4"/>',cc:'<path d="M3 5h18v14H3zM10 10H7v4h3M17 10h-3v4h3"/>',
audio:'<path d="M9 18V5l11-2v13M9 18a3 3 0 11-3-3h3M20 16a3 3 0 11-3-3h3"/>',rep:'<path d="M4 11V8h14M15 5l3 3-3 3M20 13v3H6M9 19l-3-3 3-3"/>',
shuf:'<path d="M3 7h4l9 10h5M3 17h4l9-10h5M18 4l3 3-3 3M18 14l3 3-3 3"/>',ab:'<path d="M3 18L7 6l4 12M4.5 14h5M14 6v12h4a3 3 0 000-6h-4M14 12h3a3 3 0 000-6h-3"/>',
filter:'<path d="M12 3l9 9-9 9-9-9zM12 3v18"/>',eq:'<path d="M5 3v18M12 3v18M19 3v18M2 15h6M9 8h6M16 13h6"/>',
cam:'<path d="M3 8h4l2-3h6l2 3h4v11H3zM12 10a3.5 3.5 0 100 7 3.5 3.5 0 000-7z"/>',mark:'<path d="M6 3h12v18l-6-5-6 5z"/>',
queue:'<path d="M3 6h12M3 11h12M3 16h7M16 13v8l6-4z"/>',bg:'<path d="M4 18v-6a8 8 0 0116 0v6M4 14h4v6H4zM16 14h4v6h-4z"/>',
mute:'<path d="M4 9h4l5-4v14l-5-4H4zM17 9l5 6M22 9l-5 6"/>',mirror:'<path d="M12 3v18M9 7L3 12l6 5zM15 7l6 5-6 5z"/>',
night:'<path d="M12 7a5 5 0 100 10 5 5 0 000-10zM12 2v2M12 20v2M2 12h2M20 12h2"/>',close:'<path d="M6 6l12 12M18 6L6 18"/>',
folder:'<path d="M3 6h7l2 3h9v10H3z"/>',font:'<path d="M3 19L9 5l6 14M5 15h8M16 19l3-8 3 8M17 17h4"/>',check:'<path d="M4 12l5 5L20 6"/>',
clock:'<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l4 2"/>',name:'<path d="M4 18L8 6l4 12M5.5 14h5M15 7h6l-6 11h6"/>',
size:'<path d="M4 7c0-4 16-4 16 0s-16 4-16 0v10c0 4 16 4 16 0V7M4 12c0 4 16 4 16 0"/>',drag:'<path d="M4 9h16M4 15h16"/>',
trash:'<path d="M5 7h14M10 4h4M7 7l1 13h8l1-13"/>',edit:'<path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/>',share:'<path d="M12 15V4M8 8l4-4 4 4M5 13v7h14v-7"/>',
heart:'<path d="M12 20l-8-8a5 5 0 018-5 5 5 0 018 5z"/>',info:'<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v6M12 7v1"/>',restore:'<path d="M4 9h10a6 6 0 010 12H8M8 5L4 9l4 4"/>',plus:'<path d="M12 5v14M5 12h14"/>'};
const ic=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const LOGO='<svg viewBox="60 45 250 360" aria-hidden="true"><path fill="currentColor" d="M60 45L146.5 107.3 92.3 146.3 60 123zM161.7 118.2L228.75 166.5 174.6 205.5 107.6 157.3z"/><path fill="#ff5a14" d="M244 177.5L310 225 60 405 60 310z"/></svg>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s),dev=$('#dev'),screen=$('#screen'),player=$('#player'),sheetEl=$('#sheet');
const SIZES=[['Small',1],['Medium',1.18],['Large',1.36]];
const FILTERS=[['Original',0,100,100,0],['Vivid',0,112,135,0],['Cinema',-3,115,90,5],['Warm',0,100,105,15],['Cool',0,100,105,-15],['B&W',0,105,0,0]];
const SPEEDS=[.25,.5,.75,1,1.25,1.5,2,3,4,8];
const SUBSIZE=[['Small',.04],['Medium',.0533],['Large',.068],['Huge',.085]],SUBCOL=[['White','#FFFFFF'],['Yellow','#FFE14D'],['Orange','#FF8A4D'],['Cyan','#7FE9FF']],SUBPOS=[['Bottom',.08],['Raised',.2],['Middle',.45],['Top',.8]];
const def={dark:false,size:0,grid:false,sort:'added',dir:1,shuffle:false,marks:{},filter:{p:'Original',b:0,c:100,s:100,t:0},sub:{size:1,color:0,pos:0},fav:[],resume:true,autoNext:true,loop:0,background:false,pip:true,gestures:true,skip:10,eq:[0,0,0,0,0]};
let S={...def};try{Object.assign(S,JSON.parse(localStorage.getItem('tronix-video')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('tronix-video',JSON.stringify(S))}catch(e){}};
const U={tab:'lib',view:'All',folder:null,q:'',limit:150,sel:null,pin:'',pinFirst:'',pinMsg:'',vault:false,sheet:null,pop:null,panel:null,busy:false,land:innerWidth>innerHeight};
let queue=[];
let V=[],secret=[],allowed=true;
let now=null,ui={aspect:0,ratio:0,zoom:1,mirror:false,night:false,locked:false,mute:false,rotate:0,show:true};

const fmt=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600),m=Math.floor(s/60)%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0')};
const mb=n=>n>=1e9?(n/1e9).toFixed(1)+' GB':Math.max(1,Math.round(n/1e6))+' MB';
const b=(act,inner,cls='',label='',arg='')=>`<button class="${cls}" data-act="${act}" data-arg="${esc(arg)}"${label?` aria-label="${esc(label)}"`:''}>${inner}</button>`;
const sw=(key,label)=>`<button class="sw" role="switch" aria-checked="${!!S[key]}" aria-label="${label}" data-act="sw" data-arg="${key}"></button>`;
const icon=(n,l)=>`${ic(n)}<span>${l}</span>`;
const setRow=(key,l,s)=>`<div class="row"><div class="grow"><div class="lab">${l}</div><div class="sub">${s}</div></div>${sw(key,l)}</div>`;
let tt;function toast(m){$('#toasts').innerHTML=`<div class="toast" role="status">${esc(m)}</div>`;clearTimeout(tt);tt=setTimeout(()=>$('#toasts').innerHTML='',2600)}

function sync(){
 dev.dataset.t=S.dark?'dark':'light';dev.style.setProperty('--fs',SIZES[S.size][1]);
 Native.settings(S.resume,S.autoNext,S.loop,S.background,S.pip);Native.look(S.dark,SIZES[S.size][1]);Native.shuffle(S.shuffle);subLook();
}
const subLook=()=>Native.subStyle(SUBSIZE[S.sub.size][1]*SIZES[S.size][1],SUBCOL[S.sub.color][1],SUBPOS[S.sub.pos][1]);
const picture=()=>Native.picture(ui.aspect,ui.ratio,ui.zoom,ui.mirror);
const filter=()=>Native.filter(S.filter.b/100,S.filter.c/100,S.filter.s/100,S.filter.t/100);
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
 return [...l].sort(U.view=='Recent'&&!U.folder?(a,c)=>c.last-a.last:(a,c)=>by(a,c)*S.dir);
}
function card(v,isSecret){
 const sel=U.sel&&!isSecret,on=sel&&U.sel.has(v.id);
 return `<div class="vid" data-id="${v.id}">${b(isSecret?'playSecret':'play',`<span class="th"><img loading="lazy" alt="" src="https://thumb.local/${v.id}"><span>${fmt(v.dur)}</span>${v.pos&&v.dur?`<i style="width:${Math.min(100,v.pos/v.dur*100)}%"></i>`:''}</span><span class="info"><span class="name">${esc(v.name)}</span><div class="sub">${mb(v.size)}${v.h?' · '+Math.min(v.w,v.h)+'p':''} · ${esc(v.folder)}</div>${!isSecret&&!v.last&&Date.now()/1000-v.added<259200?'<span class="badge">NEW</span>':''}${S.fav.includes(v.id)?'<span class="badge">♥</span>':''}</span>`,'main','',v.id)}
 ${sel?b('play',on?'✓':'',`check ${on?'on':''}`,(on?'Deselect ':'Select ')+v.name,v.id):b(isSecret?'secretMenu':'menu',ic('dots'),'ib','Options for '+v.name,v.id)}</div>`;
}
function videoList(l,isSecret){
 return `<div class="${S.grid?'grid':''}">${l.slice(0,U.limit).map(v=>card(v,isSecret)).join('')}</div>${l.length>U.limit?b('more',`Show more (${l.length-U.limit})`,'cta'):''}`;
}
const SORTS=[['added','Newest','Oldest','clock'],['name','Name A–Z','Name Z–A','name'],['size','Largest','Smallest','size'],['dur','Longest','Shortest','speed']];
const tools=l=>`<div class="tool"><span class="sub">${l.length} video${l.length==1?'':'s'}</span><span class="tools">${b('sortMenu',`<span>${SORTS.find(x=>x[0]==S.sort)[S.dir>0?1:2].toUpperCase()}</span>${ic('down')}`,'chip drop','Sort videos')}${b('layout',ic(S.grid?'list':'grid'),'ib box',S.grid?'Show as list':'Show as grid')}</span></div>`;
const search=hint=>`<input class="field" id="q" type="search" placeholder="${hint}" aria-label="${hint}" value="${esc(U.q)}">`;
const noAccess=()=>`<div class="pin"><p>Tronix needs permission to see the videos on this phone.</p>${b('access','Allow video access','cta or')}<p class="sub">If nothing happens, open Android Settings, Apps, Tronix Video, Permissions.</p></div>`;
function library(){
 if(!allowed)return noAccess();
 let h=search('Search videos')+`<div class="chips">${['All','Recent','Favourites'].map(v=>b('view',v.toUpperCase(),'chip '+(U.view==v?'on':''),'',v)).join('')}</div>`;
 const l=listed();
 const last=[...V].filter(v=>v.last&&v.pos>0).sort((a,c)=>c.last-a.last)[0];
 if(last&&U.view=='All'&&!U.q&&!U.sel)h+=b('play',`<span class="th"><img alt="" src="https://thumb.local/${last.id}"><i style="width:${last.pos/last.dur*100}%"></i></span><span class="info"><span class="badge">CONTINUE WATCHING</span><span class="name">${esc(last.name)}</span><div class="sub">${fmt(last.pos)} of ${fmt(last.dur)}</div></span>`,'resume','',last.id);
 h+=tools(l);
 return h+(l.length?videoList(l,false):'<p class="sub">No videos here yet. New videos appear automatically.</p>');
}
function folders(){
 if(!allowed)return noAccess();
 if(U.folder){const l=listed();return `${b('back','‹ All folders','link')}<h3>${esc(U.folder.split('/').pop()||'Storage')}</h3>${search('Search this folder')}${tools(l)}${l.length?videoList(l,false):'<p class="sub">No videos match.</p>'}`}
 const m=new Map();V.forEach(v=>{if(!U.q||v.folder.toLowerCase().includes(U.q.toLowerCase()))m.set(v.path,(m.get(v.path)||0)+1)});
 return search('Search folders')+`<h3>FOLDERS</h3>`+([...m].sort().map(([p,n])=>`<div class="row">${b('folder',`<span class="ficon">${ic('folder')}</span><span class="grow"><div class="name">${esc(p.split('/').filter(Boolean).pop()||'Storage')}</div><div class="sub">${n} video${n>1?'s':''} · ${esc(p||'/')}</div></span>`,'main','',p)}</div>`).join('')||'<p class="sub">No folders with videos.</p>');
}
function privateTab(){
 if(!U.vault){
  const create=!Native.hasPin();
  return `${b('tab','‹ Library','link','','lib')}<div class="pin"><h3>${create?(U.pinFirst?'REPEAT YOUR PIN':'CREATE A PIN'):'PRIVATE FOLDER'}</h3><p class="sub">${create?'4 to 8 digits. It cannot be recovered if you forget it.':'Enter your PIN'}</p><div class="dots" aria-label="${U.pin.length} digits entered">${'•'.repeat(U.pin.length)||'····'}</div><div class="sub" role="alert">${esc(U.pinMsg)}</div><div class="keys">${[1,2,3,4,5,6,7,8,9].map(n=>b('key',n,'','',n)).join('')}${b('key','⌫','','Delete digit','del')}${b('key','0','','',0)}${b('key','OK','','Confirm PIN','ok')}</div></div>`;
 }
 return `${b('tab','‹ Library','link','','lib')}<div class="tool"><h3>PRIVATE FOLDER</h3>${b('lockNow','Lock','chip on')}</div><p class="warn">These videos are stored inside this app. <b>Uninstalling the app or clearing its data deletes them.</b> Restore them first.</p>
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
const head=()=>`<div class="head"><div class="logo">${LOGO}<div><b>TRON<i>I</i>X</b><small>VIDEO PLAYER</small></div></div><div class="hbtns">${b('dark',ic('moon'),'ib box '+(S.dark?'on':''),'Toggle dark mode')}${b('topMenu',ic('menu'),'ib box','Menu')}</div></div>`;
const selBar=()=>{const n=U.sel.size,off=n?'':' off';return `<div class="selbar"><div class="tool"><span class="lab">${n} selected</span><span>${b('selAll','Select all','chip')} ${b('selEnd','Cancel','chip')}</span></div><div class="two">${b('selHide','Hide','cta or'+off)}${b('selFav','Favourite','cta'+off)}${b('selShare','Share','cta'+off)}${b('selDelete','Delete','cta'+off)}</div></div>`};
function render(){
 if(now)return;
 const a=document.activeElement,typing=a?.id=='q',caret=typing?a.selectionStart:0;
 const v=$('#view'),top=v?v.scrollTop:0,key=U.tab+U.view+U.folder,same=screen.dataset.key==key;screen.dataset.key=key;
 dev.className='device'+(U.land?' land':'');
 const nav=`<nav class="tabs">${[['lib','LIBRARY','lib'],['folders','FOLDERS','folder'],['set','SETTINGS','gear']].map(([k,n,i])=>b('tab',ic(i)+n,U.tab==k?'on':'','',k)).join('')}</nav>`;
 const main=`<div class="col">${head()}<div class="view${same?'':' enter'}" id="view">${U.tab=='lib'?library():U.tab=='folders'?folders():U.tab=='private'?privateTab():settings()}</div>${U.sel?selBar():U.land?'':nav}</div>`;
 screen.innerHTML=`<div class="app${U.land?' wide':''}">${U.land?nav+main:main}</div>`;
 if(same)$('#view').scrollTop=top;
 drawPop();
 if(typing&&$('#q')){$('#q').focus();try{$('#q').setSelectionRange(caret,caret)}catch(e){}}
}
/* ---------- drop-down menus ---------- */
function drawPop(){
 const el=$('#pop'),p=U.pop;if(!p){el.innerHTML='';el.dataset.k='';return}
 let h='';
 const row=(act,i,label,arg,on,extra='')=>b(act,`${ic(i)}<span class="grow">${label}</span>${extra}`,'mi '+(on?'on':''),'',arg);
 if(p.k=='sort')h=`<h4>SORT BY</h4>${SORTS.map(([k,a,z,i])=>row('sortBy',i,S.sort==k?(S.dir>0?a:z):a,k,S.sort==k,S.sort==k?ic('check'):'')).join('')}<p class="hint">Tap the selected one to reverse the order.</p>`;
 if(p.k=='top')h=row('tab',U.vault?'open':'lock','Private Folder','private')+row('fontMenu','font','Font Size','',false,`<em>${SIZES[S.size][0]}</em>`);
 if(p.k=='font')h=`<h4>FONT SIZE</h4>${SIZES.map(([n],i)=>row('size','font',n,i,S.size==i,S.size==i?ic('check'):'')).join('')}`;
 const fresh=el.dataset.k!==p.k;el.dataset.k=p.k;
 el.innerHTML=`<div class="popscrim" data-act="popClose"><div class="pop dk${fresh?' enter':''}" role="menu" style="top:${p.top}px">${h}</div></div>`;
 const box=el.firstChild.firstChild;box.style.maxHeight=Math.max(160,dev.clientHeight-p.top-12)+'px';
 if(p.top+box.offsetHeight>dev.clientHeight-8)box.style.top=Math.max(8,dev.clientHeight-box.offsetHeight-8)+'px';
}
const popAt=(k,act)=>{const el=document.querySelector(`#screen [data-act=${act}]`);U.pop={k,top:el?Math.round(el.getBoundingClientRect().bottom+6):80}};
/* ---------- dialogs ---------- */
const opt=(act,i,label,arg)=>b(act,`${ic(i)}<span>${label}</span>`,'opt','',arg);
function drawSheet(){
 const s=U.sheet;if(!s){sheetEl.innerHTML='';return}
 let h='';
 const v=V.find(x=>x.id===s.id)||secret.find(x=>x.id===s.id);
 if(s.k=='menu')h=`<h3>${esc(v.name)}</h3>${opt('play','play','Play',v.id)}${opt('fav','heart',S.fav.includes(v.id)?'Remove from favourites':'Add to favourites',v.id)}${opt('hideOne','lock','Hide in private folder',v.id)}${opt('renameAsk','edit','Rename',v.id)}${opt('shareOne','share','Share',v.id)}${opt('info','info','Details',v.id)}${opt('deleteOne','trash',Native.canTrash()?'Move to Trash':'Delete',v.id)}`;
 if(s.k=='secretMenu')h=`<h3>${esc(v.name)}</h3>${opt('playSecret','play','Play',v.id)}${opt('restore','restore','Restore to phone',v.id)}${opt('wipeAsk','trash','Delete permanently',v.id)}`;
 if(s.k=='wipe')h=`<h3>DELETE FOR GOOD?</h3><p>${esc(v.name)} cannot be recovered.</p>${b('wipe','Delete permanently','cta or','',v.id)}`;
 if(s.k=='rename')h=`<h3>RENAME</h3><form id="renameForm" style="display:grid;gap:10px"><input class="field" id="newName" aria-label="New name" maxlength="120" value="${esc(v.name)}"><button class="cta or">Rename</button></form>`;
 if(s.k=='info')h=`<h3>DETAILS</h3><p class="name">${esc(v.file)}</p><p class="sub">Folder: ${esc(v.path||'Private')}<br>Size: ${mb(v.size)}<br>Length: ${fmt(v.dur)}<br>Resolution: ${v.w?v.w+' × '+v.h:'Unknown'}</p>`;
 if(s.k=='trash'){const t=JSON.parse(Native.trashed());h=`<h3>TRASH</h3><p class="sub">Android removes these for good after 30 days.</p>${t.map(x=>`<div class="row"><div class="grow"><div class="name">${esc(x.file)}</div><div class="sub">${mb(x.size)}</div></div>${b('untrash','Restore','chip','',x.id)}</div>`).join('')||'<p>Trash is empty.</p>'}${t.length?b('empty','Empty Trash','cta','',JSON.stringify(t.map(x=>x.id))):''}`}
 const fresh=sheetEl.dataset.k!==s.k;sheetEl.dataset.k=s.k;
 const old=sheetEl.querySelector('.sheet'),st=old&&!fresh?old.scrollTop:0;
 sheetEl.innerHTML=`<div class="scrim${fresh?' enter':''}" data-act="close"><div class="sheet dk" role="dialog">${h}<div style="margin-top:14px">${b('close','Close','cta')}</div></div></div>`;
 sheetEl.querySelector('.sheet').scrollTop=st;
}
const openSheet=(k,id)=>{U.pop=null;U.sheet={k,id};sheetEl.dataset.k='';drawSheet()};
const closeSheet=()=>{U.sheet=null;sheetEl.dataset.k='';drawSheet()};
/* ---------- player ---------- */
let hideAt=0,hudT;
const HIDE=4000;
const hud=(t,keep,level)=>{const h=$('#hud');if(!h)return;h.innerHTML=`${esc(t)}${level===undefined?'':`<i><b style="width:${level}%"></b></i>`}`;h.hidden=false;clearTimeout(hudT);if(!keep)hudT=setTimeout(()=>h.hidden=true,800)};
const wake=()=>{ui.show=true;hideAt=Date.now()+HIDE;paint()};
function buildPlayer(){
 player.innerHTML=`<div id="touch"></div><div id="night" hidden></div>
 <div class="ptop">${b('closePlayer',ic('down'),'ib','Back to library')}<div class="grow t" id="ptitle"></div>${b('rotate',ic('rot'),'ib','Screen orientation')}${b('tool',ic('queue'),'ib','Video queue','queue')}</div>
 <div class="pbot"><div class="ptime"><span id="pel"></span><span id="pdur"></span></div><input type="range" id="seek" class="bar2" min="0" step="0.1" aria-label="Seek">
 <div class="ctrls">${b('lockScreen',ic('lock'),'ib','Lock controls')}${b('prev',ic('prev'),'ib','Previous video')}${b('back10',ic('rew')+'<em class="n"></em>','ib skip','Rewind')}${b('toggle','<span id="pico"></span>','play','Play or pause')}${b('fwd10',ic('ff')+'<em class="n"></em>','ib skip','Fast forward')}${b('next',ic('next'),'ib','Next video')}${b('panel',ic('up'),'ib more','More controls')}</div></div>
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
 player.querySelector('.more').classList.toggle('on',!!U.panel);
 $('#night').hidden=!ui.night;
 $('#err').hidden=!now.error;$('#err').textContent=now.error;
 player.classList.toggle('quiet',ui.locked||!ui.show);
 player.querySelector('.unlock').hidden=!ui.locked||!ui.show;
}
/* fills the played part of a slider */
const bar=s=>s.style.setProperty('--p',((s.value-(s.min||0))/((s.max||100)-(s.min||0))*100||0)+'%');
/* ---------- floating panel ---------- */
const ROT=['Auto','Landscape','Portrait'],LOOPS=['Play in order','Repeat one','Repeat all'];
const RATIOS=[['16:9',16/9],['4:3',4/3],['18:9',2],['1.85:1',1.85],['21:9',21/9],['2.39:1',2.39]];
const pick=(act,label,arg,on)=>b(act,label,'pk '+(on?'on':''),'',arg);
const tile=(act,i,label,arg,on)=>b(act,icon(i,label),'tile '+(on?'on':''),label,arg);
const range=(id,label,min,max,val,shown,step=1)=>`<label class="sl"><span>${label}</span><output id="o-${id}">${shown}</output><input type="range" class="bar2" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" style="--p:${(val-min)/(max-min)*100}%" aria-label="${label}"></label>`;
const spdPos=s=>Math.round(1000*Math.log(s/.25)/Math.log(32)),spdAt=p=>Math.round(.25*Math.pow(32,p/1000)*20)/20;
const signed=n=>(n>0?'+':'')+n;
function panelBody(k){
 const marks=S.marks[now.id]||[];
 if(k=='main')return ['PLAYBACK TOOLS',`<div class="tiles">${[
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
 if(k=='filters')return ['VIDEO FILTERS',`<div class="swatches">${FILTERS.map(([n,br,c,s,t])=>b('preset',`<i style="filter:brightness(${1+br/100}) contrast(${c}%) saturate(${s}%) sepia(${t>0?t*3:0}%) hue-rotate(${t<0?-t:0}deg)"></i><span>${n}</span>`,'sw2 '+(S.filter.p==n?'on':''),n,n)).join('')}</div>${range('f-b','Brightness',-50,50,S.filter.b,signed(S.filter.b))}${range('f-c','Contrast',50,150,S.filter.c,S.filter.c+'%')}${range('f-s','Saturation',0,200,S.filter.s,S.filter.s+'%')}`];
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
  return `${h?`<h4>${h}</h4>`:''}<div class="q${n==i?' cur':n<i?' past':''}" data-n="${n}">${n>i?`<span class="grab" data-drag="${n}" aria-label="Drag to reorder">${ic('drag')}</span>`:''}${b('qPlay',`<img alt="" src="https://thumb.local/${q.id}"><span>${esc(q.title.replace(/\.[^.]+$/,''))}</span>`,'qm','',n)}${n==i?'':b('qRemove',ic('close'),'ib','Remove from queue',n)}</div>`}).join('');
}
function drawPanel(){
 const el=$('#panel');if(!el)return;
 if(!U.panel){el.hidden=true;el.dataset.k='';return}
 const [title,body]=panelBody(U.panel),fresh=el.dataset.k!==U.panel,was=el.querySelector('.pbody'),st=was&&!fresh?was.scrollTop:0,opening=el.hidden;
 el.dataset.k=U.panel;el.hidden=false;
 el.innerHTML=`<div class="phead">${U.panel=='main'?'':b('tool',ic('down'),'ib','Back to playback tools','main')}<b>${title}</b>${b('panelClose',ic('close'),'ib','Close panel')}</div><div class="pbody">${body}</div>`;
 el.className='dk '+U.panel+(opening?' enter':'');
 placePanel();
 el.querySelector('.pbody').scrollTop=st;
 if(fresh&&U.panel=='queue')toCurrent();
}
function placePanel(){
 const el=$('#panel'),low=player.querySelector('.pbot'),top=player.querySelector('.ptop');if(!el||el.hidden)return;
 /* in landscape the panel may sit beside the buttons' row to gain height */
 const bottom=U.land?64:low.offsetHeight+6,roof=top.offsetHeight;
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
 U.sel=null;U.pop=null;U.panel=null;drawPop();closeSheet();buildPlayer();player.hidden=false;screen.hidden=true;dev.classList.add('playing-mode');
 picture();Native.mute(false);Native.speed(1);S.eq.forEach((v,i)=>Native.eq(i,v));filter();subLook();
}
function closed(){now=null;U.sheet=null;U.panel=null;queue=[];sheetEl.innerHTML='';player.hidden=true;player.innerHTML='';screen.hidden=false;dev.classList.remove('playing-mode');sync();load();render()}
window.onPlayer=st=>{
 if(!st.open)return;
 const fresh=!now,old=now;now=st;
 if(fresh){openPlayer();hideAt=Date.now()+HIDE}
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
 U.land=l;U.pop=null;
 if(now){dev.classList.toggle('land',l);placePanel()}else render();
}
window.onRotate=()=>setTimeout(turned,200);
window.onMessage=toast;
addEventListener('resize',()=>{turned();placePanel()});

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
 tab:a=>{U.tab=a;U.pop=null;U.sel=null;U.folder=null;U.q='';U.pin=U.pinFirst=U.pinMsg='';U.limit=150},
 view:a=>{U.view=a;U.sel=null;U.limit=150},folder:a=>{U.folder=a;U.q=''},back:()=>{U.folder=null;U.sel=null;U.q=''},
 layout:()=>S.grid=!S.grid,more:()=>U.limit+=150,dark:()=>S.dark=!S.dark,size:a=>{S.size=+a;U.pop=null},skipSize:a=>S.skip=+a,
 topMenu:()=>popAt('top','topMenu'),fontMenu:()=>{U.pop={k:'font',top:U.pop.top}},sortMenu:()=>popAt('sort','sortMenu'),popClose:()=>U.pop=null,
 sortBy:a=>{if(S.sort==a)S.dir=-S.dir;else{S.sort=a;S.dir=1}U.pop=null},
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
/* ---------- input ---------- */
let press=null,swallow=0;
dev.addEventListener('click',e=>{
 if(Date.now()<swallow)return;
 const el=e.target.closest('[data-act]');if(!el)return;
 if((el.classList.contains('scrim')||el.classList.contains('popscrim'))&&e.target!==el)return;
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
let drag=null;
player.addEventListener('pointerdown',e=>{
 U.busy=true;
 const grip=e.target.closest('[data-drag]');
 if(grip){e.preventDefault();grip.setPointerCapture?.(e.pointerId);drag={from:+grip.dataset.drag,to:+grip.dataset.drag,y:e.clientY,row:grip.parentNode};drag.row.classList.add('lift');return}
 if(e.target.id!='touch')return;
 if(U.panel){openPanel(null);return}
 e.target.setPointerCapture?.(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);
 if(fingers.size==2){clearTimeout(g?.hold);if(g?.fast)Native.speed(g.was);const[p,q]=[...fingers.values()];g={pinch:Math.hypot(p[0]-q[0],p[1]-q[1])||1,zoom:ui.zoom};return}
 const G=g={x:e.clientX,y:e.clientY,ly:e.clientY,axis:'',was:now.speed,pos:now.pos};
 G.hold=setTimeout(()=>{if(g===G&&!G.axis&&!ui.locked&&now.on){G.fast=true;Native.speed(2);hud('2× speed',true)}},550);
});
player.addEventListener('pointermove',e=>{
 if(drag){
  drag.row.style.transform=`translateY(${e.clientY-drag.y}px)`;
  const rows=[...player.querySelectorAll('.q')].filter(r=>+r.dataset.n>now.index);
  rows.forEach(r=>r.classList.remove('over'));
  let hit=null;for(const r of rows){if(r===drag.row)continue;const box=r.getBoundingClientRect();if(e.clientY>=box.top&&e.clientY<=box.bottom)hit=r}
  drag.to=hit?+hit.dataset.n:drag.from;hit?.classList.add('over');
  const list=$('#panel .pbody'),lb=list.getBoundingClientRect();if(e.clientY<lb.top+30)list.scrollTop-=8;else if(e.clientY>lb.bottom-30)list.scrollTop+=8;
  return}
 if(!g||!fingers.has(e.pointerId))return;
 fingers.set(e.pointerId,[e.clientX,e.clientY]);
 if(ui.locked)return;
 if(g.pinch){if(fingers.size<2)return;const[p,q]=[...fingers.values()];ui.zoom=Math.max(1,Math.min(4,g.zoom*Math.hypot(p[0]-q[0],p[1]-q[1])/g.pinch));picture();hud('Zoom '+Math.round(ui.zoom*100)+'%');return}
 if(!S.gestures||g.fast)return;
 const dx=e.clientX-g.x,dy=e.clientY-g.y;
 if(!g.axis){if(Math.hypot(dx,dy)<14)return;g.axis=Math.abs(dx)>Math.abs(dy)?'seek':g.x<innerWidth/2?'light':'vol';clearTimeout(g.hold)}
 if(g.axis=='seek'){g.to=Math.max(0,Math.min(now.dur,g.pos+dx/innerWidth*Math.min(now.dur,120)));hud(fmt(g.to)+' / '+fmt(now.dur),true)}
 else{const step=(g.ly-e.clientY)/(innerHeight*.7);g.ly=e.clientY;const level=g.axis=='light'?Native.brightness(step):Native.volume(step);hud((g.axis=='light'?'Brightness ':'Volume ')+level+'%',false,level)}
});
function release(e){
 U.busy=false;hideAt=Date.now()+HIDE;
 if(drag){const d=drag;drag=null;if(d.to!==d.from){queue.splice(d.to,0,...queue.splice(d.from,1));Native.queueMove(d.from,d.to)}drawPanel();return}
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
/* a scroll inside the panel cancels the pointer, so clear the flag from the window too */
addEventListener('pointerup',()=>U.busy=false);addEventListener('pointercancel',()=>U.busy=false);
dev.addEventListener('input',e=>{
 const t=e.target;
 if(t.id=='q'){U.q=t.value;U.limit=150;render();return}
 if(t.id=='size'){S.size=+t.value;save();sync();return}
 if(t.classList.contains('bar2'))bar(t);
 hideAt=Date.now()+HIDE;
 const out=$('#o-'+t.id),n=+t.value;
 if(t.id=='seek'){t.dataset.drag=1;$('#pel').textContent=fmt(n)}
 else if(t.id=='spd'){const v=spdAt(n);now.speed=v;Native.speed(v);out.textContent=v+'×'}
 else if(t.id.startsWith('f-')){const k=t.id.slice(2);S.filter[k]=n;S.filter.p='Custom';out.textContent=k=='b'?signed(n):n+'%';filter();save();player.querySelectorAll('.sw2').forEach(x=>x.classList.remove('on'))}
 else if(t.id.startsWith('eq')){const i=+t.id.slice(2);S.eq[i]=n;Native.eq(i,n);out.textContent=signed(n)+' dB';save()}
});
dev.addEventListener('change',e=>{
 const t=e.target;
 if(t.id=='size')render();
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
 if(U.pop){U.pop=null;drawPop();return true}
 if(now){if(ui.locked){wake();return true}if(U.panel){openPanel(U.panel=='main'||U.panel=='queue'?null:'main');return true}Native.close();closed();return true}
 if(U.sel)U.sel=null;else if(U.folder)U.folder=null;else if(U.tab!='lib')U.tab='lib';else return false;
 render();return true;
};
sync();load();render();
dev.insertAdjacentHTML('beforeend',`<div class="intro"><div>${LOGO}<b>TRONIX</b></div></div>`);
setTimeout(()=>$('.intro')?.remove(),1100);
Native.ready();
})();
