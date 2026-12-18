import {c,art,colors as P,grad,rect,disc,line,text,glint,shade,cameo,ruleLine} from './ink.js';
import {button,toggleAudio,tool} from './controls.js';
import {embers} from '../fx/dealFlipSnap.js';
import {grandLine} from '../data/conductors.js';

function word(str,x,y,size,w,face,tracking) {
  c.save();
  shade('#000d',10,6);
  text(str,x,y+6,size,'#230e08','center',w,'serif',900,tracking);
  c.shadowColor='transparent';
  text(str,x,y+4,size,'#904722','center',w,'serif',900,tracking);
  text(str,x,y+1,size,'#ffe9a8','center',w,'serif',900,tracking);
  text(str,x,y-1,size,face,'center',w,'serif',900,tracking);
  c.restore();
}

export function title(u,t) {
  c.drawImage(art.farewell,0,0,1280,720);
  rect(0,542,1280,178,grad(542,178,'#05181c00','#02101388','#030c11fa'));
  embers(t,38,true);
  for(let i=0;i<4;i++){
    const x=[[931,319],[773,533],[1042,211],[629,402]][i];
    glint(...x,6+4*Math.sin(t/390+i),P.cream);
  }
  const x=328;
  ruleLine(74,49,508);
  text('T H E   L A S T   T R A I N   H O M E',x,79,17,P.gold,'center',480);
  word('FAREWELL',x,147,98,565,grad(96,95,'#fffcdd','#ffe5aa','#efc07a'),1);
  word('EXPRESS',x,234,106,535,grad(200,82,'#ffe8a4','#ffbb43','#d9661e'),5);
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      const dx=side*(30+5*i);
      line([[x+dx,297+i*5],[x+side*(205-i*40),297+i*5]],P.brass,2);
    }
  }
  glint(x,301,20,P.gold);
  text('Take the lost souls home before dawn.',x,344,24,P.cream,'center',559,'italic',500);
  text('Every ticket you play returns on their side.',x,376,22,'#8ce7d3','center',566,'serif',600);
  button(u,'start',u.saved?'CONTINUE':'START',85,410,229,72,'gold',u.saved?'STOP '+(u.saved.leg+1)+' / 5':'5 STOPS   ·   ENTER');
  button(u,'grand',u.grandSave?'RESUME':'GRAND LINE',331,410,240,72,'plain',u.grandSave?'STOP '+(u.grandSave.leg+1)+' / 12':'12 STOPS');
  button(u,'rules','HOW TO PLAY',85,497,229,49);
  button(u,'quick','QUICK DUEL',331,497,240,49);
  if(u.saved)tool(u,'fresh','New 5-stop journey',101,556,196);
  if(u.grandSave)tool(u,'fresh:grand','New Grand Line',354,556,196);
  const bottom=656;
  const path=u.grandSave?.path||[];
  rect(0,591,1280,129,grad(591,129,'#02101700','#021017da','#021017fb'));
  line([[58,bottom],[828,bottom]],'#d8a55a',3);
  for(let i=0;i<grandLine.length;i++){
    const px=58+i*70;
    const foe=grandLine[i];
    const met=u.book.met.includes(foe);
    const current=foe===path.at(-1);
    cameo(foe+1,px,bottom,current?31:26,path.includes(foe)?P.mint:met?P.gold:'#ba9363');
    if(current)glint(px,612,10);
  }
  text('12 CONDUCTORS    •    36 ILLUSTRATED TICKETS    •    18 LETTERS HOME',443,702,16,P.cream,'center',824,'sans',750,1.5);
  button(u,'album','PASSENGERS   '+u.book.seen.length+' / 36',898,605,334,45);
  button(u,'mail','LETTERS   '+u.book.letters.length+' / 18',898,660,334,45);
  toggleAudio(u,1232,46);
}
