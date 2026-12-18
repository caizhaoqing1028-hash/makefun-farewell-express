import {c,art,colors as P,grad,rect,line,disc,text,glint,pip,shade,shine,plaque} from './ink.js';
import {carX,carY,carW,wheel,fanX,fanY,dragArrow,switchFlight,smooth,mix,clamp} from '../fx/dealFlipSnap.js';
import {card} from '../cards/paintTickets.js';
import {ticket} from '../cards/passengers.js';
import {hit} from './controls.js';
import {keys} from '../rules/stageUndo.js';
import {partner} from '../data/letters.js';

export function engines(t,roll=0) {
  const atlas=art.engines;
  line([[0,385],[1280,385]],'#0c1015',10);
  line([[0,381],[1280,381]],'#ffcb7a',3);
  line([[0,388],[1280,388]],'#ae7340',2);
  line([[140,352],[1140,352]],'#160f10',12);
  line([[140,350],[1140,350]],'#cf8f4e',4);
  for (const right of [false,true]) {
    c.save();
    if(right){c.translate(1280,0);c.scale(-1,1);}
    const accent=right?P.red:P.mint;
    for(let i=0;i<12;i++){
      const age=((t/3400)+i*.087)%1;
      const x=41+Math.sin(age*5)*28+age*118+Math.sin(i*3)*10;
      const y=284-age*135;
      disc(x,y,6+age*25,'rgba(187,214,226,'+(.19*(1-age))+')');
    }
    shine(30,326,93,right?'#ff2a0bba':'#ffe075bb');
    c.drawImage(atlas,0,right?599:0,1312,593,-6-roll*80,269,222,113);
    glint(13-roll*80,321,11+Math.sin(t/450)*2,accent);
    c.restore();
  }
  for(let i=0;i<6;i++){
    const x=carX(i);
    rect(x-68,344,136,17,grad(344,17,'#ae7a39','#30201a','#0d1921'),3,'#e0ae5f',1);
    for(const side of [-1,1]){
      wheel(x+side*42,367,13,roll*12);
      disc(x+side*59,353,2,'#ffcb70');
    }
    line([[x-42,367],[x+42,367]],'#b77239',4);
    line([[x-41,366],[x+41,366]],'#ffd498',1);
  }
}

function wire(first,last,y,tone,clock,dashed=false) {
  const l=Math.min(first,last),r=Math.max(first,last);
  c.save();
  if(dashed){c.setLineDash([6,7]);c.lineDashOffset=clock*.023;}
  line([[l,y+14],[l,y],[r,y],[r,y+14]],'#071419',7);
  line([[l,y+14],[l,y],[r,y],[r,y+14]],tone,3);
  c.restore();
}

function signal(x,y,caption,color,w) {
  plaque(x-w/2,y-16,w,32,'#071c24',color,8);
  text(caption,x,y,18,color,'center',w-16);
}

export function railRoutes(u,b,threat,t) {
  const f=b.f;
  const risk=f?.rival||threat;
  const mine=f?.you;
  const lost=f?.saved>0;
  const diff=f?.saved;
  const leftCount=mine?.taken.length||0;
  const rightCount=risk.taken.length;
  if (leftCount) {
    wire(carX(0)-56,carX(leftCount-1)+56,166,P.mint,t);
    const x=Math.max(316,(carX(0)+carX(leftCount-1))/2);
    signal(x,158,(mine.express?'EXPRESS':'YOU')+'  +'+mine.points,P.mint,mine.express?184:135);
  } else {
    text('YOUR END   →',330,155,18,P.mint,'center',233,'sans',700,1.2);
  }
  if(lost){
    const old=carX(6-threat.taken.length);
    wire(old-57,carX(5)+59,176,'#f78776',t,true);
  }
  wire(carX(6-rightCount)-55,carX(5)+57,166,P.red,t);
  const rName=u.profile.name.toUpperCase();
  const cap=(f?.diverted?'REROUTE':rName)+'  +'+(diff?threat.points+' → +':'')+risk.points;
  const rightX=Math.min(962,(carX(6-rightCount)+carX(5))/2);
  signal(rightX,158,cap,P.red,diff?218:160);
  const lead=u.s.points[0]-u.s.points[1];
  if(f && lead<0 && lead+f.margin>0) {
    const edge=Math.max(316,(carX(0)+carX(leftCount-1))/2)+(mine.express?92:67);
    const bound=rightX-(diff?109:80);
    if(bound-edge>=174){
      const x=(edge+bound)/2;
      c.save();
      shade('#ffac3077',9,0);
      plaque(x-79,136,158,35,grad(136,35,'#fff3b9','#ffc353'),P.gold,13);
      c.shadowColor='transparent';
      text('TAKE THE LEAD',x,154,18,'#2f1707','center',139,'sans',900,.5);
      c.restore();
    }
  } else if((!f && rightCount<4) || (leftCount<=3 && rightCount<=3 && leftCount+rightCount<6)) {
    text('◆',640,163,15,P.gold);
  }
}

