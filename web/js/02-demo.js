/* Demonstration mode, used only when the page runs outside the Android app: invented videos,
   drawn thumbnails, simulated playback. On a phone none of this runs. */
const DEMO=!window.Native;
let demoThumb=()=>'';
if(DEMO){
 const sets=[['Coast road at dusk','Movies/Travel/',['#f2a179','#6b3f69','#1d2b53']],['Harbour from the air','Movies/Travel/',['#7fd1c8','#2b6777','#0e1c26']],['Birthday candles','DCIM/Camera/',['#ffcf6e','#c4452f','#1b1020']],['Studio session','DCIM/Camera/',['#f7c6d9','#8e6bbf','#2a1a3e']],['Forest walk','Movies/Travel/',['#b7e08a','#3f7d5a','#10261c']],['City lights timelapse','Download/',['#9fb4ff','#3b4a8f','#0c0f24']],['Family picnic','DCIM/Camera/',['#ffe0b0','#d9825b','#35201a']],['Cooking: flatbread','Download/',['#f4d58d','#bf8b2e','#2a1f0c']],['Screen recording','Pictures/Screenshots/',['#e8e4da','#8a8578','#22211e']],['Match highlights','Download/',['#8ee0a0','#2f8f57','#0b2416']]];
 const stamp=Date.now()/1000;
 let V0=sets.map((s,i)=>({id:String(i+1),file:s[0]+'.mp4',dur:95+(i*431)%2900,size:(i+2)*1.7e8,w:i==8?1080:1920,h:i==8?2400:1080,path:s[1],added:Math.round(stamp-i*90000),pos:[34,0,61,0,0,210][i]||0,last:[500,0,400,0,0,300][i]||0}));
 demoThumb=id=>{const s=sets[(+String(id).replace(/\D/g,'')-1)%sets.length]||sets[0],c=s[2],k=(+String(id).replace(/\D/g,'')||1)%3;
  const art=[`<circle cx="232" cy="62" r="34" fill="${c[0]}"/><path d="M0 128Q80 84 160 124T320 110V180H0Z" fill="${c[1]}"/>`,`<path d="M0 150L90 56l60 62 52-40 118 82v20H0Z" fill="${c[1]}"/><circle cx="150" cy="44" r="20" fill="${c[0]}"/>`,`<circle cx="110" cy="96" r="62" fill="${c[1]}"/><circle cx="188" cy="86" r="44" fill="${c[0]}" opacity=".85"/>`][k];
  return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="${c[2]}"/>${art}</svg>`)};
 let st=null,list=[],names=[],pin=null,hidden=[],bin=[],timer;
 const back=()=>$('#demoframe');
 const emit=()=>st&&window.onPlayer&&onPlayer(JSON.parse(JSON.stringify(st)));
 const open=i=>{const id=list[i],v=V0.find(x=>x.id===id)||hidden.find(x=>x.id===id);
  st={open:true,id,title:names[i],secret:id[0]=='v',on:true,pos:v.pos||0,dur:v.dur,speed:st?st.speed:1,a:-1,b:-1,index:i,qv:st?st.qv+1:1,shuffle:S.shuffle,ext:false,delay:0,audio:[{name:'Stereo',on:true,ok:true}],subs:[{name:'English (sample)',on:false}],sleep:0,error:''};
  v.last=Math.round(Date.now()/1000);back().hidden=false;back().style.backgroundImage=`url("${demoThumb(id.replace('v',''))}")`;emit()};
 const step=d=>{let i=st.index+d;if(i<0||i>=list.length){if(S.loop!=2)return;i=(i+list.length)%list.length}open(i)};
 const stop=()=>{if(st){const v=V0.find(x=>x.id===st.id);if(v)v.pos=Math.floor(st.pos)}st=null;clearInterval(timer);back().hidden=true};
 const lib=()=>setTimeout(()=>window.onLibrary&&onLibrary(),50);
 const real={
  allowed:()=>true,scan:()=>JSON.stringify(V0),trashed:()=>JSON.stringify(bin),canTrash:()=>true,systemDark:()=>matchMedia('(prefers-color-scheme:dark)').matches,
  play:(i,t,s)=>{list=JSON.parse(i);names=JSON.parse(t);stop();open(s);timer=setInterval(()=>{if(!st)return;if(st.on){st.pos+=.4*st.speed;if(st.b>=0&&st.pos>=st.b)st.pos=st.a;if(st.pos>=st.dur){if(S.loop==1)st.pos=0;else if(S.autoNext&&(st.index<list.length-1||S.loop==2))return step(1);else{st.pos=st.dur;st.on=false}}}emit()},400)},
  close:stop,toggle:()=>{if(st){if(st.pos>=st.dur)st.pos=0;st.on=!st.on;emit()}},seek:p=>{if(st){st.pos=p;emit()}},skip:d=>{if(st){st.pos=Math.max(0,Math.min(st.dur,st.pos+d));emit()}},
  next:()=>st&&step(1),prev:()=>{if(!st)return;if(st.pos>3){st.pos=0;emit()}else step(-1)},speed:x=>{if(st){st.speed=x;emit()}},
  ab:()=>{if(st.a<0)st.a=st.pos;else if(st.b<0)st.b=Math.max(st.pos,st.a+1);else st.a=st.b=-1;emit()},sleep:m=>{st.sleep=m*60;emit()},
  subTrack:n=>{st.subs.forEach((s,i)=>s.on=i==n);emit()},brightness:d=>Math.round(Math.max(1,Math.min(100,60+d*100))),volume:d=>Math.round(Math.max(0,Math.min(100,50+d*100))),
  filter:(l,c,s)=>{const f=back();if(f)f.style.filter=`brightness(${1+l}) contrast(${c}) saturate(${s})`},mute(){},
  queueAsk:()=>setTimeout(()=>window.onQueue&&onQueue(list.map((id,i)=>({id,title:names[i]}))),20),
  queueJump:open,queueRemove:i=>{list.splice(i,1);names.splice(i,1);if(i<st.index)st.index--;st.qv++;emit()},
  queueMove:(a,c)=>{list.splice(c,0,...list.splice(a,1));names.splice(c,0,...names.splice(a,1));st.index=list.indexOf(st.id);st.qv++;emit()},
  hasPin:()=>!!pin,unlock:x=>{pin=pin||x;return x==pin?'':'Wrong PIN'},vaultList:()=>JSON.stringify(hidden),
  hide:j=>{const ids=JSON.parse(j);hidden.push(...V0.filter(v=>ids.includes(v.id)).map(v=>({...v,id:'v'+v.id})));V0=V0.filter(v=>!ids.includes(v.id));lib()},
  restore:j=>{const ids=JSON.parse(j);V0.push(...hidden.filter(v=>ids.includes(v.id)).map(v=>({...v,id:v.id.slice(1)})));hidden=hidden.filter(v=>!ids.includes(v.id));lib()},
  vaultDelete:id=>{hidden=hidden.filter(v=>v.id!==id);lib()},
  remove:j=>{const ids=JSON.parse(j);bin.push(...V0.filter(v=>ids.includes(v.id)));V0=V0.filter(v=>!ids.includes(v.id));lib()},
  untrash:id=>{V0.push(...bin.filter(v=>v.id===id));bin=bin.filter(v=>v.id!==id);lib()},deleteForever:j=>{const ids=JSON.parse(j);bin=bin.filter(v=>!ids.includes(v.id));lib()},
  rename:(id,n)=>{V0.find(v=>v.id===id).file=n;lib()},
  share:()=>toast('Sharing works in the Android app'),screenshot:()=>toast('Screenshots work in the Android app'),pictureInPicture:()=>toast('Pop-up works in the Android app'),pickSubtitle:()=>toast('Subtitle files work in the Android app')
 };
 window.Native=new Proxy(real,{get:(o,k)=>o[k]||(()=>{})});
}
const thumbUrl=id=>DEMO?demoThumb(String(id).replace('v','')):'https://thumb.local/'+id;
