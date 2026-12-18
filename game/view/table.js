import {c,art,colors as P,grad,rect,disc,line,text,glint,plaque,pip,ruleLine,cameo} from './ink.js';
import {hit,tool,toggleAudio,button} from './controls.js';
import {ticket,label,suits} from '../cards/passengers.js';
import {card} from '../cards/paintTickets.js';
import {pull} from '../rules/haulCombos.js';
import {stage} from '../rules/stageUndo.js';
import {explainMove} from '../ai/planHint.js';
import {engines,railRoutes,coaches,dragTicket,departMotion} from './carriages.js';
import {fanX,fanY,deal,embers,clamp} from '../fx/dealFlipSnap.js';

function headboard(u,b,threat) {
  const {s,profile:p}=u;
  const f=b.f,reply=f?.reply||s.order;
  const move=ticket(reply);
  const turn=s.hands-s.remaining+1;
  rect(0,0,1280,141,grad(0,141,'#020f17de','#071723e8','#04151c00'));
  plaque(31,15,251,106,'#071c25ed',P.brass,12);
  text((u.run.quick?'QUICK DUEL':'STOP '+(u.run.leg+1)+' / 5')+'     •     HAND '+turn+' / '+s.hands,156,35,16,P.gold,'center',227);
  text(p.station,156,65,24,P.cream,'center',220,'serif');
  for(let i=0;i<s.hands;i++){
    const x=156+(i-(s.hands-1)/2)*24;
    if(i) line([[x-18,97],[x-6,97]],P.brass,1.5);
    const last=s.log[i];
    const ink=last?(last.margin>0?P.mint:last.margin<0?P.red:P.gold):P.gold;
    disc(x,97,i===turn-1?7:5,last?ink:P.ink,ink,1.6);
    if (i===turn-1)glint(x,97,6);
  }
  const visible=[s.order,s.backup?.id].filter(Boolean);
  const others=s.crew.filter(id=>!visible.includes(id));
  const x0=334;
  for(let i=0;i<others.length;i++){
    card(null,x0+i*49,54-i*2,60,(i-2)*.05);
  }
  text(p.name.toUpperCase()+'’S HAND',x0+24*(others.length-1),111,14,P.cream,'center',184,'sans',700,1.5);
  for (let i=0;i<visible.length;i++){
    const id=visible[i], x=553-i*76;
    card(id,x,65,74,i===0?.036:-.05,id===reply?P.red:P.brass);
    hit(u,'foe:'+i,x-35,10,71,111,'Read '+label(id));
  }
  const x=616;
  plaque(x,14,472,106,'#1c1721f5','#ac654d',12);
  pip(move.suit,x+30,42,15);
  const trail=f?.rival||threat;
  const target=ticket(trail.stop);
  const attacking=trail.matched?'to '+target.name:' · local';
  text(p.name.toUpperCase()+'  pulls '+attacking,x+56,41,24,'#ffe6c1','left',395,'serif');
  const why=f?.diverted?'Reserve played · '+s.backup.when:
    f?.saved>0?'Cut short by '+ticket(f.trade?.held||f.play).name:s.reason;
  text(why,x+22,73,18,P.red,'left',427);
  let note=s.habit.text||p.style;
  if(s.backup) note=s.backup.when.replace('Play '+s.backup.mark,'Play '+suits[s.backup.mark].name)+'  →  '+label(s.backup.id)+' if stronger';
  text(note,x+22,99,16,P.soft,'left',430);
  cameo(p.id+1,1150,65,47,P.red);
  text('FARE',1233,36,14,P.red,'center',72,'sans',750,1.5);
  text(s.points[1],1233,76,46,P.cream,'center',73,'serif');
}

function sidePanels(u,b,threat) {
  const {s}=u;
  const f=b.f, mine=f?.you;
  const active=f?.rival||threat;
  const punct=s.punches-Number(!!u.trade);
  for(const right of [false,true]) {
    const x=right?1165:115;
    const hue=right?P.red:P.mint;
    const route=right?active:mine;
    const name=right?u.profile.name.toUpperCase():'YOU';
    const summary=route?.taken.map(id=>ticket(id).rank).join(' + ');
    plaque(x-86,157,172,93,'#051921e8',hue,12);
    text(name,x,179,17,hue,'center',150,'sans',700,2);
    text(route?summary+(route.points>route.base?' +'+(route.points-route.base):''):'Play a ticket',x,211,route?26:21,P.cream,'center',153,'serif');
    text(!route?'From the left':route.express?'EXPRESS +1 CAR':!route.matched?'LOCAL ONLY':
      route.pair?'PAIR +3':route.run?'RUN +4':route.taken.length+' CAR'+(route.taken.length===1?'':'S'),x,235,14,hue,'center',147);
  }
  plaque(25,405,212,87,'#071a22ee',P.brass,11);
  cameo(0,72,449,36,P.mint);
  text('YOUR FARE',168,429,16,P.mint,'center',104);
  text(s.points[0],168,463,41,P.cream,'center',108,'serif');
  text('SWAPS   '+punct+' / '+s.limit,131,518,19,P.gold,'center',210);
  text('Equal number  ⇄  any car',131,542,15,P.cream,'center',219);
  ruleLine(34,563,194);
  text('FIRST WHISTLE',131,586,15,P.gold,'center',192,'sans',800,1.4);
  ['S','L','B','M','S'].forEach((s,i)=>{
    pip(s,42+i*44,617,12);
    if(i<4)text('›',64+i*44,617,21,P.cream);
  });
  text(f?(f.lead==='you'?'You pull first':u.profile.name+' pulls first'):'Rival leads if they counter',131,646,16,f?.lead==='rival'?P.red:P.soft,'center',220);
  tool(u,'rules','Rules  ?',22,666,84);
  tool(u,'log','Log  L',112,666,78);
  toggleAudio(u,218,683);
}

