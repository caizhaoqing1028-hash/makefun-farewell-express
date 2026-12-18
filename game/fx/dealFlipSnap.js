import {c,line,disc,glint,colors} from '../view/ink.js';
import {card} from '../cards/paintTickets.js';

export const clamp = (x,a=0,b=1)=>Math.max(a,Math.min(x,b));
export const dealTime = {full:660,returnOffset:380};
export const smooth = x=>clamp(x)**2*(3-2*clamp(x));
export const mix = (a,b,t)=>a+(b-a)*t;
export const carX = i=>277.5+145*i;
export const carY = 269;
export const carW = 123;
export const fanX = i=>640+(i-2)*143;
export const fanY = i=>587+1.8*(i-2)**2;
export const fanAngle = i=>(i-2)*.045;

export function deal(id,i,ms,active=false,glow=null) {
  const t=clamp((ms-i*68)/335);
  if(!t)return;
  const sweep=1-(1-t)**3;
  const w=active?137:132;
  const turn=Math.cos(Math.PI*smooth((t-.12)/.78));
  const bounce=Math.sin(t*4.7)*Math.sin(t*Math.PI)*9;
  c.save();
  c.translate(mix(1180,fanX(i),sweep),mix(720,fanY(i)-(active?7:0),sweep)-bounce);
  c.scale(Math.max(.02,Math.abs(turn)),1);
  card(turn>0?null:id,0,0,w,fanAngle(i)+(1-t)*.44,glow);
  c.restore();
}

export function switchFlight(id,from,to,ms,up) {
  const t=clamp(ms/300),a=smooth(t);
  const bulge=Math.sin(Math.PI*t)*(up?1:-1);
  card(id,mix(from.x,to.x,a)+bulge*53,mix(from.y,to.y,a)-Math.abs(bulge)*18,
    128+Math.abs(bulge)*9,bulge*.17,colors.gold);
}

export function dragArrow(from,to,color,clock) {
  c.save();
  const mid=(to.x+from.x)*.5;
  const curve=()=>{
    c.beginPath();c.moveTo(from.x,from.y);
    c.bezierCurveTo(mid,from.y-60,to.x,to.y+75,to.x,to.y);
    c.stroke();
  };
  c.lineCap='round';c.strokeStyle='#061318bc';c.lineWidth=9;curve();
  c.setLineDash([12,10]);c.lineDashOffset=-clock/32;
  c.strokeStyle=color;c.lineWidth=4;curve();c.setLineDash([]);
  line([[to.x-8,to.y+9],[to.x,to.y],[to.x+8,to.y+9]],color,5);
  c.restore();
}

export function wheel(x,y,r,theta) {
  c.save();c.translate(x,y);c.rotate(theta);
  disc(0,0,r,'#04151f','#d59846',2);
  for(let i=0;i<4;i++){
    c.rotate(Math.PI/4);line([[0,-r+2],[0,r-2]],'#986638',2.5);
  }
  disc(0,0,4,colors.gold,'#32241a',1.3);
  c.restore();
}

export function embers(t,amount=22,wide=false) {
  c.save();
  for(let i=0;i<amount;i++) {
    const p=(i*.5335+t/(4800+(i%13)*510))%1;
    const x=(i*347+Math.sin(t/1800+i)*20+1280)%1280;
    const y=(wide?735:454)-p*(wide?760:406);
    c.globalAlpha=(.55+.3*Math.cos(i+t/350))*Math.sin(p*Math.PI);
    glint(x,y,1.7+i%5, i%3?colors.gold:colors.mint);
  }
  c.restore();
}
