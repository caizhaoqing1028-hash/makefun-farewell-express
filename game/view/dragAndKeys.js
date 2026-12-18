import {canvas,W,H} from './ink.js';
import {heldIndex,slot,keys,stage} from '../rules/stageUndo.js';
import {switchCar,canTrade} from '../rules/switch.js';
import {wakeSound} from '../fx/whistle.js';

function point(e) {
  const r=canvas.getBoundingClientRect();
  return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};
}

export function connect(u,act,paint) {
  let press=null;
  const at=({x,y})=>u.targets.findLast(r=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)?.key||null;
  const reset=()=>{
    press=null;u.drag=null;u.hover=null;
    canvas.style.cursor='default';
  };
  const cancel=()=>{reset();paint();};
  window.addEventListener('blur',cancel);
  document.addEventListener('visibilitychange',cancel);
  canvas.addEventListener('pointercancel',cancel);
  canvas.addEventListener('lostpointercapture',()=>{if(press)cancel();});
  canvas.addEventListener('pointerleave',()=>{if(!press)cancel();});
  canvas.addEventListener('contextmenu',e=>{e.preventDefault();cancel();});
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||u.anim)return;
    wakeSound();
    const p=point(e);
    const key=at(p);
    canvas.focus({preventScroll:true});
    canvas.setPointerCapture(e.pointerId);
    press={...p,key,pointer:e.pointerId};
    u.focus=null;u.hover=key;
    paint();
  });
  canvas.addEventListener('pointermove',e=>{
    if(!e.isPrimary||u.anim)return;
    const pt=point(e),key=at(pt);
    if(press && press.pointer!==e.pointerId)return;
    if(press && heldIndex(press.key)>=0 && !u.modal &&
      (u.drag||Math.hypot(pt.x-press.x,pt.y-press.y)>6)) {
      const i=heldIndex(press.key);
      const id=switchCar(u.s.hand,u.s.rail,u.trade).hand[i];
      u.banner=null;
      u.drag={...pt,i,id};
    }
    if(u.hover!==key||u.drag) {
      u.hover=key;u.focus=null;
      canvas.style.cursor=u.drag?'grabbing':heldIndex(key)>=0?'grab':key?'pointer':'default';
      paint();
    }
  });
  canvas.addEventListener('pointerup',e=>{
    if(!press||press.pointer!==e.pointerId||e.button!==0)return;
    const p=point(e),target=at(p),down=press.key,drag=u.drag;
    reset();
    if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);
    if(drag){
      const seat=slot(target);
      if(seat>=0 && !u.trade && u.s.punches>0 && canTrade(drag.id,u.s.rail[seat]))act('trade:'+drag.i+':'+seat);
      else if(seat>=3)act('trade:'+drag.i+':'+seat);
      else if(p.x>=0&&p.x<=W&&p.y>=120&&p.y<493)act('hand:'+drag.i);
      else paint();
    } else if(target&&target===down)act(target);
    else paint();
  });
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
    const k=e.key.toLowerCase();
    if(u.modal==='quick'&&(/^[0-9]$/.test(k)||k==='backspace')){
      if(!e.repeat)act('train:'+k);
      e.preventDefault();return;
    }
    if(!['tab','enter',' ','escape','arrowleft','arrowup','arrowdown','arrowright',
      'm','h','a','z','l','?','/','1','2','3','4','5',...keys.toLowerCase()].includes(k))return;
    e.preventDefault();
    if(e.repeat)return;
    wakeSound();
    if(press||u.drag){if(k==='escape')cancel();return;}
    // With a ticket selected, Enter must honour a highlighted switch just
    // like a click. Clearing the hover first would punch the original ticket.
    if((k==='enter'||k===' ')&&!u.modal&&!u.anim&&u.page==='table'&&
        !u.focus&&u.pick!==null&&slot(u.hover)>=0&&stage(u).swapping) {
      act(u.hover);
      return;
    }
    u.hover=null;
    if(k==='m'){act('mute');return;}
    if(u.anim)return;
    if(k==='escape'){act('escape');return;}
    if(k==='tab'||k.startsWith('arrow')){
      const dir=e.shiftKey||['arrowleft','arrowup'].includes(k)?-1:1;
      const targets=u.targets;
      if(!targets.length)return;
      const i=targets.findIndex(r=>r.key===u.focus);
      const next=targets[((i<0?(dir>0?-1:0):i)+dir+targets.length)%targets.length];
      u.focus=next.key;
      document.getElementById('status').textContent=next.label;
      paint();return;
    }
    if(k==='enter'||k===' '){
      const target=u.targets.find(r=>r.key===u.focus);
      const def=u.modal?'back':u.page==='title'?'start':u.page==='table'?'commit':
        u.page==='route'?'travel':u.page==='home'?'title':u.targets[0]?.key;
      if(target||def)act(target?.key||def);
      return;
    }
    if(u.modal)return;
    if(k==='?'||k==='/')act('rules');
    if(u.page!=='table')return;
    if(k==='l')act('log');
    if(k==='h')act('hint');
    if(k==='a')act('alt');
    if(k==='z')act('undo');
    if(/^[1-5]$/.test(k))act('hand:'+(Number(k)-1));
    if(keys.includes(k.toUpperCase()))act('car:'+keys.indexOf(k.toUpperCase()));
  });
}
