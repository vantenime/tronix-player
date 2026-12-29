/* Taps, sliders, press and hold, and gestures on the picture. */
let press=null,swallow=0;
document.addEventListener('click',e=>{
 if(Date.now()<swallow)return;
 const el=e.target.closest('[data-act]');if(!el)return;
 if((el.classList.contains('scrim')||el.classList.contains('popscrim'))&&e.target!==el)return;
 const act=el.dataset.act,arg=el.dataset.arg;
 if(now){PA[act]?.(arg);save();wake();return}
 A[act]?.(arg);save();if(!now){sync();render()}
});
const endPress=()=>{if(press){clearTimeout(press.timer);if(press.fired)swallow=Date.now()+400;press=null}};
screen.addEventListener('pointerdown',e=>{
 const el=e.target.closest('#screen .vid [data-act=play]');if(!el||U.sel)return;
 const p=press={x:e.clientX,y:e.clientY,fired:false};
 p.timer=setTimeout(()=>{p.fired=true;U.sel=new Set([el.dataset.arg]);render()},450);
});
addEventListener('pointermove',e=>{if(press&&!press.fired&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>10)endPress()});
addEventListener('pointerup',endPress);addEventListener('pointercancel',endPress);
screen.addEventListener('contextmenu',e=>e.preventDefault());
/* gestures on the picture */
const fingers=new Map();let g=null,tap=null;
let drag=null;
player.addEventListener('pointerdown',e=>{
 U.busy=true;
 const grip=e.target.closest('[data-drag]');
 if(grip){e.preventDefault();grip.setPointerCapture?.(e.pointerId);drag={from:+grip.dataset.drag,to:+grip.dataset.drag,y:e.clientY,row:grip.parentNode};drag.row.classList.add('lift');return}
 if(e.target.id!='touch')return;
 if(U.panel){openPanel(null);return}
 e.target.setPointerCapture?.(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);
 if(fingers.size==2){clearTimeout(g?.hold);if(g?.fast)Native.speed(g.was);const[p,q]=[...fingers.values()];g={pinch:Math.hypot(p[0]-q[0],p[1]-q[1])||1,zoom:ui.zoom};return}
 const G=g={x:e.clientX,y:e.clientY,ly:e.clientY,axis:'',was:now.speed,pos:now.pos};
 G.hold=setTimeout(()=>{if(g===G&&!G.axis&&!ui.locked&&now.on){G.fast=true;Native.speed(2);hud('2× speed',true)}},550);
});
player.addEventListener('pointermove',e=>{
 if(drag){
  drag.row.style.transform=`translateY(${e.clientY-drag.y}px)`;
  const rows=[...player.querySelectorAll('.q')].filter(r=>+r.dataset.n>now.index);
  rows.forEach(r=>r.classList.remove('over'));
  let hit=null;for(const r of rows){if(r===drag.row)continue;const box=r.getBoundingClientRect();if(e.clientY>=box.top&&e.clientY<=box.bottom)hit=r}
  drag.to=hit?+hit.dataset.n:drag.from;hit?.classList.add('over');
  const list=$('#panel .pbody'),lb=list.getBoundingClientRect();if(e.clientY<lb.top+30)list.scrollTop-=8;else if(e.clientY>lb.bottom-30)list.scrollTop+=8;
  return}
 if(!g||!fingers.has(e.pointerId))return;
 fingers.set(e.pointerId,[e.clientX,e.clientY]);
 if(ui.locked)return;
 if(g.pinch){if(fingers.size<2)return;const[p,q]=[...fingers.values()];ui.zoom=Math.max(1,Math.min(4,g.zoom*Math.hypot(p[0]-q[0],p[1]-q[1])/g.pinch));picture();hud('Zoom '+Math.round(ui.zoom*100)+'%');return}
 if(!S.gestures||g.fast)return;
 const dx=e.clientX-g.x,dy=e.clientY-g.y;
 if(!g.axis){if(Math.hypot(dx,dy)<14)return;g.axis=Math.abs(dx)>Math.abs(dy)?'seek':g.x<innerWidth/2?'light':'vol';clearTimeout(g.hold)}
 if(g.axis=='seek'){g.to=Math.max(0,Math.min(now.dur,g.pos+dx/innerWidth*Math.min(now.dur,120)));hud(fmt(g.to)+' / '+fmt(now.dur),true)}
 else{const step=(g.ly-e.clientY)/(innerHeight*.7);g.ly=e.clientY;const level=g.axis=='light'?Native.brightness(step):Native.volume(step);hud((g.axis=='light'?'Brightness ':'Volume ')+level+'%',false,level)}
});
function release(e){
 U.busy=false;hideAt=Date.now()+HIDE;
 if(drag){const d=drag;drag=null;if(d.to!==d.from){queue.splice(d.to,0,...queue.splice(d.from,1));Native.queueMove(d.from,d.to)}drawPanel();return}
 if(!fingers.delete(e.pointerId)||!g)return;
 if(fingers.size)return;
 const G=g;g=null;clearTimeout(G.hold);
 if(G.pinch)return;
 if(G.fast){Native.speed(G.was);$('#hud').hidden=true;return}
 if(G.axis=='seek'){Native.seek(G.to);now.pos=G.to;$('#hud').hidden=true;return}
 if(G.axis)return;
 const side=e.clientX<innerWidth/3?-1:e.clientX>innerWidth*2/3?1:0,t=Date.now();
 if(tap&&t-tap.t<280&&!ui.locked){clearTimeout(tap.timer);tap=null;
  if(side){Native.skip(side*S.skip);hud((side>0?'+':'−')+S.skip+' s')}else Native.toggle();return}
 tap={t,timer:setTimeout(()=>{tap=null;if(ui.show){ui.show=false;paint()}else wake()},280)};
}
player.addEventListener('pointerup',release);player.addEventListener('pointercancel',release);
/* a scroll inside the panel cancels the pointer, so clear the flag from the window too */
addEventListener('pointerup',()=>U.busy=false);addEventListener('pointercancel',()=>U.busy=false);
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.id=='q'){U.q=t.value;U.limit=150;render();return}
 if(t.classList.contains('bar2'))bar(t);
 hideAt=Date.now()+HIDE;
 const out=$('#o-'+t.id),n=+t.value;
 if(t.id=='seek'){t.dataset.drag=1;$('#pel').textContent=fmt(n)}
 else if(t.id=='spd'){const v=spdAt(n);now.speed=v;Native.speed(v);out.textContent=v+'×'}
 else if(t.id.startsWith('f-')){const k=t.id.slice(2);S.filter[k]=n;S.filter.p='Custom';out.textContent=k=='b'?signed(n):n+'%';filter();save();player.querySelectorAll('.sw2').forEach(x=>x.classList.remove('on'))}
 else if(t.id.startsWith('eq')){const i=+t.id.slice(2);S.eq[i]=n;Native.eq(i,n);out.textContent=signed(n)+' dB';save()}
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.id=='seek'){delete t.dataset.drag;Native.seek(+t.value);now.pos=+t.value}
});
document.addEventListener('submit',e=>{
 e.preventDefault();
 if(e.target.id!='renameForm')return;
 const v=V.find(x=>x.id===U.sheet.id),name=$('#newName').value.trim();
 if(!v||!name||/[\/\\:*?"<>|]/.test(name))return toast('Use a name without / \\ : * ? " < > |');
 const dot=v.file.lastIndexOf('.');closeSheet();Native.rename(v.id,name+(dot<0?'':v.file.slice(dot)));
});
