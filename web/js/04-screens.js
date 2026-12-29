/* Home, library, folders, private folder and settings, plus the floating navigation. */
const brand=()=>`<div class="top"><div class="brand">${MARK}BUTR<small>VIDEO</small></div><span class="grow"></span>${b('dark',ic(isDark()?'sun':'moon'),'round glass','Switch light or dark')}${b('topMenu',ic('menu'),'round glass','Menu')}</div>${DEMO?'<p class="demo-note"><span class="demo">DEMO · SAMPLE VIDEOS · NO SOUND</span></p>':''}`;
const head=(title,sub='')=>`<div class="head"><h1>${title}</h1>${sub?`<p>${sub}</p>`:''}</div>`;
const section=(title,act,arg)=>`<div class="sec"><h2>${title}</h2>${act?b(act,'See all','link','See all '+title,arg):''}</div>`;
const empty=(title,text,button='')=>`<div class="empty glass"><h2>${title}</h2><p>${text}</p>${button}</div>`;
const search=hint=>`<label class="field glass">${ic('search')}<input id="q" type="search" placeholder="${hint}" aria-label="${hint}" value="${esc(U.q)}" autocomplete="off"></label>`;
const noAccess=()=>empty('Let BUTR find your videos','BUTR plays the videos stored on this phone. Android needs your permission first.',join('access','Allow access','arrow'))+'<p class="dim small" style="text-align:center;margin-top:14px">If nothing happens, open Android Settings, Apps, BUTR Video, Permissions.</p>';
function greeting(){const h=new Date().getHours();return h<12?'Good morning':h<18?'Good afternoon':'Good evening'}
function home(){
 if(!allowed)return brand()+head(greeting())+noAccess();
 if(!V.length)return brand()+head(greeting())+empty('No videos yet','Record or copy videos to your phone and they appear here by themselves.');
 const watched=[...V].filter(v=>v.last).sort((a,c)=>c.last-a.last),fresh=[...V].sort((a,c)=>c.added-a.added);
 const resume=watched.find(v=>v.pos>0),top=resume||fresh[0],favs=V.filter(v=>S.fav.includes(v.id));
 let h=brand()+head(greeting(),plural(V.length,'video')+' on this phone');
 h+=`<div class="hero loading"><img alt="" draggable="false" src="${thumbUrl(top.id)}"><div class="pane glass"><div class="grow"><div class="dim small">${resume?'Continue watching':'Newest video'}</div><h2>${esc(top.name)}</h2>${resume?`<div class="progress"><s style="width:${resume.pos/resume.dur*100}%"></s></div><div class="dim small">${fmt(resume.pos)} of ${fmt(resume.dur)}</div>`:`<div class="dim small">${fmt(top.dur)}</div>`}</div>${b('playFrom',ic('play'),'bigplay',resume?'Resume '+top.name:'Play '+top.name,top.id)}</div></div>`;
 h+=`<div class="actions" style="margin-top:14px">${join('shuffleAll','Shuffle play','shuf','',true)}</div>`;
 if(watched.length)h+=section('Recently watched','view','Recent')+`<div class="shelf">${watched.slice(0,12).map(shot).join('')}</div>`;
 h+=section('Favourites',favs.length?'view':'','Favourites');
 h+=favs.length?`<div class="shelf">${favs.slice(0,12).map(shot).join('')}</div>`:'<p class="dim">Use ⋮ on any video to keep it here.</p>';
 h+=section('Folders','tab','folders')+`<div class="shelf">${folderMap('').slice(0,12).map(folderCard).join('')}</div>`;
 return h+section('Recently added','view','All')+`<div class="shelf">${fresh.slice(0,12).map(shot).join('')}</div>`;
}
const tools=l=>`<div class="bar"><span class="grow">${plural(l.length,'video')}</span>${b('sortMenu',`${SORTS.find(x=>x[0]==S.sort)[S.dir>0?1:2]} ▾`,'chip sortchip','Sort videos')}${b('layout',ic(S.grid?'list':'grid'),'round glass','Switch between list and grid')}</div>`;
function library(){
 if(!allowed)return head('Library')+noAccess();
 const l=listed();
 return head('Library')+search('Search videos')+`<div class="chips">${['All','Recent','Favourites'].map(v=>b('view',v,'chip '+(U.view==v?'on':''),'',v)).join('')}</div>${tools(l)}${l.length?videoList(l,false):empty('Nothing here',U.q?`No videos match “${esc(U.q)}”.`:U.view=='All'?'New videos appear automatically.':U.view=='Recent'?'Videos you watch appear here.':'Use ⋮ on a video to add it.')}`;
}
function folders(){
 if(!allowed)return head('Folders')+noAccess();
 if(U.folder){const l=listed();return `<div class="top">${b('back',ic('back'),'round glass','All folders')}</div>`+head(esc(folderName(U.folder)),esc(U.folder))+search('Search this folder')+tools(l)+(l.length?videoList(l,false):empty('Nothing here','No videos match.'))}
 const l=folderMap(U.q);
 return head('Folders')+search('Search folders')+(l.length?`<div class="folders">${l.map(folderCard).join('')}</div>`:empty('No folders','No folders with videos.'));
}
function privateTab(){
 const top=`<div class="top">${b('tab',ic('back'),'round glass','Back to home','home')}<span class="grow"></span>${U.vault?b('lockNow','Lock','chip on'):''}</div>`;
 if(!U.vault){
  const create=!Native.hasPin();
  return top+`<div class="pin"><h2>${create?(U.pinFirst?'Repeat your PIN':'Create a PIN'):'Private folder'}</h2><p class="dim small">${create?'4 to 8 digits. It cannot be recovered if you forget it.':'Enter your PIN'}</p><div class="dots" aria-label="${U.pin.length} digits entered">${'•'.repeat(U.pin.length)||'····'}</div><div class="dim small" role="alert">${esc(U.pinMsg)}</div><div class="keys">${[1,2,3,4,5,6,7,8,9].map(n=>b('key',n,'glass','',n)).join('')}${b('key','⌫','glass','Delete digit','del')}${b('key','0','glass','',0)}${b('key','OK','ok','Confirm PIN','ok')}</div></div>`;
 }
 return top+head('Private folder')+`<p class="warn glass">These videos are stored inside this app. <b>Uninstalling the app or clearing its data deletes them.</b> Restore them first.</p><p class="dim small" style="margin-bottom:14px">To add videos, press and hold them in the library, then choose Hide.</p>${secret.length?videoList(secret,true):empty('Nothing hidden yet','Videos you hide are only reachable with your PIN.')}`;
}
const seg=(k,options)=>`<div class="seg">${options.map(([v,n])=>b('pickSet',n,S[k]==v?'on':'','',k+'|'+v)).join('')}</div>`;
const nav2=(act,title,sub,i,arg='')=>b(act,`${ic(i)}<span class="grow">${title}<span class="dim small cut">${sub}</span></span>${ic('arrow')}`,'set',title,arg);
function settings(){
 return head('Settings','Make BUTR yours')+
 `<div class="label">Accent colour</div><div class="group glass"><div class="swatches" role="radiogroup" aria-label="Accent colour">${ACCENTS.map(([k,name,c])=>`<button class="swatch ${S.accent==k?'on':''}" role="radio" aria-checked="${S.accent==k}" aria-label="${name}" data-act="accent" data-arg="${k}" style="--c:${c||'#fff'}"></button>`).join('')}</div><div class="dim small" style="padding-bottom:10px">${ACCENTS.find(a=>a[0]==S.accent)[1]}. Used for highlights, progress and selections.</div></div>
 <div class="label">Appearance</div><div class="group glass"><div class="set"><div class="grow">Theme</div>${seg('theme',[['dark','Dark'],['light','Light'],['system','Auto']])}</div><div class="set"><div class="grow">Text size</div>${seg('size',SIZES.map(([n],i)=>[i,n[0]]))}</div>${setRow('motion','Animations','Smooth movement and transitions')}</div>
 <div class="label">Playback</div><div class="group glass">${setRow('resume','Resume where you left off','Each video remembers its place')}${setRow('autoNext','Play next automatically','Continue through the list')}${setRow('gestures','Swipe gestures','Volume, brightness and seeking')}${setRow('background','Background audio','Keep playing after you leave the app')}${setRow('pip','Picture-in-picture on exit','Small floating window')}<div class="set"><div class="grow">Double-tap skip</div><div class="seg">${[5,10,30].map(n=>b('skipSize',n+' s',S.skip==n?'on':'','',n)).join('')}</div></div></div>
 <div class="label">Files</div><div class="group glass">${nav2('tab','Private folder','Videos protected by a PIN','lock','private')}${Native.canTrash()?nav2('trash','Trash','Deleted videos are kept for 30 days','trash'):'<div class="set dim small">Trash needs Android 11 or newer. Deleting is permanent on this phone.</div>'}</div>
 <div class="label">About</div><div class="group glass"><div class="set">${MARK.replace('<svg ','<svg style="width:40px;height:40px;stroke:none" ')}<div class="grow">BUTR Video Player<div class="dim small">Version 1.0 test · Plays offline, no internet permission</div></div></div></div>`;
}
const SCREENS={home,lib:library,folders,private:privateTab,set:settings};
const TABS=[['home','Home','home'],['lib','Library','lib'],['folders','Folders','folder'],['set','Settings','gear']];
let dockKey='';
function drawDock(){
 const n=U.sel?.size,key=U.sel?'s'+n:U.tab;if(key===dockKey)return;dockKey=key;
 if(U.sel){const off=n?'':' off';dock.innerHTML=`<div class="selbar glass"><div class="top" style="margin:0"><span class="grow">${n} selected</span>${b('selAll','Select all','chip')}${b('selEnd',ic('close'),'round','Cancel selection')}</div><div class="selgrid">${[['selHide','lock','Hide'],['selFav','heart','Favourite'],['selShare','share','Share'],['selDelete','trash','Delete']].map(([a,i,l])=>b(a,icon(i,l),'selact'+off,l)).join('')}</div></div>`;return}
 dock.innerHTML=`<nav class="glass" aria-label="Main">${TABS.map(([k,name,i])=>b('tab',ic(i)+`<span>${name}</span>`,U.tab==k?'on':'',name,k)).join('')}</nav>`;
}
/* draws the current page; a new page animates in, a refresh keeps its scroll position */
function render(){
 if(now)return;
 const a=document.activeElement,typing=a?.id=='q',caret=typing?a.selectionStart:0;
 const old=screen.firstElementChild,key=U.tab+(U.folder||''),same=old&&screen.dataset.key==key;
 const top=old?old.scrollTop:0,shelves=same?[...old.querySelectorAll('.shelf,.chips')].map(x=>x.scrollLeft):[];
 const deeper=old&&!same&&U.folder,shallower=old&&!same&&!U.folder&&screen.dataset.deep=='1';
 screen.dataset.key=key;screen.dataset.deep=U.folder?'1':'';
 const page=same?old:document.createElement('main');
 page.className='page'+(same?'':deeper?' push':shallower?' back':' tab');
 page.innerHTML=SCREENS[U.tab]();
 if(!same)screen.replaceChildren(page);
 else{page.scrollTop=top;page.querySelectorAll('.shelf,.chips').forEach((x,i)=>x.scrollLeft=shelves[i]||0)}
 drawDock();drawPop();
 if(typing&&$('#q')){$('#q').focus({preventScroll:true});try{$('#q').setSelectionRange(caret,caret)}catch(e){}}
}
