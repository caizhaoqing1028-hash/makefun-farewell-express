import {dealTime} from './fx/dealFlipSnap.js';
import {connect} from './view/dragAndKeys.js';
import {clearPlan,select,tradeAt,hint,undo,stage} from './rules/stageUndo.js';
import {depart} from './rules/departure.js';
import {readBook,keepBook,startRun,atStation,onward,mementos,recordTickets} from './data/journey.js';
import {crewBook,destinations,terminus} from './data/conductors.js';
import {sound,mute} from './fx/whistle.js';
import {lightLamps,resize,text,colors as P,plaque,canvas} from './view/ink.js';
import {label,ticket} from './cards/passengers.js';
import {switchCar} from './rules/switch.js';
import {forecast} from './rules/planAndPreview.js';
import {focusRing} from './view/controls.js';
import {title} from './view/title.js';
import {table} from './view/table.js';
import {overlay} from './view/ledger.js';
import {arrival,crossroads} from './view/arrival.js';

const book=readBook();
const u={page:'title',book,saved:book.last,grandSave:book.grandSave||null,muted:!!book.muted,targets:[],modal:null,stack:[],
  focus:null,hover:null,shelf:0,guide:0,banner:null,anim:null};
const status=document.getElementById('status');
const now=()=>performance.now();
let lastDeparture=-Infinity;

function say(msg,ms=2200) {
  u.banner={msg,until:now()+ms};
  status.textContent=msg;
}

function describe(preview=null) {
  const {s,profile,modal,page}=u;
  const summaries={title:'Farewell Express. Enter to start. Press ? for rules.',
    route:'Choose next station and passenger.',home:'Home. All '+(u.run?.grand?'twelve':'five')+' stations reached.'};
  let state=modal?'Open '+modal:summaries[page];
  if(!state && page==='result')state=({win:'Victory',loss:'Defeat',draw:'Draw'})[s.result]+
    '. You '+s.points[0]+', '+profile.name+' '+s.points[1]+'.';
  if(modal==='quick')state+=' · Train '+(u.trainNo||'random');
  if(!state && page==='table'){
    const board=preview||switchCar(s.hand,s.rail,u.trade);
    const name=id=>label(id)+' '+ticket(id).name;
    state='Hand '+(s.hands-s.remaining+1)+' of '+s.hands+'. You '+s.points[0]+', '+profile.name+' '+s.points[1]+
      '. Locked '+name(s.order)+'. '+(s.backup?'Reserve '+name(s.backup.id)+' on '+s.backup.when+'. ':'')+
      'Train: '+board.rail.map(name).join(', ')+'. Tickets: '+board.hand.map(name).join(', ')+
      '. Swaps '+(s.punches-Number(!!u.trade))+'.';
    if (preview||u.pick!==null) {
      const f=preview||forecast(s,{trade:u.trade,play:board.hand[u.pick]});
      if(preview)state+=' Preview swap '+name(f.trade.held)+' at car '+(f.trade.at+1)+'.';
      if(f.diverted)state+=' Reserve used: '+name(f.reply)+'.';
      state+=' Play '+name(f.play)+'. You gain '+f.you.points+', '+profile.name+' gains '+f.rival.points+
        '. Net '+f.margin+'.'+(s.remaining>1?' Give '+label(f.play)+' next.':'');
    }
    if(u.anim)state='Departing. '+state;
  }
  canvas.setAttribute('aria-label',state+' Sound '+(u.muted?'off.':'on.'));
  status.textContent=u.banner?.until>now()?u.banner.msg:state;
}

let shownSwap=null;
function paint(t=now()) {
  u.targets=[];
  let preview=null;
  if(u.page==='title')title(u,t);
  else if(u.page==='table')preview=table(u,t);
  else if(u.page==='route')crossroads(u,t);
  else arrival(u,t);
  const key=preview?preview.trade.held+'@'+preview.trade.at:null;
  if(key!==shownSwap) {
    shownSwap=key;
    describe(preview);
  }
  if(u.modal)overlay(u);
  focusRing(u);
  if (u.banner?.until>t && u.page!=='table') {
    const y=18;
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
  u.modal=null;u.stack=[];u.page=u.s.result?'result':'table';
  u.dealtAt=now();u.endAt=now();
  recordTickets(u);
  sound('deal');
  if(u.s.lesson && !u.s.log.length) {
    say('Pick Moon 1, then swap with Bell 1 on the right. Try H for a hint.',5700);
  } else if (!u.s.log.length)say(u.profile.story,3700);
}

function start(continueRun,number,grand=false) {
  const saveKey=grand?'grandSave':'saved';
  if(continueRun&&u[saveKey]) {
    try { begin(u[saveKey]);return; } catch {
      u.page='title';u[saveKey]=null;
      say('This saved ticket is unreadable. Start a new journey.');
      return;
    }
  }
  begin(startRun(null,!grand&&number===undefined&&!u.book.lesson,number,grand));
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
      if(terminus(u.run))u.book.runs++;
    }
    sound(after.result);
  } else {
    u.dealtAt=t-dealTime.returnOffset;
    sound('deal');
  }
  recordTickets(u);
  describe();
}