export function coaches(u,b,threat,t) {
  const f=b.f;
  const hover=b.swapping;
  const jump=u.swap&&t-u.swap.start<300;
  const rail=f?.rail||b.rail;
  for(let i=0;i<6;i++){
    const x=carX(i);
    const isStop=b.targets.includes(i);
    const mine=i<(f?.you.taken.length||0);
    const danger=i>=6-(f?.rival||threat).taken.length;
    const safe=!danger && threat.taken.includes(u.s.rail[i]) && f?.saved>0;
    const over=hit(u,'car:'+i,x-67,180,134,193,'Car '+(i+1)+' '+ticket(b.rail[i]).name+(isStop?' · Enter to swap':''));
    const tag=hover&&b.at===i;
    const bright=isStop||tag?P.gold:mine?P.mint:danger?P.red:null;
    if (!jump||i!==u.swap.at) {
      if(tag)card(b.rail[i],x,carY,carW,0,P.brass);
      if(!tag||!u.drag)card(rail[i],x,carY+(tag?-7:0),carW,0,bright);
    }
    if(over && !isStop)rect(x-65,carY-89,130,178,null,11,'#fff3bb',2);
    const buddy=partner(rail[i]);
    const reunion=!u.s.aboard.includes(rail[i]) &&
      (u.s.aboard.includes(buddy) || (mine&&f.you.taken.includes(buddy)));
    const extra=mine&&f.you.express&&f.you.taken.at(-1)===rail[i];
    const stop=mine&&f.you.matched&&f.you.stop===rail[i];
    if(isStop||f?.trade?.at===i||safe||reunion||extra||stop) {
      const points='+'+ticket(rail[i]).rank+' ';
      const word=tag?'SWAP':u.trade?.at===i?'SWAPPED':isStop?'SWAP  '+keys[i]:
        extra?points+'EXTRA':stop?points+'STOP':safe?'SAVED':(mine?points:'')+'LETTER';
      const ink=(safe||stop||extra)&&!isStop&&u.trade?.at!==i?P.mint:P.gold;
      plaque(x-48,352,96,23,ink,'#36200c',5);
      text(word,x,364,15,P.ink,'center',88);
    } else if (mine||danger) {
      disc(x,363,11,P.ink,bright,1);
      text('+'+ticket(rail[i]).rank,x,363,14,bright);
    }
  }
  if(jump) {
    const {at,i,start}=u.swap;
    const seat={x:carX(at),y:carY},home={x:fanX(i),y:fanY(i)-7};
    switchFlight(u.s.hand[i],home,seat,t-start,true);
    switchFlight(u.s.rail[at],seat,home,t-start,false);
  }
}

