/* Icons, saved settings, screen state and small helpers. */
const P={
play:'<path class="f" d="M8 5.2v13.6c0 .8.9 1.3 1.6.8l10-6.8a1 1 0 000-1.6l-10-6.8C8.9 3.9 8 4.4 8 5.2z"/>',
pause:'<rect class="f" x="6" y="5" width="4.2" height="14" rx="1.4"/><rect class="f" x="13.8" y="5" width="4.2" height="14" rx="1.4"/>',
next:'<path class="f" d="M5 6.4v11.2c0 .8.9 1.2 1.5.8l8-5.6a1 1 0 000-1.6l-8-5.6C5.9 5.2 5 5.6 5 6.4z"/><rect class="f" x="16.5" y="5.5" width="2.8" height="13" rx="1.2"/>',
prev:'<path class="f" d="M19 6.4v11.2c0 .8-.9 1.2-1.5.8l-8-5.6a1 1 0 010-1.6l8-5.6c.6-.4 1.500 0 1.500.8z"/><rect class="f" x="4.7" y="5.5" width="2.8" height="13" rx="1.2"/>',
dots:'<circle class="f" cx="12" cy="5.5" r="1.7"/><circle class="f" cx="12" cy="12" r="1.7"/><circle class="f" cx="12" cy="18.5" r="1.7"/>',
home:'<path d="M4 11l8-6.5 8 6.5v7a2 2 0 01-2 2h-3.5v-5h-5v5H6a2 2 0 01-2-2z"/>',
lib:'<rect x="3.5" y="5" width="17" height="14" rx="4"/><path d="M10 9.5l5 2.5-5 2.5z"/>',
search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
gear:'<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2.2"/><circle cx="9" cy="16" r="2.2"/>',
down:'<path d="M6 9.5l6 6 6-6"/>',up:'<path d="M6 14.5l6-6 6 6"/>',back:'<path d="M14.5 5.5L8 12l6.5 6.5"/>',arrow:'<path d="M9 5.5l6.5 6.5L9 18.5"/>',
sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"/>',
moon:'<path d="M19.5 14.5A8 8 0 019.5 4.5a8 8 0 1010 10z"/>',
lock:'<rect x="5.5" y="10.5" width="13" height="10" rx="3"/><path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5"/>',
open:'<rect x="5.5" y="10.5" width="13" height="10" rx="3"/><path d="M8.5 10.5V8a3.5 3.5 0 016.7-1.4"/>',
grid:'<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
list:'<path d="M8 7h12M8 12h12M8 17h12"/><circle class="f" cx="4" cy="7" r="1.2"/><circle class="f" cx="4" cy="12" r="1.2"/><circle class="f" cx="4" cy="17" r="1.2"/>',
pip:'<rect x="3" y="5" width="18" height="14" rx="3"/><rect class="f" x="12" y="11.5" width="6.5" height="5" rx="1.2"/>',
rot:'<path d="M4 12a8 8 0 018-8h6M15.5 1.5L18 4l-2.5 2.5M20 12a8 8 0 01-8 8H6M8.500 22.500L6 20l2.500-2.5"/>',
rew:'<path class="f" d="M11.500 7.200v9.600c0 .6-.7 1-1.2.6l-6.500-4.8a.7.7 0 010-1.200l6.500-4.800c.5-.4 1.200 0 1.200.6zM21 7.200v9.600c0 .6-.7 1-1.2.6l-6.500-4.8a.7.7 0 010-1.2l6.500-4.800c.5-.4 1.200 0 1.2.6z"/>',
ff:'<path class="f" d="M12.500 7.200v9.600c0 .6.700 1 1.200.6l6.500-4.8a.7.7 0 000-1.2l-6.5-4.800c-.5-.4-1.2 0-1.2.6zM3 7.200v9.600c0 .6.700 1 1.200.6l6.500-4.800a.7.7 0 000-1.2L4.200 6.600C3.7 6.2 3 6.600 3 7.200z"/>',
menu:'<path d="M4 7h16M4 12h16M4 17h10"/>',
speed:'<path d="M4.500 18a8.500 8.500 0 1115 0M12 14l4-4.500"/>',ratio:'<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M7.500 10v4M16.500 10v4"/>',
cc:'<rect x="3" y="5" width="18" height="14" rx="4"/><path d="M10.500 10.500a2 2 0 100 3M17 10.500a2 2 0 100 3"/>',
audio:'<path d="M9 17.500V5.800l10-2v11.7"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.500" r="2.5"/>',
rep:'<path d="M4 12V11a4 4 0 014-4h11M16.500 4.500L19 7l-2.5 2.5M20 12v1a4 4 0 01-4 4H5M7.500 19.500L5 17l2.500-2.500"/>',
shuf:'<path d="M3 7h3.500c5 0 6 10 11 10H20M3 17h3.500c2 0 3.300-1.600 4.500-3.600M13.500 10c1.100-1.700 2.300-3 4-3H20M18 4.500L20.500 7 18 9.500M18 14.500l2.500 2.500-2.5 2.5"/>',
ab:'<path d="M3 17.500l3.500-11 3.500 11M4.300 14h4.400M14 6.500v11h3.500a2.800 2.800 0 000-5.600H14h3a2.700 2.700 0 000-5.400z"/>',
filter:'<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500v17a8.500 8.500 0 000-17z" class="f"/>',
eq:'<path d="M6 4v16M12 4v16M18 4v16"/><circle cx="6" cy="14" r="2.2"/><circle cx="12" cy="8" r="2.2"/><circle cx="18" cy="15" r="2.2"/>',
cam:'<path d="M4 8h3.500l1.700-2.500h5.600L16.500 8H20v11H4z"/><circle cx="12" cy="13.500" r="3.2"/>',
mark:'<path d="M7 4h10v16l-5-4-5 4z"/>',queue:'<path d="M4 7h11M4 12h11M4 17h7M17 12.500v7l4.500-3.500z"/>',
bg:'<path d="M4.500 17v-5a7.500 7.500 0 0115 0v5"/><rect x="3.500" y="14" width="4.500" height="6" rx="2"/><rect x="16" y="14" width="4.500" height="6" rx="2"/>',
mute:'<path d="M4 9.500h3.500L12 6v12l-4.500-3.500H4zM16.500 9.500l4.500 5M21 9.500l-4.500 5"/>',
mirror:'<path d="M12 3v18M9 7.500L3.500 12 9 16.500zM15 7.500l5.500 4.5-5.5 4.500z"/>',
night:'<circle cx="12" cy="12" r="4.5"/><path d="M12 3v1.500M12 19.500V21M3 12h1.500M19.500 12H21"/>',
close:'<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>',folder:'<path d="M3.500 8a2 2 0 012-2h4l2 2.500h7a2 2 0 012 2V17a2 2 0 01-2 2h-13a2 2 0 01-2-2z"/>',
font:'<path d="M3 18.500L8.500 6l5.500 12.500M5 14.500h7M16 18.500l2.700-7 2.700 7M17 16.500h3.500"/>',check:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',
clock:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',name:'<path d="M4 17.500L8 6.500l4 11M5.500 14h5M15 8h5l-5 9h5"/>',
size:'<ellipse cx="12" cy="6.500" rx="7.500" ry="3"/><path d="M4.500 6.500v11c0 4 15 4 15 0v-11M4.500 12c0 4 15 4 15 0"/>',drag:'<path d="M5 9h14M5 15h14"/>',
trash:'<path d="M5 7h14M10 4h4M7 7l1 13h8l1-13"/>',edit:'<path d="M5 19l1-4L16 5l3 3L9 18zM14 7l3 3"/>',share:'<path d="M12 15V4M8 8l4-4 4 4M5.500 12.500V19h13v-6.5"/>',
heart:'<path d="M12 19.500C6.500 16 3.500 12.800 3.500 9.400A4.400 4.400 0 0112 7.800a4.400 4.400 0 018.500 1.600c0 3.400-3 6.600-8.500 10.100z"/>',
info:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.2"/>',restore:'<path d="M5 9h9a5.500 5.500 0 010 11H9M8.500 5L5 9l3.500 4"/>',plus:'<path d="M12 5v14M5 12h14"/>'};
const ic=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const MARK='<svg viewBox="0 0 32 32" aria-hidden="true" style="stroke:none"><rect x="12" y="8" width="19" height="16" rx="5" fill="currentColor"/><rect x="0" y="4.500" width="19.500" height="23" rx="7" style="fill:var(--bg)"/><rect x="1.500" y="6" width="16.500" height="20" rx="5.500" fill="currentColor"/><path d="M7.500 11.500l6.500 4.500-6.500 4.500z" style="fill:var(--bg)"/></svg>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s),root=document.documentElement,dev=$('#dev'),screen=$('#screen'),dock=$('#dock'),player=$('#player'),sheetEl=$('#sheet');
const SIZES=[['Small',1],['Medium',1.14],['Large',1.28]];
const FILTERS=[['Original',0,100,100,0],['Vivid',0,112,135,0],['Cinema',-3,115,90,5],['Warm',0,100,105,15],['Cool',0,100,105,-15],['B&W',0,105,0,0]];
const SPEEDS=[.25,.5,.75,1,1.25,1.5,2,3,4,8];
const SUBSIZE=[['Small',.04],['Medium',.0533],['Large',.068],['Huge',.085]],SUBCOL=[['White','#FFFFFF'],['Yellow','#FFE14D'],['Orange','#FF8A4D'],['Cyan','#7FE9FF']],SUBPOS=[['Bottom',.08],['Raised',.2],['Middle',.45],['Top',.8]];
/* the same accent colours as BUTR Music */
const ACCENTS=[['mono','Black and white',null],['violet','Violet','#9d7bff'],['blue','Blue','#4c8dff'],['teal','Teal','#2ec4b6'],['green','Green','#52c77a'],['yellow','Yellow','#f5c542'],['orange','Orange','#ff8a3d'],['red','Red','#ff5d5d'],['pink','Pink','#ff6fae']];
const def={theme:'dark',accent:'mono',motion:true,size:0,grid:true,sort:'added',dir:1,shuffle:false,marks:{},filter:{p:'Original',b:0,c:100,s:100,t:0},sub:{size:1,color:0,pos:0},fav:[],resume:true,autoNext:true,loop:0,background:false,pip:true,gestures:true,skip:10,eq:[0,0,0,0,0]};
let S=JSON.parse(JSON.stringify(def));try{Object.assign(S,JSON.parse(localStorage.getItem('butr-video')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('butr-video',JSON.stringify(S))}catch(e){}};
const U={tab:'home',view:'All',folder:null,q:'',limit:150,sel:null,pin:'',pinFirst:'',pinMsg:'',vault:false,sheet:null,pop:null,panel:null,busy:false,land:innerWidth>innerHeight};
let queue=[];
let V=[],secret=[],allowed=true;
let now=null,ui={aspect:0,ratio:0,zoom:1,mirror:false,night:false,locked:false,mute:false,rotate:0,show:true};

const fmt=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600),m=Math.floor(s/60)%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0')};
const mb=n=>n>=1e9?(n/1e9).toFixed(1)+' GB':Math.max(1,Math.round(n/1e6))+' MB';
const plural=(n,w)=>n+' '+w+(n==1?'':'s');
const b=(act,inner,cls='',label='',arg='')=>`<button class="${cls}" data-act="${act}" data-arg="${esc(arg)}"${label?` aria-label="${esc(label)}"`:''}>${inner}</button>`;
const join=(act,label,i,arg='',ghost=false)=>b(act,`<b>${label}</b><i>${ic(i)}</i>`,'join'+(ghost?' ghost':''),label,arg);
const sw=(key,label)=>`<button class="sw" role="switch" aria-checked="${!!S[key]}" aria-label="${label}" data-act="sw" data-arg="${key}"></button>`;
const icon=(n,l)=>`${ic(n)}<span>${l}</span>`;
const setRow=(key,l,s)=>`<div class="set"><div class="grow">${l}<div class="dim small">${s}</div></div>${sw(key,l)}</div>`;
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,2600)}

