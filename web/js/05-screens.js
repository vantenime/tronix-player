/* Home, library, detail pages, search and settings. */
const brand=()=>`<div class="top"><div class="brand">${MARK}BUTR</div>${DEMO?'<span class="demo">DEMO · NO SOUND</span>':''}<span class="grow"></span>${b('theme',ic(isDark()?'sun':'moon'),'round glass','Switch light or dark')}</div>`;
const topBar=(extra='')=>`<div class="top">${b('back',ic('back'),'round glass','Back')}<span class="grow"></span>${extra}</div>`;
function noMusic(){
 if(!Native.allowed())return empty('Let BUTR find your music','BUTR plays the music stored on this phone. Android needs your permission first.',join('access','Allow access','arrow'))+'<p class="dim small" style="text-align:center;margin-top:14px">If nothing happens, open Android Settings, Apps, BUTR, Permissions.</p>';
 if(!T.length)return empty('No music yet','Copy songs to your phone and they appear here by themselves.',join('rescan',U.scanning?'Scanning…':'Scan again','refresh'));
 return '';
}
function greeting(){const h=new Date().getHours();return h<12?'Good morning':h<18?'Good afternoon':'Good evening'}
function home(){
 const none=noMusic();if(none)return brand()+`<div class="head"><h1>${greeting()}</h1></div>`+none;
 const rec=recent(),all=visible(),last=rec[0];
 const hero=last?`<div class="hero">${art(last.id)}<div class="pane glass"><div><div class="dim small">${U.on?'Playing now':'Continue listening'}</div><h2>${esc(last.title)}</h2><div class="dim cut">${esc(last.artist)}</div></div>${U.on?join('openNow','Open player','arrow'):join('resume','Resume','play')}</div></div>`
  :`<div class="hero">${art(all[0]?.id??-1)}<div class="pane glass"><div><div class="dim small">Your library</div><h2>${plural(all.length,'song')} ready</h2></div>${join('shuffleAll','Shuffle','shuffle')}</div></div>`;
 let h=brand()+`<div class="head"><h1>${greeting()}</h1><p>${plural(all.length,'song')} on this phone</p></div>${hero}`;
 if(last)h+=`<div class="actions" style="margin-top:14px">${join('shuffleAll','Shuffle everything','shuffle','',true)}</div>`;
 if(rec.length>1){U.lists.recent=rec.map(t=>t.id);h+=section('Recently played')+`<div class="shelf">${rec.slice(0,12).map(t=>tile('track',t.id+'|recent',art(t.id),t.title,t.artist)).join('')}</div>`}
 const fav=listTracks('Favourites');
 h+=section('Favourites',fav.length?'open':'',"playlist|Favourites");
 if(fav.length){U.lists.homefav=fav.map(t=>t.id);h+=`<div class="quick">${fav.slice(0,6).map(t=>b('track',`${art(t.id)}<span class="grow"><span class="cut">${esc(t.title)}</span><span class="dim small cut">${esc(t.artist)}</span></span>`,'glass','Play '+t.title,t.id+'|homefav')).join('')}</div>`}
 else h+='<p class="dim">Tap the heart on any song to keep it here.</p>';
 h+=section('Albums','seg','Albums')+`<div class="shelf">${groups('album').slice(0,14).map(albumTile).join('')}</div>`;
 h+=section('Playlists','seg','Playlists')+`<div class="shelf">${['Favourites',...Object.keys(S.lists)].map(listCard).join('')}${b('newList',`<span class="stack"><span class="round glass">${ic('plus')}</span></span><span class="cut">New playlist</span><span class="dim small">Make your own</span>`,'card glass','New playlist')}</div>`;
 h+=section('Artists','seg','Artists')+`<div class="shelf">${groups('artist').slice(0,14).map(artistTile).join('')}</div>`;
 const fresh=sorted(all,'added').slice(0,5);U.lists.fresh=fresh.map(t=>t.id);
 return h+section('Recently added')+fresh.map(t=>row(t,'fresh')).join('');
}
const SEGS=['Songs','Albums','Artists','Playlists','Genres','Folders'];
function libraryBody(){
 const none=noMusic();if(none)return none;
 if(U.seg=='Songs'){
  const l=sorted(visible(),S.sort),n=hiddenTracks().length;
  return `<div class="actions">${join('playAll','Play all','play','songs')}${join('shuffleList','Shuffle','shuffle','songs',true)}</div><div class="bar"><span class="grow">${plural(l.length,'song')}${S.filter&&n?` · ${b('review',n+' voice notes hidden','link')}`:''}</span></div><div class="chips">${[['title','Title'],['artist','Artist'],['dur','Length'],['added','Newest']].map(([k,v])=>b('sort',v,'chip '+(S.sort==k?'on':''),'Sort by '+v,k)).join('')}</div>${rows(l,'songs')}`;
 }
 if(U.seg=='Albums')return `<div class="grid">${groups('album').map(albumTile).join('')}</div>`;
 if(U.seg=='Artists')return `<div class="grid">${groups('artist').map(artistTile).join('')}</div>`;
 if(U.seg=='Playlists')return `<div class="actions">${join('newList','New playlist','plus')}</div><div class="grid">${['Favourites',...Object.keys(S.lists)].map(listCard).join('')}</div><p class="dim small" style="margin-top:18px">Press and hold a song to select several at once.</p>`;
 const key=U.seg=='Genres'?'genre':'folder';
 return groups(key).map(([n,l])=>`<div class="row">${b('open',`${art(l[0].id)}<span class="grow"><span class="t cut">${esc(n)}</span><span class="dim small">${plural(l.length,'song')}</span></span>`,'main','',key+'|'+n)}${ic('arrow')}</div>`).join('');
}
const library=()=>`<div class="head"><h1>Library</h1></div><div class="chips">${SEGS.map(s=>b('seg',s,'chip '+(U.seg==s?'on':''),'',s)).join('')}</div><div>${libraryBody()}</div>`;
function detail(kind,name){
 const list=kind=='playlist'?listTracks(name):sorted(visible().filter(t=>t[kind]==name),'title');
 const own=kind=='playlist'&&name!='Favourites';
 const label={album:'Album',artist:'Artist',genre:'Genre',folder:'Folder',playlist:'Playlist'}[kind];
 const sub=kind=='album'&&list[0]?list[0].artist+' · ':'';
 return topBar(own?b('listMenu',ic('dots'),'round glass','Playlist options',name):'')+
  `<div class="hero">${art(list[0]?.id??-1)}<div class="pane glass"><div><div class="dim small">${label}</div><h2>${esc(name)}</h2><div class="dim small cut">${esc(sub)}${plural(list.length,'song')}</div></div>${list.length?join('playAll','Play','play','detail'):''}</div></div>`+
  (list.length?`<div class="actions" style="margin-top:14px">${join('shuffleList','Shuffle','shuffle','detail',true)}</div>${rows(list,'detail')}`:`<div style="margin-top:18px">${empty('Nothing here yet',kind=='playlist'?'Add songs from the ⋮ menu, or press and hold songs in your library.':'These songs are no longer on the phone.')}</div>`);
}
function results(){
 const q=U.q.trim().toLowerCase();
 if(!q){const g=groups('genre');return g.length?section('Browse by genre')+`<div class="grid">${g.map(([n,l])=>tile('open','genre|'+n,art(l[0].id),n,plural(l.length,'song'))).join('')}</div>`:noMusic()}
 const has=s=>s.toLowerCase().includes(q);
 const songs=sorted(visible().filter(t=>has(t.title+' '+t.artist+' '+t.album)),'title'),al=groups('album').filter(([n])=>has(n)),ar=groups('artist').filter(([n])=>has(n)),pl=['Favourites',...Object.keys(S.lists)].filter(has);
 let h='';
 if(ar.length)h+=section('Artists')+`<div class="shelf">${ar.slice(0,20).map(artistTile).join('')}</div>`;
 if(al.length)h+=section('Albums')+`<div class="shelf">${al.slice(0,20).map(albumTile).join('')}</div>`;
 if(pl.length)h+=section('Playlists')+`<div class="shelf">${pl.map(listCard).join('')}</div>`;
 if(songs.length)h+=section('Songs')+rows(songs,'search');
 return h||empty('No matches',`Nothing in your library matches “${esc(U.q)}”.`);
}
const search=()=>`<div class="head"><h1>Search</h1></div><label class="field glass">${ic('search')}<input id="q" type="search" placeholder="Songs, artists, albums, playlists" aria-label="Search your music" value="${esc(U.q)}" autocomplete="off"></label><div id="results">${results()}</div>`;
const toggle=(k,title,sub)=>`<div class="set"><div class="grow">${title}<div class="dim small">${sub}</div></div><button class="sw" role="switch" aria-checked="${!!S[k]}" aria-label="${title}" data-act="switch" data-arg="${k}"></button></div>`;
const seg=(k,options)=>`<div class="seg">${options.map(([v,n])=>b('pick',n,S[k]==v?'on':'','',k+'|'+v)).join('')}</div>`;
const nav2=(act,title,sub,icon)=>b(act,`${ic(icon)}<span class="grow">${title}<span class="dim small cut">${sub}</span></span>${ic('arrow')}`,'set',title);
function settings(){
 const n=hiddenTracks().length;
 return `<div class="head"><h1>Settings</h1><p>Make BUTR yours</p></div>
 <div class="label">Accent colour</div><div class="group glass"><div class="swatches" role="radiogroup" aria-label="Accent colour">${ACCENTS.map(([k,name,c])=>`<button class="swatch ${S.accent==k?'on':''}" role="radio" aria-checked="${S.accent==k}" aria-label="${name}" data-act="accent" data-arg="${k}" style="--c:${c||'#fff'}"></button>`).join('')}</div><div class="dim small" style="padding-bottom:10px">${ACCENTS.find(a=>a[0]==S.accent)[1]}. Used for highlights, progress and selections.</div></div>
 <div class="label">Appearance</div><div class="group glass"><div class="set"><div class="grow">Theme</div>${seg('theme',[['dark','Dark'],['light','Light'],['system','Auto']])}</div><div class="set"><div class="grow">Now Playing art</div>${seg('art',[['cover','Cover'],['vinyl','Vinyl']])}</div>${toggle('motion','Animations','Smooth movement and transitions')}${toggle('rotate','Rotate with phone','Landscape layout when you turn it')}</div>
 <div class="label">Playback</div><div class="group glass">${nav2('eq','Equalizer','Five bands and presets','eq')}${nav2('sleep','Sleep timer',U.sleep?fmt(U.sleep)+' left':'Off','timer')}</div>
 <div class="label">Voice note filter</div><div class="group glass">${toggle('filter','Hide voice notes',S.filter?plural(n,'file')+' hidden':'Off, all audio is shown')}${toggle('rFolder','By folder','WhatsApp, Telegram, Recordings')}${toggle('rName','By name and type','PTT-, voice-, .opus, .amr')}${toggle('rShort','By length','Hide anything under '+S.short+' s')}${S.rShort?`<input type="range" id="short" min="10" max="180" step="5" value="${S.short}" style="--p:${(S.short-10)/1.7}%" aria-label="Minimum length in seconds">`:''}${nav2('review','Review detected files',plural(n,'file'),'mic')}</div>
 <div class="label">Library</div><div class="group glass">${nav2('rescan',U.scanning?'Scanning…':'Scan for new music',plural(T.length,'audio file')+'. New music is also found automatically.','refresh')}</div>
 <div class="label">About</div><div class="group glass"><div class="set">${MARK.replace('<svg ','<svg style="width:40px;height:40px;stroke:none" ')}<div class="grow">BUTR Music Player<div class="dim small">Version 1.0 test · Plays offline, no internet permission</div></div></div></div>`;
}
const SCREENS={home,library,search,settings};
const view=r=>SCREENS[r.n]?SCREENS[r.n]():detail(r.n,r.name);
