/* What each button in the library does, and the Android back button. */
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
 if(!U.vault){U.tab='private';U.folder=null;U.sel=null;U.pinMsg='Unlock, then hide your videos from the library';return}
 Native.hide(JSON.stringify(ids));U.sel=null;
}
function toggleFav(ids){const all=ids.every(i=>S.fav.includes(i));S.fav=all?S.fav.filter(i=>!ids.includes(i)):[...new Set([...S.fav,...ids])]}
function goTab(t){const again=U.tab==t&&!U.folder&&!U.sel;U.tab=t;U.pop=null;U.sel=null;U.folder=null;U.q='';U.pin=U.pinFirst=U.pinMsg='';U.limit=150;if(again)screen.firstElementChild?.scrollTo({top:0,behavior:'smooth'})}
const A={
 tab:goTab,
 view:a=>{U.view=a;U.sel=null;U.limit=150;if(U.tab!='lib'){U.tab='lib';U.folder=null;U.q=''}},
 folder:a=>{U.tab='folders';U.folder=a;U.q=''},back:()=>{U.folder=null;U.sel=null;U.q=''},
 layout:()=>S.grid=!S.grid,more:()=>U.limit+=150,dark:()=>S.theme=isDark()?'light':'dark',size:a=>{S.size=+a;U.pop=null},skipSize:a=>S.skip=+a,
 accent:a=>S.accent=a,pickSet:a=>{const [k,v]=a.split('|');S[k]=k=='size'?+v:v},
 topMenu:()=>popAt('top','topMenu'),fontMenu:()=>{U.pop={k:'font',top:U.pop.top}},sortMenu:()=>popAt('sort','sortMenu'),popClose:()=>U.pop=null,
 sortBy:a=>{if(S.sort==a)S.dir=-S.dir;else{S.sort=a;S.dir=1}U.pop=null},
 sw:a=>S[a]=!S[a],access:()=>Native.askAccess(),
 play:a=>{if(U.sel&&!U.sheet){U.sel.has(a)?U.sel.delete(a):U.sel.add(a);return}const l=listed();startList(l.some(v=>v.id===a)?l:V,a)},
 playFrom:a=>startList([...V].sort((x,y)=>y.added-x.added),a),
 shuffleAll:()=>{if(!V.length)return;S.shuffle=true;Native.shuffle(true);startList(V,V[Math.floor(Math.random()*V.length)].id)},
 playSecret:a=>startList(secret,a),
 menu:a=>openSheet('menu',a),secretMenu:a=>openSheet('secretMenu',a),info:a=>openSheet('info',a),renameAsk:a=>openSheet('rename',a),wipeAsk:a=>openSheet('wipe',a),
 fav:a=>{toggleFav([a]);closeSheet()},hideOne:a=>hide([a]),shareOne:a=>{closeSheet();Native.share(JSON.stringify([a]))},
 deleteOne:a=>{closeSheet();Native.remove(JSON.stringify([a]))},
 restore:a=>{closeSheet();Native.restore(JSON.stringify([a]));toast('Restoring')},wipe:a=>{closeSheet();Native.vaultDelete(a)},
 key:pinKey,lockNow:()=>{Native.lock();U.vault=false;secret=[]},
 selAll:()=>listed().forEach(v=>U.sel.add(v.id)),selEnd:()=>U.sel=null,
 selHide:()=>U.sel.size&&hide([...U.sel]),selFav:()=>{if(U.sel.size){toggleFav([...U.sel]);U.sel=null}},
 selShare:()=>{if(U.sel.size){Native.share(JSON.stringify([...U.sel]));U.sel=null}},selDelete:()=>{if(U.sel.size){Native.remove(JSON.stringify([...U.sel]));U.sel=null}},
 trash:()=>openSheet('trash'),untrash:a=>{closeSheet();Native.untrash(a)},empty:a=>{closeSheet();Native.deleteForever(a)},
 close:()=>closeSheet()
};
window.goBack=()=>{
 if(U.sheet){closeSheet();return true}
 if(U.pop){U.pop=null;drawPop();return true}
 if(now){if(ui.locked){wake();return true}if(U.panel){openPanel(U.panel=='main'||U.panel=='queue'?null:'main');return true}Native.close();closed();return true}
 if(U.sel)U.sel=null;else if(U.folder)U.folder=null;else if(U.tab!='home')U.tab='home';else return false;
 render();return true;
};
sync();load();render();
Native.ready();
