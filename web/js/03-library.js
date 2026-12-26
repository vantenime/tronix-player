/* The music library, voice note filter and groupings. */
let T=[],M=new Map();
const NONE={id:-1,title:'Nothing playing',artist:'Choose something to play',album:'',genre:'',folder:'',dur:0};
const G=id=>M.get(id)||NONE;
function load(){
 let raw=[];try{raw=JSON.parse(Native.scan())}catch(e){}
 T=raw.map(r=>{const p=(r.path||'').replace(/\/$/,'');return{id:r.id,title:r.title||r.file||'Untitled',artist:!r.artist||r.artist=='<unknown>'?'Unknown artist':r.artist,album:r.album||'Unknown album',dur:r.dur||0,file:r.file||'',path:p,folder:p.split('/').pop()||'Storage',genre:r.genre||'Unknown genre',added:r.added||0}});
 M=new Map(T.map(t=>[t.id,t]));
}
function reason(t){
 if(S.keep.includes(t.id))return null;
 if(S.hide.includes(t.id))return 'Hidden by you';
 if(S.rFolder&&/voice ?notes|voice ?recorder|recordings|telegram/i.test(t.path))return 'Folder: '+t.folder;
 if(S.rName&&t.file&&/^(PTT-|voice[-_ ]?(message|note))|\.(opus|amr)$/i.test(t.file))return 'Voice file name or type';
 if(S.rShort&&t.dur<S.short)return 'Shorter than '+S.short+' s';
 return null;
}
const hiddenTracks=()=>T.filter(reason);
const visible=()=>S.filter?T.filter(t=>!reason(t)):T;
const SORTS={title:(a,c)=>a.title.localeCompare(c.title),artist:(a,c)=>a.artist.localeCompare(c.artist)||a.title.localeCompare(c.title),dur:(a,c)=>a.dur-c.dur,added:(a,c)=>c.added-a.added||c.id-a.id};
const sorted=(l,k)=>[...l].sort(SORTS[k]);
function groups(key){
 const m=new Map();visible().forEach(t=>(m.get(t[key])||m.set(t[key],[]).get(t[key])).push(t));
 return [...m].sort((a,c)=>a[0].localeCompare(c[0]));
}
const listIds=name=>name=='Favourites'?S.fav:S.lists[name]||[];
const listTracks=name=>{const ok=new Set(visible().map(t=>t.id));return listIds(name).filter(i=>ok.has(i)).map(i=>M.get(i))};
function recent(){
 const seen=new Set(),out=[];
 for(const id of [U.cur,...[...U.history].reverse()])if(M.has(id)&&!seen.has(id)){seen.add(id);out.push(M.get(id))}
 return out;
}
