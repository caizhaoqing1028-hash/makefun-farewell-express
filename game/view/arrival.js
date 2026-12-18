import {c,colors as P,art,text,grad,rect,line,plaque,glint,ruleLine,cameo,disc} from './ink.js';
import {card} from '../cards/paintTickets.js';
import {crewBook,route} from '../data/conductors.js';
import {ticket,suits,label} from '../cards/passengers.js';
import {clamp,smooth,embers} from '../fx/dealFlipSnap.js';
import {button,hit,tool} from './controls.js';
import {mementos} from '../data/journey.js';
import {heading} from './ledger.js';

function closingLine(f,side) {
  const p=f[side];
  return ticket(p.id).name+(p.express?' · Express':p.pair?' · Pair':p.run?' · Run':f.diverted?' · Detour':' · Last call')+
    '  +'+p.points;
}

function results(u,t) {
  const {s,run,profile}=u;
  const won=s.result==='win',draw=s.result==='draw';
  const final=won&&!run.quick&&run.leg===4;
  const time=(t-u.endAt)/1000;
  const last=s.log.at(-1);
  const accent=won?P.gold:draw?P.cream:P.red;
  c.drawImage(won?art.farewell:art.valley,0,0,1280,720);
  if(won){
    const g=c.createLinearGradient(0,0,1280,0);
    g.addColorStop(0,'#040f13f9');g.addColorStop(.47,'#07191ef0');g.addColorStop(.8,'#03131600');
    rect(0,0,1280,720,g);
    embers(t,115,true);
    for(let i=0;i<68;i++){
      const d=time*.45+i*.839;
      const y=d%1*845-80;
      const x=(i*787+Math.sin(d*7)*65+810)%1280;
      c.save();c.translate(x,y);c.rotate(d*13);
      c.globalAlpha=clamp(1-time*.18,.24,1);
      rect(-3,-5,6,10,i%3===0?P.mint:P.gold);
      c.restore();
    }
  }else{
    rect(0,0,1280,720,grad(0,720,'#23091cca','#180f19af','#020911ee'));
    cameo(profile.id+1,640,298,79,accent);
    last.rail.forEach((id,i)=>{
      const x=193+148*i+(i>=3?154:0);
      const taken=last.rival.taken.includes(id);
      card(id,x,302,96,(i-2.5)*.06,taken?P.red:last.you.taken.includes(id)?P.mint:null);
    });
  }
  const mid=won?341:640;
  const sub=won?(final?'The sun is up. Your own name fades from the last ticket.':
    'The lanterns of '+profile.station+' burn again.'):
    draw?'An even fare. The station calls for another duel.':
    profile.name+' has taken the last light of '+profile.station+'.';
  text(profile.station.toUpperCase()+'   •   '+(run.quick?'QUICK DUEL':'STOP '+(run.leg+1)+' / 5'),mid,56,18,P.cream,'center',580,'sans',700,3);
  c.save();c.translate(mid,132);
  const size=.82+.18*smooth(time/.49)+.04*Math.sin(Math.PI*clamp(time/.45));
  c.scale(size,size);
  const title=won?'VICTORY':draw?'DRAW':'DEFEAT';
  text(title,0,6,112,'#331013','center',620,'serif',900,2.5);
  text(title,0,0,112,grad(-55,110,P.cream,accent,won?'#cf6320':'#cb222c'),'center',620,'serif',900,2.5);
  c.restore();
  text(sub,mid,212,23,P.cream,'center',617,'italic',600);
  const dy=won?289:432;
  for(let i=0;i<2;i++){
    const cx=mid+(i?1:-1)*146;
    text(i?profile.name.toUpperCase():'YOU',cx-47,dy,23,i?P.red:P.mint,'center',105);
    text(s.points[i],cx+49,dy-1,58,P.cream,'center',102,'serif');
  }
  glint(mid,dy,17,accent);
  if(won){
    const ids=last.you.taken;
    ids.forEach((id,i)=>{
      const d=i-(ids.length-1)/2;
      card(id,mid+d*101,411+5*d*d,94,d*.092,P.gold);
    });
    text(closingLine(last,'you')+'   •   '+s.riders[0]+' souls aboard',mid,510,24,P.gold,'center',605);
    text(final?'All five stations shine. A new line awaits.':'Last pickup   ·   '+ids.map(id=>ticket(id).name).join(', '),
      mid,546,18,P.cream,'center',620);
  } else {
    text(profile.name+'   ·   '+closingLine(last,'rival')+'   vs   your +'+last.you.points,mid,502,25,accent,'center',916);
    const swing=s.log.reduce((a,b)=>a.margin<=b.margin?a:b);
    text('Costliest hand '+(s.log.indexOf(swing)+1)+'    •    '+label(swing.reply)+' took '+swing.rival.taken.map(id=>ticket(id).name).join(', ')+'    /    '+swing.margin+' net',
      mid,541,21,P.cream,'center',1060);
  }
  const go=won?(final?'JOURNEY HOME':run.quick?'NEW DUEL':'NEXT STATION'):draw?'REMATCH':'RETRY';
  button(u,won?(final?'home':run.quick?'quick':'route'):'retry',go,mid-193,578,386,65,'gold');
  tool(u,'log','View log',mid-190,659,119);
  tool(u,'retry','Replay',mid-60,659,118);
  tool(u,'title','Title',mid+69,659,120);
}

