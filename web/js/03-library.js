/* The video library: loading, sorting and the cards that show it. */
function load(){
 allowed=Native.allowed();
 let raw=[];try{raw=JSON.parse(Native.scan())}catch(e){}
 V=raw.map(v=>{const p=(v.path||'').replace(/\/$/,'');return{...v,name:v.file.replace(/\.[^.]+$/,''),path:p,folder:p.split('/').pop()||'Storage'}});
 secret=[];if(U.vault)try{secret=JSON.parse(Native.vaultList()).map(v=>({...v,name:v.file.replace(/\.[^.]+$/,''),folder:'Private',pos:0}))}catch(e){}
}
const SORTS=[['added','Newest','Oldest','clock'],['name','Name A–Z','Name Z–A','name'],['size','Largest','Smallest','size'],['dur','Longest','Shortest','speed']];
function listed(){
 let l=V;
 if(U.folder)l=l.filter(v=>v.path===U.folder);
 else if(U.view=='Favourites')l=l.filter(v=>S.fav.includes(v.id));
 else if(U.view=='Recent')l=l.filter(v=>v.last);
 const q=U.q.toLowerCase();if(q)l=l.filter(v=>(v.file+v.folder).toLowerCase().includes(q));
 const by={added:(a,c)=>c.added-a.added,name:(a,c)=>a.name.localeCompare(c.name),size:(a,c)=>c.size-a.size,dur:(a,c)=>c.dur-a.dur}[S.sort];
 return [...l].sort(U.view=='Recent'&&!U.folder?(a,c)=>c.last-a.last:(a,c)=>by(a,c)*S.dir);
}
const thumb=(v,time=true)=>`<span class="th loading"><img loading="lazy" alt="" draggable="false" src="${thumbUrl(v.id)}">${time?`<em>${fmt(v.dur)}</em>`:''}${v.pos&&v.dur?`<i><s style="width:${Math.min(100,v.pos/v.dur*100)}%"></s></i>`:''}</span>`;
document.addEventListener('load',e=>e.target.closest?.('.th,.hero')&&e.target.parentNode.classList.remove('loading'),true);
document.addEventListener('error',e=>{if(e.target.closest?.('.th,.hero')){e.target.parentNode.classList.remove('loading');e.target.remove()}},true);
const isNew=v=>!v.last&&Date.now()/1000-v.added<259200;
function card(v,isSecret){
 const sel=U.sel&&!isSecret,on=sel&&U.sel.has(v.id);
 return `<div class="vid ${on?'picked':''}" data-id="${v.id}">${b(isSecret?'playSecret':'play',`${thumb(v)}<span class="info"><span class="name">${esc(v.name)}</span><span class="dim small meta">${isNew(v)&&!isSecret?'<b>NEW</b> ':''}${S.fav.includes(v.id)?'<b>♥</b> ':''}${mb(v.size)}${v.h?' · '+Math.min(v.w,v.h)+'p':''} · ${esc(v.folder)}</span></span>`,'main','',v.id)}
 ${sel?b('play',on?ic('check'):'',`tick ${on?'on':''}`,(on?'Deselect ':'Select ')+v.name,v.id):b(isSecret?'secretMenu':'menu',ic('dots'),'more','Options for '+v.name,v.id)}</div>`;
}
function videoList(l,isSecret){
 return `<div class="${S.grid?'videos grid-view':'videos'}">${l.slice(0,U.limit).map(v=>card(v,isSecret)).join('')}</div>${l.length>U.limit?join('more',`Show more (${l.length-U.limit})`,'down'):''}`;
}
/* a small thumbnail tile for the shelves on the home screen */
const shot=v=>b('playFrom',`${thumb(v)}<span class="cut">${esc(v.name)}</span><span class="dim small cut">${v.pos?fmt(v.dur-v.pos)+' left':esc(v.folder)}</span>`,'shot','Play '+v.name,v.id);
const folderMap=q=>{const m=new Map();V.forEach(v=>{if(!q||v.folder.toLowerCase().includes(q.toLowerCase()))(m.get(v.path)||m.set(v.path,[]).get(v.path)).push(v)});return [...m].sort((a,c)=>a[0].localeCompare(c[0]))};
const folderName=p=>p.split('/').filter(Boolean).pop()||'Storage';
const folderCard=([p,l])=>b('folder',`<span class="stack">${l.slice(0,3).map(v=>thumb(v,false)).join('')}</span><span class="cut">${esc(folderName(p))}</span><span class="dim small cut">${plural(l.length,'video')}</span>`,'card glass','Folder '+folderName(p),p);