export function dragTicket(u,b,t) {
  if(!u.drag)return;
  const {x,y,i,id}=u.drag;
  const start={x:fanX(i),y:fanY(i)};
  const aimed=b.swapping?b.at:(b.f?.you.taken.length||1)-1;
  const aim={x:carX(aimed),y:carY+67};
  const hue=b.swapping?P.gold:P.mint;
  const lift=clamp((510-y)/142);
  // Once snapped to a switch, leave the exchanged card in the player's slot.
  // The travelling ticket follows a rail outside the forecast text.
  const direction=aimed<3?-1:1;
  const parked=b.swapping?carX(aimed)+direction*14:Math.min(1165,Math.max(115,x));
  const cx=mix(x,parked,lift);
  const cy=mix(Math.max(446,Math.min(620,y)),b.swapping?carY-1:Math.max(244,y),lift);
  c.save();
  const near=aimed<3?247:1032;
  const tail=b.swapping?{x:carX(aimed),y:378}:aim;
  const path=[[start.x,start.y-76],[start.x,497],[near,497],[near,394],[tail.x,394],[tail.x,tail.y]];
  line(path,'#021115dd',7);
  c.setLineDash([9,8]);c.lineDashOffset=-t/30;
  line(path,hue,3.5);
  c.setLineDash([]);
  if(b.swapping){
    card(b.f.play,start.x,start.y,125,0,P.mint);
    disc(near,394,7,hue,'#031419',2);
    line([[tail.x-8,386],[tail.x,378],[tail.x+8,386]],hue,4);
  } else {
    disc(start.x,start.y,8,hue,'#051019',4);
    dragArrow({x:cx,y:cy},aim,hue,t);
  }
  c.restore();
  card(id,cx,cy,117+lift*2,direction*(b.swapping ? .115 : .156),hue);
}

export function departMotion(u,t) {
  const {start,f,after}=u.anim;
  const age=t-start, depart=smooth((age-130)/530);
  const line=f.rail;
  if(age<760) {
    for(const [i,id] of line.entries()){
      const left=f.you.taken.includes(id),right=f.rival.taken.includes(id);
      const dx=left?-960:right?960:0;
      const first=(left&&f.lead==='you')||(right&&f.lead==='rival');
      const roll=smooth((age-(first?60:190)-22*(left?i:5-i))/465);
      const y=carY-(dx?Math.sin(roll*Math.PI)*16:0);
      card(id,carX(i)+dx*roll,y,carW,0,left?P.mint:right?P.red:null);
    }
    const rise=smooth(age/580);
    card(f.play,mix(fanX(f.hand.indexOf(f.play)),carX(0),rise),mix(560,carY,rise),125,-.1*(1-rise),P.mint);
    card(f.reply,mix(f.diverted?477:553,carX(5),rise),mix(65,carY,rise),72+52*rise,0,P.red);
  } else if(!after.result) {
    const turn=smooth((age-760)/630);
    const phase=Math.PI*turn;
    const positions=after.log.at(-1).beforeTurn.map((id,i)=>{
      const d=i-2.5;
      const py=Math.sin(phase)*d*48;
      return {id,x:640+Math.cos(phase)*d*145,y:carY+py,scale:1+py/500};
    });
    positions.sort((a,b)=>a.y-b.y);
    for (const p of positions) {
      c.save();c.translate(p.x,p.y);
      c.scale(.14+.86*Math.abs(Math.cos(phase)),1);
      const tint=p.id===f.play?P.red:p.id===f.reply?P.mint:null;
      card(Math.abs(turn-.5)<.24?null:p.id,0,0,carW*p.scale,Math.sin(phase)*.13,tint);
      c.restore();
    }
    signal(640,444,'TRAIN TURNS    ·    GET '+ticket(f.reply).rank+'    /    GIVE '+ticket(f.play).rank,P.gold,464);
  }
  if(age<950||after.result) {
    const s=Math.sin(Math.min(1,age/250)*Math.PI/2);
    c.save();c.translate(640,261-15*depart);c.scale(s,s);
    shade('#000c',18,6);plaque(-249,-48,498,96,'#081b23f5',P.gold,21);
    c.shadowColor='transparent';
    text(f.you.express?'EXPRESS!':f.saved>0?'INTERCEPT!':f.you.run?'STRAIGHT!':f.you.pair?'PAIR!':'ALL ABOARD',0,-19,26,P.gold,'center',455,'serif');
    text('YOU  +'+f.you.points,-117,18,30,P.mint);
    text(u.profile.name.toUpperCase()+'  +'+f.rival.points,110,18,30,P.red,'center',224);
    c.restore();
  }
}