function showModal(name) {
  if(u.modal)u.stack.push(u.modal);
  u.modal=name;
  if(name==='rules')u.guide=0;
}

function back() {
  if (u.modal) {
    u.modal=u.stack.pop()||null;
  } else if (u.page==='route')u.page='result';
  else if (u.page==='table') {
    if(u.history.length)undo(u);
    else showModal('menu');
  }else if(u.page==='result'||u.page==='home')toTitle();
}

function toTitle() {
  if(u.page==='home'||(u.s?.result==='win'&&terminus(u.run))) {
    u[u.run.grand?'grandSave':'saved']=null;keepBook(u);
  }
  u.modal=null;u.stack=[];u.page='title';clearPlan(u);
}

function act(key) {
  const [action,arg,index]=key.split(':');
  u.focus=null;u.hover=null;u.banner=null;
  if (action==='mute') {
    u.muted=!u.muted;mute(u.muted);u.book.muted=u.muted;
    keepBook(u);sound('tap');describe();paint();return;
  }
  if(u.anim)return;
  if(!['commit','start','hand','trade','car'].includes(action))sound('tap');
  switch(action) {
    case 'start': start(true);break;
    case 'grand':start(true,undefined,true);break;
    case 'fresh':u.pendingGrand=arg==='grand';u.pendingSeed=undefined;showModal('fresh');break;
    case 'replace':start(false,u.pendingSeed,u.pendingGrand);break;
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
    case 'mail':
      u.letter=u.s?.log.flatMap(f=>f.mail).at(-1)??u.book.letters.at(-1)??0;
      showModal('mail');break;
    case 'penpal':u.letter=Number(arg);showModal('mail');break;
    case 'envelope':u.letter=Number(arg);break;
    case 'letter':u.letter=(u.letter+Number(arg)+18)%18;break;
    case 'shelf':u.shelf=Number(arg);break;
    case 'inspect':u.inspect=arg;showModal('inspect');break;
    case 'quick':
      if(arg!==undefined)begin(startRun(Number(arg),false,u.trainNo?Number(u.trainNo):undefined));
      else {u.trainNo='';showModal('quick');}
      break;
    case 'erase':u.trainNo='';break;
    case 'line':
      u.pendingSeed=Number(u.trainNo);
      u.pendingGrand=arg==='grand';
      if (u.pendingGrand?u.grandSave:u.saved)showModal('fresh');
      else start(false,u.pendingSeed,u.pendingGrand);
      break;
    case 'train':
      if(arg==='backspace')u.trainNo=u.trainNo.slice(0,-1);
      else if(u.trainNo.length<6)u.trainNo+=arg;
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
    case 'alt':hint(u,1);break;
    case 'undo':undo(u);sound('undo');break;
    case 'retry':begin({...u.run,moves:[]});break;
    case 'title':toTitle();break;
    case 'route':
      if(arg!==undefined){u.nextFoe=Number(arg);break;}
      u.page='route';u.nextFoe=destinations(u.run)[0];u.guest=mementos(u.s)[0];break;
    case 'guest':u.guest=arg;break;
    case 'travel':begin(onward(u.run,u.nextFoe,u.guest));break;
    case 'home':u.page='home';break;
    case 'back':
    case 'escape':back();break;
  }
  describe();paint();
}

let frameTime=0;
function frame(t) {
  if(u.anim&&t-u.anim.start>(u.anim.after.result?1090:1410))finish(t);
  if(t-frameTime>=(u.drag||u.anim||u.swap&&t-u.swap.start<350||t-u.dealtAt<dealTime.full?10:32)){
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
  describe();paint();
  requestAnimationFrame(frame);
} catch(error) {
  const el=document.getElementById('arrival');
  if(el)el.textContent='Could not light the station. Reload to try again.';
  throw error;
}