function itinerary(u,b) {
  const s=u.s;
  const f=b.f;
  const price=s.remaining===1?'Last hand':f?'Give '+ticket(f.play).rank+' next':'';
  const score=f?.margin||0;
  const prefix=score>0?'+':'';
  const accent=f?score>0?P.mint:score<0?P.red:P.gold:P.gold;
  const x=258, w=764;
  plaque(x,405,w,76,'#071920f5',f?accent:P.brass,10);
  if (f) {
    const trade=f.trade;
    const source=trade?ticket(s.rail[trade.at]):null;
    const play=ticket(f.play);
    const detail=(trade?'Swap '+ticket(trade.held).name+' ⇄ '+source.name+'    →    ':'')+
      'Play '+play.name+'   →   '+(f.you.matched?'Pull to '+ticket(f.you.stop).name:'Take first car');
    const bonus=[f.saved>0?'BLOCK '+f.saved:'',f.you.express?'EXPRESS':'',
      f.you.pair?'PAIR +3':'',f.you.run?'RUN +4':'',f.you.bond?'BOND +2':''].filter(Boolean);
    text(u.hint?'HINT    '+explainMove(f,s.remaining):detail,x+22,428,21,P.cream,'left',579);
    text([bonus.join('  ·  '),s.remaining===1?'FINAL CALL':
      'Train turns  ·  '+u.profile.name+' gets '+play.rank+' next'].filter(Boolean).join('    /    '),
      x+22,459,18,bonus.length?P.gold:P.soft,'left',578);
    line([[x+615,416],[x+615,470]],P.brass,1);
    text('NET',x+687,423,14,accent,'center',120,'sans',750,2.5);
    text(prefix+score,x+687,454,35,accent,'center',128,'serif');
  } else {
    text('Swap equal numbers. Pull to the first matching suit.',640,430,23,P.cream,'center',726,'serif');
    text('Your ticket becomes their first car next hand.',640,459,19,P.gold,'center',705);
  }
  const ready=u.pick!==null && !b.swapping;
  const left=1044;
  button(u,'commit',ready?'DEPART':'SELECT',left,405,211,76,ready?'gold':'off',
    ready?'ENTER · PUNCH TICKET':'CHOOSE A CARD');
  const combos=f?.you;
  text('COMBOS',1150,517,17,P.gold,'center',192,'sans',750,2);
  for(const [i,[label,amount,active]] of [
    ['±1 Express','+1 car',combos?.express],['Pair','+3',combos?.pair],['Run of 3','+4',combos?.run]
  ].entries()){
    const y=545+i*25;
    const col=active?P.mint:P.cream;
    if(active)glint(left+4,y,7,col);
    text(label,left+16,y,17,col,'left',123);
    text(amount,left+197,y,17,col,'right',65);
  }
  const bond=s.bond?suits[s.bond].name+' bond  +2':'Draw '+s.pack.length+'  ·  Spent '+s.spent.length;
  text(bond,1150,622,15,P.soft,'center',204);
  hit(u,'combos',left,502,209,135,'Combo guide');
  tool(u,'hint','Hint  H',1044,643,98);
  tool(u,'undo','Undo  Z',1150,643,104,u.history.length>0);
  tool(u,'menu','Pause  ·  Esc',1044,683,210);
}

function hand(u,b,t) {
  const order=[0,1,2,3,4].filter(i=>i!==b.active);
  if (b.active!=null) order.push(b.active);
  for (const i of order) {
    const active=i===b.active,car=b.hand[i];
    const highlight=active?P.gold:u.pick===i?P.mint:null;
    const y=fanY(i);
    const moving=u.drag?.i===i || u.swap?.i===i&&t-u.swap.start<300;
    if (moving || u.anim?.f.play===car) {
      c.save();c.setLineDash([6,7]);rect(fanX(i)-59,y-85,118,164,'#05171c88',10,P.brass,2);c.restore();
    } else {
      deal(car,i,t-u.dealtAt,active,highlight);
    }
    if (!u.anim) hit(u,'hand:'+i,fanX(i)-70,y-97,140,193,'Ticket '+(i+1)+'  '+label(car)+'  '+ticket(car).name);
    disc(fanX(i),700,12,P.ink,highlight||P.brass,1);
    text(i+1,fanX(i),700,15,highlight||P.cream);
  }
}

export function table(u,t) {
  const s=u.s;
  const b=stage(u);
  const threat=pull(s.rail,s.order,true);
  c.drawImage(art.valley,0,0,1280,720);
  rect(0,379,1280,341,grad(379,341,'#01101722','#04191ebe','#020f17eb'));
  embers(t);
  headboard(u,b,threat);
  sidePanels(u,b,threat);
  engines(t,u.anim?Math.sin(Math.PI*clamp((t-u.anim.start)/850)):0);
  itinerary(u,b);
  hand(u,b,t);
  if (u.anim) {
    departMotion(u,t);
    u.targets.length=0;
  } else {
    railRoutes(u,b,threat,t);
    coaches(u,b,threat,t);
    dragTicket(u,b,t);
  }
}
