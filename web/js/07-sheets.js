/* Bottom sheets: song options, playlists, equalizer, sleep timer, voice note review. */
const opt=(act,icon,label,arg='',on=false)=>b(act,`${ic(icon)}<span class="grow">${label}</span>`,'opt'+(on?' on':''),label.replace(/<[^>]+>/g,''),arg);
const PRESETS={Flat:[0,0,0,0,0],Bass:[8,5,0,0,0],Vocal:[-3,0,5,4,0],Bright:[0,0,0,5,8]};
function sheetBody(s){
 const t=G(s.id);
 if(s.k=='menu'){
  const inList=s.from=='detail'&&top().n=='playlist'&&top().name!='Favourites';
  return `<div class="row">${art(t.id)}<span class="grow"><span class="t cut">${esc(t.title)}</span><span class="dim small cut">${esc(t.artist)} · ${esc(t.album)}</span></span></div>${opt('playNext','playnext','Play next',t.id)}${opt('addQueue','queue','Add to queue',t.id)}${opt('favId','heart',S.fav.includes(t.id)?'Remove from favourites':'Add to favourites',t.id,S.fav.includes(t.id))}${opt('addTo','plus','Add to a playlist',t.id)}${inList?opt('removeFrom','minus','Remove from this playlist',t.id):''}${opt('goAlbum','disc','Go to album',t.id)}${opt('goArtist','user','Go to artist',t.id)}${opt('mark','mic','Mark as voice note',t.id)}`;
 }
 if(s.k=='add')return `<h2>Add ${plural(s.ids.length,'song')}</h2><form id="addNew" style="display:flex;gap:10px;margin-bottom:8px"><label class="field glass grow" style="margin:0"><input id="pln" placeholder="New playlist name" aria-label="New playlist name" maxlength="30"></label>${'<button class="join" type="submit" aria-label="Create and add"><b>Create</b></button>'}</form>${['Favourites',...Object.keys(S.lists)].map(n=>opt('addSel',n=='Favourites'?'heart':'list',esc(n),n)).join('')}`;
 if(s.k=='name')return `<h2>${s.old?'Rename playlist':'New playlist'}</h2><form id="nameForm"><label class="field glass"><input id="pln" placeholder="Playlist name" aria-label="Playlist name" maxlength="30" value="${esc(s.old||'')}"></label><button class="join" type="submit"><b>${s.old?'Save':'Create'}</b><i>${ic('check')}</i></button></form>`;
 if(s.k=='list')return `<h2>${esc(s.name)}</h2>${opt('rename','edit','Rename',s.name)}${opt('askDelete','trash','Delete playlist',s.name)}`;
 if(s.k=='delete')return `<h2>Delete “${esc(s.name)}”?</h2><p class="dim" style="margin-bottom:16px">The songs stay on your phone.</p>${join('deleteList','Delete playlist','trash',s.name)}`;
 if(s.k=='eq')return `<h2>Equalizer</h2><div class="chips">${Object.keys(PRESETS).map(n=>b('preset',n,'chip '+(PRESETS[n].join()==S.eq.join()?'on':''),'',n)).join('')}</div><div class="eq">${['60','230','910','3.6k','14k'].map((f,i)=>`<label><output>${S.eq[i]>0?'+':''}${S.eq[i]}</output><div class="v"><input type="range" min="-12" max="12" value="${S.eq[i]}" data-eq="${i}" aria-label="${f} hertz" style="--p:${(S.eq[i]+12)/.24}%"></div>${f}</label>`).join('')}</div>`;
 if(s.k=='sleep')return `<h2>Sleep timer</h2>${U.sleep?`<p class="dim">Music stops in ${fmt(U.sleep)}</p>`:''}${[0,15,30,45,60,90].map(m=>opt('setSleep',m?'timer':'close',m?m+' minutes':'Off',m,!m&&!U.sleep)).join('')}`;
 if(s.k=='review'){
  const l=[...new Set([...hiddenTracks(),...S.keep.map(i=>M.get(i)).filter(Boolean)])];
  return `<h2>Detected voice notes</h2><p class="dim">Keep returns a file to your library. Nothing is deleted.</p>${l.map(x=>`<div class="row"><span class="grow"><span class="t cut">${esc(x.title)}</span><span class="dim small cut">${esc(reason(x)||'Kept by you')}</span></span>${b('keep',S.keep.includes(x.id)?'Kept':'Keep','chip '+(S.keep.includes(x.id)?'on':''),'Keep '+x.title,x.id)}</div>`).join('')||empty('Nothing detected','All your audio is shown.')}`;
 }
 return '';
}
function drawSheet(fresh){
 const box=$('#sheet'),s=U.sheet;if(!s){box.innerHTML='';return}
 const old=$('.sheet',box),st=old&&!fresh?old.scrollTop:0;
 box.innerHTML=`<div class="scrim${fresh?' enter':''}" data-act="closeSheet"><div class="sheet glass" role="dialog"><div class="grip"></div>${sheetBody(s)}</div></div>`;
 $('.sheet',box).scrollTop=st;
}
const openSheet=s=>{U.sheet=s;drawSheet(true)};
const closeSheet=()=>{U.sheet=null;drawSheet()};