export function crossroads(u,t) {
  c.drawImage(art.valley,0,0,1280,720);
  rect(0,0,1280,720,'#041117bf');
  embers(t,43,true);
  const options=route[u.run.leg+1];
  heading('The next station','Choose a destination and one passenger to ride with you.');
  for(const [i,id] of options.entries()){
    const x=640+(i-(options.length-1)/2)*505;
    const chosen=u.nextFoe===id,p=crewBook[id];
    const hot=hit(u,'route:'+id,x-234,196,468,143,p.station);
    plaque(x-234,196,468,143,chosen?'#11403f':'#07181f',hot||chosen?P.gold:P.brass,16);
    cameo(id+1,x-161,267,52,chosen?P.mint:P.gold);
    text(p.station,x-86,227,26,P.cream,'left',304,'serif');
    text(p.name+'  ·  '+p.style,x-86,263,17,P.gold,'left',299);
    text(chosen?'SELECTED':'TAKE THIS LINE',x-86,303,15,chosen?P.mint:P.soft,'left',260);
  }
  const list=mementos(u.s);
  list.forEach((id,i)=>{
    const x=640+(i-(list.length-1)/2)*169;
    const active=id===u.guest;
    const hot=hit(u,'guest:'+id,x-65,366,130,185,ticket(id).name);
    card(id,x,460-(active?8:0),122,0,hot||active?P.gold:null);
  });
  const guest=ticket(u.guest);
  text(guest.name+' starts in your hand.  +2 for matching '+suits[guest.suit].name+' with two or more cars.',640,573,21,P.cream,'center',1080);
  button(u,'travel','BOARD TRAIN',444,612,392,68,'gold');
  tool(u,'back','Back',192,627,120);
}

export function arrival(u,t) {
  if(u.page!=='home')return results(u,t);
  c.drawImage(art.farewell,0,0,1280,720);
  rect(0,0,736,720,grad(0,720,'#03131ef2','#071b24e8','#050e13fc'));
  text('HOME',370,108,101,P.gold,'center',675,'serif',900,3);
  text('Pip hangs up the cap. At last, a ticket with no return.',370,211,26,P.cream,'center',675,'italic',600);
  ruleLine(108,258,519);
  u.run.path.forEach((id,i)=>{
    const x=119+i*123;
    cameo(id+1,x,345,46);
    text(crewBook[id].name,x,418,19,P.cream);
    text(u.run.totals[i].join(' – '),x,454,19,P.gold);
  });
  text('Five stations  ·  '+u.run.totals.reduce((a,b)=>a+b[0],0)+' fare  ·  '+u.book.seen.length+' passengers met',370,532,23,P.mint,'center',670);
  button(u,'title','RETURN TO TITLE',165,597,408,71,'gold');
  embers(t,58,true);
}
