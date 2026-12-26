/* Shared helpers, saved settings and screen state. */
const P={
play:'<path class="f" d="M8 5.2v13.6c0 .8.9 1.3 1.6.8l10-6.8a1 1 0 000-1.6l-10-6.8C8.900 3.900 8 4.400 8 5.200z"/>',
pause:'<rect class="f" x="6" y="5" width="4.2" height="14" rx="1.4"/><rect class="f" x="13.800" y="5" width="4.2" height="14" rx="1.4"/>',
next:'<path class="f" d="M5 6.4v11.2c0 .8.900 1.200 1.500.8l8-5.600a1 1 0 000-1.600l-8-5.600C5.900 5.200 5 5.600 5 6.400z"/><rect class="f" x="16.500" y="5.500" width="2.8" height="13" rx="1.200"/>',
prev:'<path class="f" d="M19 6.4v11.2c0 .8-.9 1.200-1.500.8l-8-5.600a1 1 0 010-1.600l8-5.600c.6-.4 1.500 0 1.500.8z"/><rect class="f" x="4.700" y="5.500" width="2.8" height="13" rx="1.200"/>',
shuffle:'<path d="M3 7h3.500c5 0 6 10 11 10H20M3 17h3.500c2 0 3.300-1.600 4.500-3.600M13.500 10c1.100-1.700 2.300-3 4-3H20M18 4.500L20.500 7 18 9.500M18 14.500l2.500 2.500-2.500 2.500"/>',
repeat:'<path d="M4 12V11a4 4 0 014-4h11M16.500 4.500L19 7l-2.500 2.500M20 12v1a4 4 0 01-4 4H5M7.500 19.500L5 17l2.500-2.500"/>',
heart:'<path d="M12 19.500C6.500 16 3.500 12.800 3.500 9.400A4.400 4.400 0 0112 7.800a4.400 4.400 0 018.500 1.600c0 3.400-3 6.600-8.500 10.100z"/>',
dots:'<circle class="f" cx="12" cy="5.500" r="1.700"/><circle class="f" cx="12" cy="12" r="1.700"/><circle class="f" cx="12" cy="18.500" r="1.700"/>',
home:'<path d="M4 11l8-6.500 8 6.500v7a2 2 0 01-2 2h-3.500v-5h-5v5H6a2 2 0 01-2-2z"/>',
library:'<rect x="4" y="4" width="4" height="16" rx="1.500"/><rect x="10" y="4" width="4" height="16" rx="1.500"/><path d="M16.500 5.200l3.800 14.300"/>',
search:'<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
settings:'<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2.200"/><circle cx="9" cy="16" r="2.200"/>',
down:'<path d="M6 9.500l6 6 6-6"/>',back:'<path d="M14.500 5.500L8 12l6.500 6.500"/>',arrow:'<path d="M9 5.500l6.500 6.500L9 18.500"/>',
queue:'<path d="M4 7h11M4 12h11M4 17h7M17 12.500v7l4.500-3.500z"/>',
eq:'<path d="M6 4v16M12 4v16M18 4v16"/><circle cx="6" cy="14" r="2.200"/><circle cx="12" cy="8" r="2.200"/><circle cx="18" cy="15" r="2.200"/>',
timer:'<circle cx="12" cy="13" r="7.500"/><path d="M12 9.500V13l2.500 2M9.500 2.800h5"/>',
sun:'<circle cx="12" cy="12" r="4.200"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400"/>',
moon:'<path d="M19.500 14.500A8 8 0 019.500 4.500a8 8 0 1010 10z"/>',
note:'<path d="M9 17.500V5.800l10-2v11.700"/><circle cx="6.500" cy="17.500" r="2.500"/><circle cx="16.500" cy="15.500" r="2.500"/>',
plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',close:'<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>',
playnext:'<path d="M4 6h16M4 11h9M4 16h9M16 12.500v6l5-3z"/>',disc:'<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="2.500"/>',
user:'<circle cx="12" cy="8.500" r="3.800"/><path d="M5 20c.800-4 3.500-6 7-6s6.200 2 7 6"/>',
mic:'<rect x="9" y="3.500" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0013 0M12 18v3"/>',
edit:'<path d="M5 19l1-4L16 5l3 3L9 18zM14 7l3 3"/>',trash:'<path d="M5 7h14M10 4h4M7 7l1 13h8l1-13"/>',
refresh:'<path d="M19.500 12a7.500 7.500 0 11-2.200-5.300M18 3v4.300h-4.300"/>',drag:'<path d="M5 9h14M5 15h14"/>',
list:'<path d="M8 7h12M8 12h12M8 17h12"/><circle class="f" cx="4" cy="7" r="1.200"/><circle class="f" cx="4" cy="12" r="1.200"/><circle class="f" cx="4" cy="17" r="1.200"/>',
minus:'<path d="M5 12h14"/>'};
const ic=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const MARK='<svg viewBox="0 0 32 32" aria-hidden="true" style="stroke:none"><circle cx="20" cy="16" r="11" fill="currentColor"/><circle cx="20" cy="16" r="2.800" style="fill:var(--bg)"/><rect x="2" y="6" width="17" height="20" rx="6" style="fill:var(--bg)"/><rect x="3" y="7" width="15" height="18" rx="5" fill="currentColor"/><path d="M8.500 12l6 4-6 4z" style="fill:var(--bg)"/></svg>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=(s,el=document)=>el.querySelector(s), $$=(s,el=document)=>[...el.querySelectorAll(s)];
const fmt=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600),m=Math.floor(s/60)%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0')};
const plural=(n,w)=>n+' '+w+(n==1?'':'s');
const b=(act,inner,cls='',label='',arg='')=>`<button class="${cls}" data-act="${act}" data-arg="${esc(arg)}"${label?` aria-label="${esc(label)}"`:''}>${inner}</button>`;
const join=(act,label,icon,arg='',ghost=false)=>b(act,`<b>${label}</b><i>${ic(icon)}</i>`,'join'+(ghost?' ghost':''),label,arg);

const ACCENTS=[['mono','Black and white',null],['violet','Violet','#9d7bff'],['blue','Blue','#4c8dff'],['teal','Teal','#2ec4b6'],['green','Green','#52c77a'],['yellow','Yellow','#f5c542'],['orange','Orange','#ff8a3d'],['red','Red','#ff5d5d'],['pink','Pink','#ff6fae']];
const def={theme:'dark',accent:'mono',rotate:true,art:'cover',motion:true,sort:'title',filter:true,rFolder:true,rName:true,rShort:false,short:60,fav:[],keep:[],hide:[],lists:{},eq:[0,0,0,0,0]};
let S=JSON.parse(JSON.stringify(def));
try{Object.assign(S,JSON.parse(localStorage.getItem('butr')||'{}'))}catch(e){}
const U={stack:[{n:'home'}],seg:'Songs',q:'',cur:-1,pos:0,on:false,shuf:false,rep:0,following:[],history:[],moved:false,sleep:0,sel:null,sheet:null,now:false,queue:false,dragging:false,seeking:false,scanning:false,lists:{}};
