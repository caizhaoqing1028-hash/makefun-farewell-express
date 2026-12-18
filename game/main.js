import {connect} from './view/dragAndKeys.js';
import {clearPlan,select,tradeAt,hint,undo,stage} from './rules/stageUndo.js';
import {depart} from './rules/departure.js';
import {readBook,keepBook,startRun,atStation,onward,mementos,recordTickets} from './data/journey.js';
import {crewBook,route} from './data/conductors.js';
import {sound,mute} from './fx/whistle.js';
import {lightLamps,resize,rect,text,colors as P,plaque} from './view/ink.js';
import {focusRing} from './view/controls.js';
import {title} from './view/title.js';
import {table} from './view/table.js';
import {overlay} from './view/ledger.js';
import {arrival,crossroads} from './view/arrival.js';

const book=readBook();
const u={page:'title',book,saved:book.last,muted:!!book.muted,targets:[],modal:null,
  focus:null,hover:null,shelf:0,guide:0,banner:null,anim:null};
const status=document.getElementById('status');
const now=()=>performance.now();
let lastDeparture=-Infinity;

function say(msg,ms=2200) {
  u.banner={msg,until:now()+ms};
  status.textContent=msg;
}

function paint(t=now()) {
  u.targets=[];
  if(u.page==='title')title(u,t);
  else if(u.page==='table')table(u,t);
  else if(u.page==='route')crossroads(u,t);
  else arrival(u,t);
  if(u.modal)overlay(u);
  focusRing(u);
  if (u.banner?.until>t) {
    const y=u.page==='table'&&!u.modal?124:18;
    const w=Math.min(995,Math.max(340,u.banner.msg.length*10+56));
    plaque(640-w/2,y,w,40,'#04141afa',P.gold);
    text(u.banner.msg,640,y+20,18,P.cream,'center',w-22);
  }
}

function begin(run) {
  clearPlan(u);
  u.run=structuredClone(run);
  u.s=atStation(u.run);
  u.profile=crewBook[u.s.foe];
  u.modal=null;u.page=u.s.result?'result':'table';
  u.dealtAt=now();u.endAt=now();
  recordTickets(u);
  sound('deal');
  if(u.s.lesson && !u.s.log.length) {
    say('Pick Moon 1, then swap with Bell 1 on the right. Try H for a hint.',5700);
  } else if (!u.s.log.length)say(u.profile.story,3700);
}

function start(continueRun) {
  if(continueRun&&u.saved) {
    try { begin(u.saved);return; } catch {
      u.page='title';u.saved=null;
      say('This saved ticket is unreadable. Start a new journey.');
      return;
    }
  }
  begin(startRun(null,!u.book.lesson));
  u.book.lesson=true;keepBook(u);
}

function commit() {
  if(u.pick===null) {say('Choose a ticket first. Press H to see a route.');return;}
  if(u.anim||now()-lastDeparture<350)return;
  const f=stage(u).f;
  const move={trade:f.trade,play:f.play};
  const after=depart(u.s,move);
  u.run.moves.push(move);
  u.anim={start:now(),after,f};
  u.swap=null;u.drag=null;
  lastDeparture=now();
  sound('punch');
  if(f.you.express||f.you.run)sound('express');
}

function finish(t) {
  const {after}=u.anim;
  u.anim=null;
  u.s=after;
  clearPlan(u);
  if(after.result) {
    u.page='result';u.endAt=t;
    u.run.totals[u.run.leg]=after.points;
    if(after.result==='win') {
      u.book.wins++;
      u.book.best=Math.max(u.book.best,after.points[0]);
      if(!u.run.quick&&u.run.leg===4)u.book.runs++;
    }
    sound(after.result);
  } else {
    u.dealtAt=t-380;
    sound('deal');
  }
  recordTickets(u);
}

function showModal(name) {
  u.previous=u.modal;
  u.modal=name;
  if(name==='rules')u.guide=0;
}

function back() {
  if (u.modal) {
    u.modal=u.previous;
    u.previous=null;
  } else if (u.page==='route')u.page='result';
  else if (u.page==='table') {
    if(u.history.length)undo(u);
    else showModal('menu');
  }else if(u.page==='result'||u.page==='home')toTitle();
}

function toTitle() {
  if(u.page==='home'||(!u.run?.quick&&u.s?.result==='win'&&u.run?.leg===4)) {
    u.saved=null;keepBook(u);
  }
  u.modal=null;u.page='title';clearPlan(u);
}

function act(key) {
  const [action,arg,index]=key.split(':');
  u.focus=null;u.hover=null;u.banner=null;
  if (action==='mute') {
    u.muted=!u.muted;mute(u.muted);u.book.muted=u.muted;
    keepBook(u);sound('tap');paint();return;
  }
  if(u.anim)return;
  if(!['commit','start','hand','trade','car'].includes(action))sound('tap');
  switch(action) {
    case 'start': start(true);break;
    case 'fresh':showModal('fresh');break;
    case 'replace':start(false);break;
    case 'practice':begin(startRun(0,true,776));break;
    case 'rules':showModal('rules');break;
    case 'combos':showModal('rules');u.guide=1;break;
    case 'more':u.guide=1-u.guide;break;
    case 'log':showModal('log');break;
    case 'foe':
      u.inspect=arg==='0'?u.s.order:u.s.backup.id;
      showModal('inspect');break;
    case 'menu':showModal('menu');break;
    case 'album':showModal('album');break;
    case 'shelf':u.shelf=Number(arg);break;
    case 'inspect':u.inspect=arg;showModal('inspect');break;
    case 'quick':
      if(arg!==undefined)begin(startRun(Number(arg)));
      else showModal('quick');
      break;
    case 'hand':select(u,Number(arg));sound('tap');break;
    case 'trade':
    case 'car': {
      const i=action==='trade'?Number(arg):u.pick;
      const at=Number(action==='trade'?index:arg);
      if (i!==null&&tradeAt(u,i,at))sound('swap');
      else say(i===null?'Choose a ticket in your hand first.':u.trade?'One swap per hand. Undo with Z.':
        u.s.punches===0?'No swaps left. Play from your hand.':'Swap equal numbers only. Use the glowing carriage.');
      break;
    }
    case 'commit':commit();break;
    case 'hint':hint(u);break;
    case 'undo':undo(u);sound('undo');break;
    case 'retry':begin({...u.run,moves:[]});break;
    case 'title':toTitle();break;
    case 'route':
      u.page='route';u.nextFoe=route[u.run.leg+1][0];u.guest=mementos(u.s)[0];break;
    case 'guest':u.guest=arg;break;
    case 'travel':begin(onward(u.run,u.nextFoe,u.guest));break;
    case 'home':u.page='home';break;
    case 'back':
    case 'escape':back();break;
  }
  if(action==='route'&&arg!==undefined)u.nextFoe=Number(arg);
  paint();
}

let frameTime=0;
function frame(t) {
  if(u.anim&&t-u.anim.start>(u.anim.after.result?1090:1410))finish(t);
  if(t-frameTime>=(u.drag||u.anim||u.swap&&t-u.swap.start<350||t-u.dealtAt<700?10:32)){
    frameTime=t;paint(t);
  }
  requestAnimationFrame(frame);
}

try {
  await lightLamps();
  resize();mute(u.muted);
  window.addEventListener('resize',()=>{resize();paint();});
  document.getElementById('arrival').remove();
  connect(u,act,paint);
  paint();
  requestAnimationFrame(frame);
} catch(error) {
  const el=document.getElementById('arrival');
  if(el)el.textContent='Could not light the station. Reload to try again.';
  throw error;
}
