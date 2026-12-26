/* Reusable pieces: cover art, rows, tiles, long lists. */
const noArt=new Set();
const artUrl=id=>DEMO?demoArt(id):'https://art.butr/'+id;
function art(id,cls=''){
 const url=M.has(id)&&!noArt.has(id)?artUrl(id):'';
 return `<span class="art ${url?'loading ':''}${cls}">${ic('note')}${url?`<img data-art="${id}" src="${url}" alt="" loading="lazy" decoding="async" draggable="false">`:''}</span>`;
}
document.addEventListener('load',e=>{const i=e.target;if(i.dataset?.art){i.classList.add('ok');i.parentNode.classList.remove('loading')}},true);
document.addEventListener('error',e=>{const i=e.target;if(i.dataset?.art){noArt.add(+i.dataset.art);i.parentNode.classList.remove('loading');i.remove()}},true);

/* key names the list a row belongs to, so playing it queues that list */
function row(t,key,extra){
 const tail=U.sel?`<span class="tick ${U.sel.has(t.id)?'on':''}">${U.sel.has(t.id)?ic('check'):''}</span>`:extra??b('menu',ic('dots'),'more','Options for '+t.title,t.id+'|'+key);
 return `<div class="row ${t.id==U.cur?'playing':''}" data-id="${t.id}">${b('track',`${art(t.id)}<span class="grow"><span class="t cut">${esc(t.title)}</span><span class="dim small cut">${esc(t.artist)} · ${fmt(t.dur)}</span></span><span class="bars"><i></i><i></i><i></i></span>`,'main','',t.id+'|'+key)}${tail}</div>`;
}
/* long libraries are added to the screen in batches while scrolling */
let pending=null,watcher=null;
function rows(list,key){
 U.lists[key]=list.map(t=>t.id);
 pending=list.length>60?{list,key,at:60}:null;
 return `<div class="rows">${list.slice(0,60).map(t=>row(t,key)).join('')}</div>${pending?'<div class="sentinel" style="height:1px"></div>':''}`;
}
function watch(page){
 watcher?.disconnect();const s=$('.sentinel',page);if(!s||!pending)return;
 watcher=new IntersectionObserver(es=>{if(!es[0].isIntersecting||!pending)return;const {list,key,at}=pending;$('.rows',page).insertAdjacentHTML('beforeend',list.slice(at,at+80).map(t=>row(t,key)).join(''));pending.at+=80;if(pending.at>=list.length){pending=null;s.remove()}else{watcher.unobserve(s);watcher.observe(s)}},{root:page,rootMargin:'600px'});
 watcher.observe(s);
}
const tile=(act,arg,cover,title,sub,cls='')=>b(act,`${cover}<span class="cut">${esc(title)}</span>${sub!=null?`<span class="dim small cut">${esc(sub)}</span>`:''}`,'tile '+cls,title,arg);
const albumTile=([n,l])=>tile('open','album|'+n,art(l[0].id),n,l[0].artist);
const artistTile=([n,l])=>tile('open','artist|'+n,art(l[0].id),n,plural(l.length,'song'),'circle');
const listCard=name=>{const l=listTracks(name);return b('open',`<span class="stack">${(l.length?l.slice(0,4):[NONE]).map(t=>art(t.id)).join('')}</span><span class="cut">${esc(name)}</span><span class="dim small">${plural(l.length,'song')}</span>`,'card glass','Playlist '+name,'playlist|'+name)};
const section=(title,act,arg)=>`<div class="sec"><h2>${title}</h2>${act?b(act,'See all','link','See all '+title,arg):''}</div>`;
const empty=(title,text,button='')=>`<div class="empty glass"><h2>${title}</h2><p>${text}</p>${button}</div>`;
