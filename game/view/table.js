import {c,art,colors as P,grad,rect,disc,line,text,glint,plaque,pip,ruleLine,cameo} from './ink.js';
import {hit,tool,toggleAudio,button} from './controls.js';
import {ticket,label,suits} from '../cards/passengers.js';
import {card} from '../cards/paintTickets.js';
import {pull} from '../rules/haulCombos.js';
import {compareFares} from '../rules/planAndPreview.js';
import {stage} from '../rules/stageUndo.js';
import {explainMove} from '../ai/planHint.js';
import {engines,railRoutes,coaches,dragTicket,departMotion} from './carriages.js';
import {fanX,fanY,deal,embers,clamp} from '../fx/dealFlipSnap.js';
import {letters} from '../data/letters.js';
import {stopCount} from '../data/conductors.js';

function headboard(u,b,threat) {
  const {s,profile:p}=u;
  const f=b.f,reply=f?.reply||s.order;
  const move=ticket(reply);
  const turn=s.hands-s.remaining+1;
  rect(0,0,1280,141,grad(0,141,'#020f17de','#071723e8','#04151c00'));
  plaque(31,15,251,106,'#071c25ed',P.brass,12);
  text((u.run.quick?'QUICK DUEL':'STOP '+(u.run.leg+1)+' / '+stopCount(u.run))+'     •     HAND '+turn+' / '+s.hands,156,35,16,P.gold,'center',227);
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
  const x0=s.backup?323:334;
  const spread=s.backup?42:49;
  for(let i=0;i<others.length;i++){
    card(null,x0+i*spread,54-i*2,60,(i-2)*.05);
  }
  text(p.name.toUpperCase()+'’S HAND',x0+spread*(others.length-1)/2,111,14,P.cream,'center',s.backup?143:184,'sans',700,1.5);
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
  const aim=threat.taken.at(-1);
  const goal=ticket(aim).name;
  const attacking=f?.diverted?'switches to '+label(f.reply):
    f?.saved>0?'targets '+goal:trail.matched?'pulls to '+target.name:'takes '+target.name;
  text(p.name.toUpperCase()+'  '+attacking,x+56,41,24,'#ffe6c1','left',395,'serif');
  const why=f?.diverted?'Reserve fired   ·   '+s.backup.when:
    f?.saved>0?'COUNTER   ·   '+threat.taken.length+' cars → '+trail.taken.length+'   /   −'+f.saved+' fare':
    f?.saved<0?'Longer route   ·   gains '+(-f.saved):s.reason;
  text(why,x+22,73,20,P.red,'left',427);
  let note=s.habit.text||p.style;
  if(s.backup) note=s.backup.when+'  →  '+label(s.backup.id)+' if stronger';
  if (s.habit.type==='read'&&s.reason.includes('counter')) {
    note=s.habit.text+'   →   '+label(s.order)+(s.backup?'   /   '+s.backup.when+' → '+label(s.backup.id):'');
  }
  text(note,x+22,99,18,P.soft,'left',430);
  cameo(p.id+1,1150,65,47,P.red);
  text('FARE',1233,25,14,P.red,'center',72,'sans',750,1.5);
  text(s.points[1],1233,61,42,P.cream,'center',73,'serif');
  if(f)text('→ '+(s.points[1]+f.rival.points),1234,104,22,P.red,'center',80);
}

