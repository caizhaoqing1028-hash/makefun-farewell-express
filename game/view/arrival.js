import {c,colors as P,art,text,grad,rect,line,plaque,glint,ruleLine,cameo,disc,shade} from './ink.js';
import {card} from '../cards/paintTickets.js';
import {crewBook,destinations,terminus,stopCount} from '../data/conductors.js';
import {ticket,suits,label} from '../cards/passengers.js';
import {clamp,smooth,embers} from '../fx/dealFlipSnap.js';
import {button,hit,tool} from './controls.js';
import {mementos} from '../data/journey.js';
import {heading} from './ledger.js';

function closingLine(f,side) {
  const p=f[side];
  return ticket(p.id).name+(p.express?' · Express':p.pair?' · Pair':p.run?' · Run':f.diverted&&side==='rival'?' · Detour':' · '+p.taken.length+' car'+(p.taken.length===1?'':'s'))+
    '  +'+p.points;
}

function results(u,t) {
  const {s,run,profile}=u;
  const won=s.result==='win',draw=s.result==='draw';
  const final=won&&terminus(run);
  const time=(t-u.endAt)/1000;
  const last=s.log.at(-1);
  const accent=won?P.gold:draw?P.cream:P.red;
  c.drawImage(won?art.homecoming:art.lastlight,0,0,1280,720);
  if(won){
    const g=c.createLinearGradient(0,0,1280,0);
    g.addColorStop(0,'#040f1355');g.addColorStop(.335,'#031923e3');g.addColorStop(.557,'#03131600');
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
    const g=c.createLinearGradient(0,0,900,0);
    g.addColorStop(0,'#270b1aaf');g.addColorStop(.53,'#120b1899');g.addColorStop(.92,'#27071300');
    rect(0,0,900,720,g);
    for(let i=0;i<125;i++){
      const y=(time*565+i*233)%777;
      const x=(i*193-y*.21+1440)%1300;
      line([[x,y],[x-4,y+20]],'#abd8ef39',1.1);
    }
    last.rail.forEach((id,i)=>{
      const x=74+104*i;
      const taken=last.rival.taken.includes(id);
      card(id,x,362,89,0,taken?P.red:last.you.taken.includes(id)?P.mint:null);
    });
  }
  const mid=won?315:334;
  const sub=won?(final?'The sun is up. Your own name fades from the last ticket.':
    'The lanterns of '+profile.station+' burn again.'):
    draw?'An even fare. The station calls for another duel.':
    profile.name+' has taken the last light of '+profile.station+'.';
  text(profile.station.toUpperCase()+'   •   '+(run.quick?'QUICK DUEL':'STOP '+(run.leg+1)+' / '+stopCount(run)),mid,56,18,P.cream,'center',580,'sans',700,3);
  c.save();c.translate(mid,132);
  const size=.82+.18*smooth(time/.49)+.04*Math.sin(Math.PI*clamp(time/.45));
  c.scale(size,size);
  const title=won?'VICTORY':draw?'DRAW':'DEFEAT';
  text(title,0,6,112,'#331013','center',620,'serif',900,2.5);
  text(title,0,0,112,grad(-55,110,P.cream,accent,won?'#cf6320':'#cb222c'),'center',620,'serif',900,2.5);
  c.restore();
  text(sub,mid,212,23,P.cream,'center',617,'italic',600);
  const dy=won?280:260;
  if(!won)line([[72,440],[594,440]],P.brass,1);
  for(let i=0;i<2;i++){
    const cx=mid+(i?1:-1)*150;
    const team=i?P.red:P.mint;
    c.save();
    shade('#03111bd9',8,3);
    text(i?profile.name.toUpperCase():'YOU',cx-63,dy,30,team,'center',118);
    text(s.points[i],cx+65,dy-1,won?78:69,P.cream,'center',123,'sans',900);
    c.restore();
  }
  glint(mid,dy,17,accent);
  if(won){
    const best=s.log.reduce((a,b)=>a.margin>b.margin?a:b);
    const ids=best.you.taken;
    ids.forEach((id,i)=>{
      const d=i-(ids.length-1)/2;
      card(id,mid+d*101,411+5*d*d,94,d*.092,P.gold);
    });
    text('Hand '+(s.log.indexOf(best)+1)+'   ·   '+closingLine(best,'you')+'   vs   +'+best.rival.points,mid,512,27,P.gold,'center',566);
    text(final?'All '+stopCount(run)+' stations shine. A new line awaits.':'Brought home   ·   '+ids.map(id=>ticket(id).name).join(', '),
      mid,546,18,P.cream,'center',535);
  } else {
    text('LAST TRAIN     '+profile.name.toUpperCase()+'  +'+last.rival.points+'    /    YOU  +'+last.you.points,mid,463,18,P.cream,'center',578);
    const swing=s.log.reduce((a,b)=>a.margin<=b.margin?a:b);
    text('Hand '+(s.log.indexOf(swing)+1)+'   ·   '+profile.name+' played '+closingLine(swing,'rival'),mid,503,27,accent,'center',594);
    const fix=swing.lesson;
    const tip=fix?fix.move+'   ·   gain '+fix.gain+' more':
      label(swing.reply)+' took '+swing.rival.taken.map(id=>ticket(id).name).join(', ')+'    /    '+swing.margin+' net';
    text(tip,mid,541,20,fix?P.mint:P.cream,'center',580);
  }
  const go=won?(final?'JOURNEY HOME':run.quick?'NEW DUEL':'NEXT STATION'):draw?'REMATCH':'RETRY';
  button(u,won?(final?'home':run.quick?'quick':'route'):'retry',go,mid-193,578,386,65,'gold');
  tool(u,'log','View log',mid-221,659,125);
  tool(u,'mail','Letters  '+s.log.flatMap(f=>f.mail).length,mid-83,659,160);
  tool(u,'title','Title',mid+91,659,126);
}