const isDark=()=>S.theme=='system'?Native.systemDark():S.theme=='dark';
function look(){
 const dark=isDark(),a=ACCENTS.find(x=>x[0]==S.accent)||ACCENTS[0],hex=a[2]||(dark?'#f5f5f4':'#111113');
 root.dataset.theme=dark?'dark':'light';root.dataset.accent=a[0];root.dataset.motion=S.motion?'on':'off';
 const n=parseInt(hex.slice(1),16),light=(.299*(n>>16)+.587*((n>>8)&255)+.114*(n&255))>140;
 root.style.setProperty('--accent',hex);root.style.setProperty('--onaccent',light?'#0c0c0d':'#ffffff');
 root.style.setProperty('--fs',SIZES[S.size][1]);
 Native.look(dark,SIZES[S.size][1]);
}
function sync(){
 dev.classList.toggle('land',U.land);
 look();Native.settings(S.resume,S.autoNext,S.loop,S.background,S.pip);Native.shuffle(S.shuffle);subLook();
}
const subLook=()=>Native.subStyle(SUBSIZE[S.sub.size][1]*SIZES[S.size][1],SUBCOL[S.sub.color][1],SUBPOS[S.sub.pos][1]);
const picture=()=>Native.picture(ui.aspect,ui.ratio,ui.zoom,ui.mirror);
const filter=()=>Native.filter(S.filter.b/100,S.filter.c/100,S.filter.s/100,S.filter.t/100);
