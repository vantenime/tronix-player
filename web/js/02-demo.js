/* Demonstration mode, used only when the page runs outside the Android app (no music, no sound).
   On a phone the real library and player are used and none of this runs. */
const DEMO=!window.Native;
let demoArt=()=>'';
if(DEMO){
 const albums=[['Paper Horizons','Mira Vale','Indie',['#f2a179','#6b3f69','#1d2b53']],['Low Tide Radio','The Harbour Set','Ambient',['#7fd1c8','#2b6777','#0e1c26']],['Glass Orchard','Juno Park','Pop',['#f7c6d9','#8e6bbf','#2a1a3e']],['Night Freight','Cedar & Coil','Electronic',['#ffcf6e','#c4452f','#1b1020']],['Still Life','Anders Holm','Classical',['#e8e4da','#8a8578','#22211e']],['Soft Static','Nomvula Dee','Soul',['#b7e08a','#3f7d5a','#10261c']]];
 const names=['First Light','Slow Orbit','Amber Room','Weightless','Salt and Smoke','Northbound','Velvet Hour','Open Windows','Undertow','Porcelain','Afterglow','Long Way Home','Halflight','Meridian','Saturday Rain','Quiet Machines','Lanterns','Copper Sky','Drift','Evergreen','Small Hours','Daybreak','Silver Thread','Home Again'];
 const T=names.map((n,i)=>{const a=albums[i%6];return{id:i+1,title:n,artist:a[1],album:a[0],genre:a[2],dur:150+(i*47)%170,file:n+'.mp3',path:'Music/'+a[0]+'/',added:1700000000+i*86400}});
 [1,2,3].forEach(i=>T.push({id:100+i,title:'PTT-2026120'+i+'-WA000'+i,artist:'<unknown>',album:'WhatsApp Audio',genre:null,dur:8+i*7,file:'PTT-2026120'+i+'-WA000'+i+'.opus',path:'WhatsApp/Media/WhatsApp Voice Notes/',added:1700000000}));
 demoArt=id=>{const i=(id-1)%6,a=albums[i];if(id>99)return'';const c=a[3];
  const shape=[`<circle cx="130" cy="78" r="62" fill="${c[0]}"/><path d="M0 130Q60 96 110 136T200 128V200H0Z" fill="${c[1]}"/>`,`<path d="M0 90Q50 60 100 90T200 90V200H0Z" fill="${c[1]}"/><path d="M0 130Q50 100 100 130T200 130V200H0Z" fill="${c[0]}" opacity=".7"/>`,`<circle cx="76" cy="96" r="58" fill="${c[0]}"/><circle cx="128" cy="118" r="50" fill="${c[1]}" opacity=".85"/>`,`<path d="M20 170L100 30l80 140Z" fill="${c[1]}"/><circle cx="100" cy="112" r="30" fill="${c[0]}"/>`,`<rect x="44" y="44" width="72" height="112" rx="36" fill="${c[1]}"/><circle cx="134" cy="126" r="34" fill="${c[0]}"/>`,`<path d="M100 20c60 20 70 90 30 130S30 190 30 120 50 30 100 20Z" fill="${c[1]}"/><circle cx="112" cy="92" r="34" fill="${c[0]}"/>`][i];
  return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="${c[2]}"/>${shape}</svg>`)};
 let order=[],source=[],upNext=[],history=[],original=null,fav=[],hidden=new Set(),cur=-1,index=-1,on=false,shuf=false,rep=0,base=0,since=0,sleep=0;
 const now=()=>Date.now()/1000, position=()=>Math.floor(base+(on?now()-since:0));
 const step=(i,d,wrap)=>{for(let n=0;n<order.length;n++){i+=d;if(i<0||i>=order.length){if(!wrap)return-1;i=(i+order.length)%order.length}if(!hidden.has(order[i]))return i}return-1};
 const upcoming=()=>{const out=[...upNext];let i=index;for(let n=0;n<Math.min(50,order.length);n++){i=step(i,1,rep==1);if(i<0||order[i]==cur)break;out.push(order[i])}return out};
 const emit=()=>setTimeout(()=>window.onState&&onState({cur,on,pos:position(),shuf,rep,upcoming:upcoming(),history,fav,moved:!!original,sleep:sleep?Math.max(0,Math.round(sleep-now())):0}),0);
 const open=id=>{if(cur>=0&&cur!=id){history.push(cur);if(history.length>30)history.shift()}cur=id;base=0;since=now();on=true;emit()};
 const reorder=first=>{original=null;order=[...source];if(shuf){order.sort(()=>Math.random()-.5);const i=order.indexOf(first);if(i>0){order.splice(i,1);order.unshift(first)}}index=order.indexOf(first)};
 const next=()=>{if(upNext.length)return open(upNext.shift());const i=step(index,1,true);if(i>=0){index=i;open(order[i])}};
 const arrange=list=>{const moving=new Set(list),head=order.slice(0,index+1).filter((x,i)=>i==index||!moving.has(x)),tail=order.slice(index+1).filter(x=>!moving.has(x));index=head.length-1;order=[...head,...list,...tail];upNext=[]};
 setInterval(()=>{if(sleep&&now()>=sleep){sleep=0;base=position();on=false;emit()}
  const t=T.find(x=>x.id==cur);if(on&&t&&position()>=t.dur){if(rep==2){base=0;since=now();emit()}else if(upNext.length||step(index,1,rep==1)>=0)next();else{on=false;base=0;emit()}}},500);
 window.Native={
  scan:()=>JSON.stringify(T),allowed:()=>true,askAccess(){},position,ready:emit,
  playFrom:(id,l)=>{source=JSON.parse(l);reorder(+id);open(+id)},
  jump:id=>{id=+id;const q=upNext.indexOf(id);if(q>=0)upNext.splice(0,q+1);else if(order.includes(id))index=order.indexOf(id);open(id)},
  toggle:()=>{if(cur<0){source=T.filter(t=>t.id<99).map(t=>t.id);reorder(-1);return next()}base=position();since=now();on=!on;emit()},
  next,prev:()=>{if(position()>3){base=0;since=now();return emit()}const i=step(index,-1,true);if(i>=0){index=i;open(order[i])}},
  seek:s=>{base=s;since=now();emit()},shuffle:()=>{shuf=!shuf;reorder(cur);emit()},setShuffle:v=>{shuf=v;reorder(cur);emit()},repeat:()=>{rep=(rep+1)%3;emit()},
  initFavs:l=>{if(!fav.length)fav=JSON.parse(l)},toggleFav:id=>{id=+id;fav=fav.includes(id)?fav.filter(x=>x!=id):[...fav,id];emit()},
  enqueue:(id,first)=>{upNext[first?'unshift':'push'](+id);emit()},
  dequeue:i=>{if(i<upNext.length)upNext.splice(i,1);else{const id=upcoming()[i],at=order.indexOf(id);if(at>=0){order.splice(at,1);if(at<index)index--}}emit()},
  reorder:l=>{if(!original)original=upcoming();arrange(JSON.parse(l));emit()},
  resetOrder:()=>{if(original){const was=original;arrange(upcoming().sort((a,c)=>was.indexOf(a)-was.indexOf(c)));original=null;emit()}},queueClosed:()=>original=null,
  setHidden:l=>hidden=new Set(JSON.parse(l)),eq(){},sleep:m=>{sleep=m?now()+m*60:0;emit()},rescanDevice:()=>setTimeout(()=>window.onScanned&&onScanned(),900),
  landscape:()=>innerWidth>innerHeight,systemDark:()=>matchMedia('(prefers-color-scheme:dark)').matches,look(){}
 };
}
