import {switchCar,canTrade} from './switch.js';
import {forecast} from './planAndPreview.js';
import {plans} from '../ai/planHint.js';

export const keys='QWERTY';
export const slot = key=>key?.startsWith('car:')?Number(key.split(':')[1]):-1;
export const heldIndex = key=>key?.startsWith('hand:')?Number(key.split(':')[1]):-1;

export function stage(u) {
  const s=u.s;
  const board = switchCar(s.hand,s.rail,u.trade);
  const focus = u.hover||u.focus;
  const over = heldIndex(focus);
  const active = u.drag?.i??(u.pick!==null?u.pick:over>=0?over:null);
  const held=board.hand[active];
  const targets=board.rail.map((id,i)=>!u.trade && s.punches>0 && canTrade(held,id)?i:-1).filter(i=>i>=0);
  const at=slot(focus);
  const swapping=targets.includes(at);
  const proposed=swapping?{held,at}:u.trade;
  const play=swapping?board.rail[at]:held;
  const f=play?forecast(s,{trade:proposed,play}):null;
  return {...board,active,held,at,targets,swapping,f};
}

function remember(u) {
  u.history.push({trade:u.trade,pick:u.pick,hint:u.hint});
  if (u.history.length>24)u.history.shift();
}

export function select(u,i) {
  if (u.pick!==i)remember(u);
  u.pick=i;u.hint=false;
}

export function tradeAt(u,i,at) {
  const {s}=u;
  if(u.trade||!s.punches||!canTrade(s.hand[i],s.rail[at]))return false;
  remember(u);
  u.trade={held:s.hand[i],at};
  u.pick=i;
  u.swap={i,at,start:performance.now()};
  u.hint=false;
  return true;
}

export function hint(u,index=0) {
  const best=plans(u.s)[index];
  remember(u);
  u.trade=best.trade;
  u.pick=best.hand.indexOf(best.play);
  u.hint=index+1;
  u.swap=null;
}

export function undo(u) {
  const prev=u.history.pop();
  u.trade=prev?.trade||null;
  u.pick=prev?.pick??null;
  u.hint=prev?.hint||false;
  u.swap=null;u.drag=null;u.hover=null;
}

export function clearPlan(u) {
  Object.assign(u,{trade:null,pick:null,swap:null,hint:false,history:[],hover:null,focus:null,drag:null});
}
