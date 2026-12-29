/* Drop-down menus and bottom sheets. */
function drawPop(){
 const el=$('#pop'),p=U.pop;if(!p){el.innerHTML='';el.dataset.k='';return}
 let h='';
 const row=(act,i,label,arg,on,extra='')=>b(act,`${ic(i)}<span class="grow">${label}</span>${extra}`,'mi '+(on?'on':''),'',arg);
 if(p.k=='sort')h=`<h4>SORT BY</h4>${SORTS.map(([k,a,z,i])=>row('sortBy',i,S.sort==k?(S.dir>0?a:z):a,k,S.sort==k,S.sort==k?ic('check'):'')).join('')}<p class="hint">Tap the selected one to reverse the order.</p>`;
 if(p.k=='top')h=row('tab',U.vault?'open':'lock','Private folder','private')+row('fontMenu','font','Text size','',false,`<em>${SIZES[S.size][0]}</em>`);
 if(p.k=='font')h=`<h4>TEXT SIZE</h4>${SIZES.map(([n],i)=>row('size','font',n,i,S.size==i,S.size==i?ic('check'):'')).join('')}`;
 const fresh=el.dataset.k!==p.k;el.dataset.k=p.k;
 el.innerHTML=`<div class="popscrim" data-act="popClose"><div class="pop glass${fresh?' enter':''}" role="menu" style="top:${p.top}px">${h}</div></div>`;
 const box=el.firstChild.firstChild;box.style.maxHeight=Math.max(160,dev.clientHeight-p.top-12)+'px';
 if(p.top+box.offsetHeight>dev.clientHeight-8)box.style.top=Math.max(8,dev.clientHeight-box.offsetHeight-8)+'px';
}
const popAt=(k,act)=>{const el=document.querySelector(`#screen [data-act=${act}]`);U.pop={k,top:el?Math.round(el.getBoundingClientRect().bottom+6):80}};
const opt=(act,i,label,arg)=>b(act,`${ic(i)}<span class="grow">${label}</span>`,'opt','',arg);
function drawSheet(){
 const s=U.sheet;if(!s){sheetEl.innerHTML='';return}
 let h='';
 const v=V.find(x=>x.id===s.id)||secret.find(x=>x.id===s.id);
 const title=v=>`<div class="sheet-head">${thumb(v)}<span class="grow"><span class="name">${esc(v.name)}</span><span class="dim small cut">${mb(v.size)} · ${esc(v.folder)}</span></span></div>`;
 if(s.k=='menu')h=title(v)+opt('play','play','Play',v.id)+opt('fav','heart',S.fav.includes(v.id)?'Remove from favourites':'Add to favourites',v.id)+opt('hideOne','lock','Hide in private folder',v.id)+opt('renameAsk','edit','Rename',v.id)+opt('shareOne','share','Share',v.id)+opt('info','info','Details',v.id)+opt('deleteOne','trash',Native.canTrash()?'Move to Trash':'Delete',v.id);
 if(s.k=='secretMenu')h=title(v)+opt('playSecret','play','Play',v.id)+opt('restore','restore','Restore to phone',v.id)+opt('wipeAsk','trash','Delete permanently',v.id);
 if(s.k=='wipe')h=`<h2>Delete for good?</h2><p class="dim" style="margin-bottom:16px">${esc(v.name)} cannot be recovered.</p>${join('wipe','Delete permanently','trash',v.id)}`;
 if(s.k=='rename')h=`<h2>Rename</h2><form id="renameForm"><label class="field glass"><input id="newName" aria-label="New name" maxlength="120" value="${esc(v.name)}"></label><button class="join" type="submit"><b>Rename</b><i>${ic('check')}</i></button></form>`;
 if(s.k=='info')h=`<h2>Details</h2><p class="wrap">${esc(v.file)}</p><p class="dim">Folder: ${esc(v.path||'Private')}<br>Size: ${mb(v.size)}<br>Length: ${fmt(v.dur)}<br>Resolution: ${v.w?v.w+' × '+v.h:'Unknown'}</p>`;
 if(s.k=='trash'){const t=JSON.parse(Native.trashed());h=`<h2>Trash</h2><p class="dim small">Android removes these for good after 30 days.</p>${t.map(x=>`<div class="set"><div class="grow"><div class="wrap">${esc(x.file)}</div><div class="dim small">${mb(x.size)}</div></div>${b('untrash','Restore','chip','',x.id)}</div>`).join('')||'<p style="margin:14px 0">Trash is empty.</p>'}${t.length?join('empty','Empty Trash','trash',JSON.stringify(t.map(x=>x.id))):''}`}
 const fresh=sheetEl.dataset.k!==s.k;sheetEl.dataset.k=s.k;
 const old=sheetEl.querySelector('.sheet'),st=old&&!fresh?old.scrollTop:0;
 sheetEl.innerHTML=`<div class="scrim${fresh?' enter':''}" data-act="close"><div class="sheet glass" role="dialog"><div class="grip"></div>${h}</div></div>`;
 sheetEl.querySelector('.sheet').scrollTop=st;
}
const openSheet=(k,id)=>{U.pop=null;drawPop();U.sheet={k,id};sheetEl.dataset.k='';drawSheet()};
const closeSheet=()=>{U.sheet=null;sheetEl.dataset.k='';drawSheet()};