export function crossroads(u,t) {
  c.drawImage(art.valley,0,0,1280,720);
  rect(0,0,1280,720,'#041117bf');
  embers(t,43,true);
  const options=destinations(u.run);
  const fork=options.length>1;
  heading(u.run.grand?'Grand Line    ·    '+(u.run.leg+2)+' / 12':'The next station',
    !fork?'Pick a passenger for the next duel.':u.run.grand?
    'Visit both stations. Choose the first and bring one passenger along.':
    'Choose a destination and one passenger to ride with you.');
  for(const [i,id] of options.entries()){
    const x=640+(i-(options.length-1)/2)*505;
    const chosen=u.nextFoe===id,p=crewBook[id];
    const hot=hit(u,'route:'+id,x-234,196,468,143,p.station);
    plaque(x-234,196,468,143,chosen?'#11403f':'#07181f',hot||chosen?P.gold:P.brass,16);
    cameo(id+1,x-161,267,52,chosen?P.mint:P.gold);
    text(p.station,x-86,227,26,P.cream,'left',304,'serif');
    text(p.name+'  ·  '+p.style,x-86,263,17,P.gold,'left',299);
    text(u.run.grand&&fork?(chosen?'FIRST STOP':'THEN'):(chosen?'SELECTED':'TAKE THIS LINE'),x-86,303,15,chosen?P.mint:P.soft,'left',260);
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
  const glow=c.createLinearGradient(0,0,907,0);
  glow.addColorStop(0,'#03131ef2');glow.addColorStop(.6,'#071b24e8');glow.addColorStop(1,'#050e1300');
  rect(0,0,907,720,glow);
  text('HOME',370,108,101,P.gold,'center',675,'serif',900,3);
  text('Pip hangs up the cap. At last, a ticket with no return.',370,211,26,P.cream,'center',675,'italic',600);
  ruleLine(108,258,519);
  u.run.path.forEach((id,i)=>{
    const grand=u.run.grand;
    const x=grand?91+(i%6)*108:119+i*123;
    const y=grand?309+121*Math.floor(i/6):345;
    cameo(id+1,x,y,grand?29:46);
    text(crewBook[id].name,x,y+(grand?45:73),grand?16:19,P.cream);
    text(u.run.totals[i].join(' – '),x,y+(grand?66:109),grand?16:19,P.gold);
  });
  text(stopCount(u.run)+' stations  ·  '+u.run.totals.reduce((a,b)=>a+b[0],0)+' fare  ·  '+u.book.seen.length+' passengers met',370,544,23,P.mint,'center',670);
  button(u,'title','RETURN TO TITLE',165,597,408,71,'gold');
  embers(t,58,true);
}
