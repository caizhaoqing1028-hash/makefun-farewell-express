import {c,art,colors as P,grad,rect,disc,line,text,glint,shade,cameo,ruleLine} from './ink.js';
import {button,toggleAudio,tool} from './controls.js';
import {embers} from '../fx/dealFlipSnap.js';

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
  button(u,'start',u.saved?'CONTINUE JOURNEY':'START JOURNEY',116,415,424,69,'gold','ENTER');
  button(u,'rules','HOW TO PLAY',116,500,206,46);
  button(u,'quick','QUICK DUEL',334,500,206,46);
  if(u.saved)tool(u,'fresh','New journey',245,553,166);
  const bottom=642;
  const cleared=u.saved?.leg||0;
  line([[100,bottom],[588,bottom]],'#d8a55a',3);
  for(let i=0;i<5;i++){
    const px=100+i*122;
    if(i<4)glint(px+61,bottom,7);
    const foe=u.saved?.path[i]??[0,1,3,5,7][i];
    cameo(foe+1,px,bottom,i===cleared?32:26,i<cleared?P.mint:i===cleared?P.gold:'#ba9363');
    text(i<cleared?'HOME':i===4?'DAWN':'STOP '+(i+1),px,690,13,i<cleared?P.mint:P.cream,'center',112,'sans',700,1);
  }
  button(u,'album','PASSENGERS   '+u.book.seen.length+' / 36',932,641,297,50);
  button(u,'mail','LETTERS   '+u.book.letters.length+' / 18',697,641,217,50);
  toggleAudio(u,1232,46);
  text('8 conductors  ·  5 stops  ·  '+u.book.runs+' journeys home',971,617,18,P.cream,'center',468);
}