function stub(id,x,y) {
  const {rank,suit}=ticket(id),tone=suits[suit];
  rect(x-29,y-16,58,32,tone.pale,5,tone.ink,1.3);
  text(rank,x-12,y,25,tone.ink,'center',24,'serif');
  pip(suit,x+13,y,10,tone.ink);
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
    plaque(x-86,157,172,93,'#051921e8',hue,12);
    text(name,x,173,17,hue,'center',150,'sans',700,2);
    if(route) {
      stub(route.id,x-46,203);
      text(route.matched?'→':'×',x,203,22,P.cream);
      stub(route.stop,x+46,203);
    } else text('Play a ticket',x,203,21,P.cream,'center',153,'serif');
    text(!route?'FROM THE LEFT':route.express?'EXPRESS +1 CAR':!route.matched?'NO MATCH · 1 CAR':
      route.taken.length===1?'FIRST STOP':'MATCH · '+route.taken.length+' CARS',x,235,15,hue,'center',150);
  }
  plaque(25,405,212,87,'#071a22ee',P.brass,11);
  cameo(0,72,449,36,P.mint);
  text('YOUR FARE',168,429,16,P.mint,'center',104);
  text(s.points[0],f?139:168,463,38,P.cream,'center',63,'serif');
  if(f)text('→ '+(s.points[0]+f.you.points),198,465,22,P.mint,'center',67);
  text('SWAPS   '+punct+' / '+s.limit,131,518,19,P.gold,'center',210);
  text(f?.trade?'NET   PLAY → SWAP':'Equal number  ⇄  any car',131,542,16,P.cream,'center',219);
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
  const score=f?.margin||0;
  const prefix=score>0?'+':'';
  const accent=f?score>0?P.mint:score<0?P.red:P.gold:P.gold;
  const x=258, w=764;
  plaque(x,405,w,76,'#071920f5',f?accent:P.brass,10);
  if(u.banner?.until>performance.now()&&!u.modal) {
    text(u.banner.msg,640,430,20,P.gold,'center',718,'serif');
    text(s.lesson&&!s.log.length?'Pick a ticket  ·  Swap once  ·  Depart to confirm':'Select a card to preview the route.',640,460,17,P.cream);
  } else if (f) {
    const trade=f.trade;
    const source=trade?ticket(s.rail[trade.at]):null;
    const play=ticket(f.play);
    const detail=trade&&source.id===f.play?'Swap '+ticket(trade.held).name+'   →   Play '+play.name:
      (trade?'Swap '+ticket(trade.held).name+' ⇄ '+source.name+'   →   ':'')+'Play '+play.name;
    const bonus=[f.saved>0?'BLOCK '+f.saved:'',f.you.express?'EXPRESS':'',
      f.you.pair?'PAIR +3':'',f.you.run?'RUN +4':'',f.you.bond?'BOND +2':'',
      f.mail.length?(f.refunds?'LETTER +'+f.refunds+' SWAP':'LETTER'):''].filter(Boolean);
    const note=bonus.length?bonus.join('  ·  '):f.you.matched?'Pull to '+ticket(f.you.stop).name:'No match  ·  Take first car';
    text(u.hint&&!u.drag&&!b.swapping&&b.active===u.pick?
      (u.hint===1?'HINT   ':'ALT   ')+explainMove(f):detail,x+19,428,24,P.cream,'left',350);
    text(note,x+19,459,19,bonus.length?P.gold:P.soft,'left',354);
    line([[638,415],[638,471]],P.brass,1);
    turnaround(f,s,646,411);
    line([[901,415],[901,471]],P.brass,1);
    text('NET',961,423,14,accent,'center',104,'sans',750,2.5);
    text(prefix+score,961,454,35,accent,'center',105,'serif');
  } else {
    const last=s.log.at(-1);
    const letter=last?.mail.length?letters[last.mail[0]]:null;
    text(letter?'Letter delivered   ·   '+letter.title+'   ·   Press L':
      (s.punches?'Swap equal numbers. ':'')+'Pull to the first matching suit.',640,430,23,P.cream,'center',726,'serif');
    text(letter&&last.refunds?'+'+last.refunds+' swap restored. Choose your next ticket.':
      'Your ticket becomes their first car next hand.',640,459,19,P.gold,'center',705);
  }
  const ready=u.pick!==null && !b.swapping && !u.anim && !u.drag;
  const left=1044;
  const action=b.swapping?'SWAP '+ticket(b.held).rank+'s':ready?'DEPART':'SELECT';
  button(u,'commit',u.anim?'ROLLING':action,left,405,211,76,ready?'gold':b.swapping?'signal':'off',
    u.anim?'TICKETS PUNCHED':b.swapping?(u.drag?'RELEASE TO TRADE':'CLICK OR ENTER'):ready?'ENTER · PUNCH TICKET':'CHOOSE A CARD');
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
  tool(u,'alt','Alt  A',1044,682,98);
  tool(u,'menu','Pause  Esc',1150,682,104);
}

function turnaround(f,s,x,y) {
  if(s.remaining===1){
    text('FINAL FARE',x+126,y+12,15,P.gold,'center',211,'sans',750,2);
    text((s.points[0]+f.you.points)+'   vs   '+(s.points[1]+f.rival.points),x+126,y+43,25,P.cream,'center',221,'serif');
    return;
  }
  text('THEY SCORE YOUR CARD NEXT',x+125,y+11,16,P.gold,'center',242,'sans',800,.4);
  for(const [i,id] of [f.reply,f.play].entries()){
    const col=i?P.red:P.mint;
    const cx=x+(i?170:88);
    stub(id,cx,y+42);
    text(i?'GIVE':'GET',x+(i?224:28),y+43,16,col,'center',46);
  }
  text('⇄',x+129,y+42,18,P.cream);
}

const signed=n=>n>0?'+'+n:n<0?'−'+Math.abs(n):'0';
const inkFor=n=>n>0?P.mint:n<0?P.red:P.cream;

function fareStub(i,f,switched,hot) {
  const x=fanX(i), y=700;
  const edge=hot?P.gold:'#907344';
  plaque(x-65,y-14,130,28,hot?'#183139':'#06171bf5',edge,6);
  disc(x-49,y,11,hot?P.gold:'#112c30',edge);
  text(i+1,x-49,y,15,hot?P.ink:P.cream);
  if(switched){
    text(signed(f.before),x-15,y,18,inkFor(f.before),'center',39);
    text('→',x+12,y,17,P.gold);
  } else text('NET',x-11,y,14,P.soft,'center',40,'sans',750,.8);
  text(signed(f.margin),x+(switched?41:34),y,20,inkFor(f.margin),'center',41);
}

function hand(u,b,t) {
  const change=b.f?.trade||u.trade;
  const fares=compareFares(u.s,change);
  const order=[0,1,2,3,4].filter(i=>i!==b.active);
  if (b.active!=null) order.push(b.active);
  for (const i of order) {
    const active=i===b.active,car=fares[i].play;
    const highlight=active?P.gold:u.pick===i?P.mint:null;
    const y=fanY(i);
    const moving=u.drag?.i===i || u.swap?.i===i&&t-u.swap.start<300;
    if (moving || u.anim?.f.play===car) {
      c.save();c.setLineDash([6,7]);rect(fanX(i)-59,y-85,118,164,'#05171c88',10,P.brass,2);c.restore();
    } else {
      deal(car,i,t-u.dealtAt,active,highlight);
    }
    if (!u.anim) {
      const row=fares[i];
      const top=y-99;
      hit(u,'hand:'+i,fanX(i)-70,top,140,714-top,
        'Ticket '+(i+1)+'  '+label(row.play)+'  '+ticket(row.play).name+
        (change?'  Before '+signed(row.before):'')+'  Net '+signed(row.margin));
      fareStub(i,row,!!change,active);
    }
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
  return b.swapping&&!u.modal?b.f:null;
}
