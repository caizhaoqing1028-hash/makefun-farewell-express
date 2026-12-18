import {ticket,suits} from './passengers.js';
import {c,onPlate,rect,grad,line,disc,glint,text,pip,portrait,shade} from '../view/ink.js';

const cache=new Map();
const back=new Path2D('M0 -54 L37 0 0 54 -37 0Z');

function paintBack() {
  rect(-65,-90,130,180,grad(-90,180,'#932d30','#4c1122','#230e1a'),10,'#ffce7d',3);
  rect(-59,-84,118,168,null,7,'#edb35c',1.8);
  for(let y=-72;y<76;y+=16) for(let x=-49;x<56;x+=14) {
    glint(x,y,3,'#ffc88475');
  }
  c.fillStyle='#411821';c.fill(back);c.lineWidth=3;c.strokeStyle='#fdc879';c.stroke(back);
  disc(0,0,25,'#5f1926','#feedad',2);
  glint(0,0,24,'#ffdb87');
  glint(0,-67,10);glint(0,67,10);
}

function printTicket(id) {
  const {rank,name,suit}=ticket(id);
  const tone=suits[suit];
  rect(-65,-90,130,180,grad(-90,180,'#fff8d9',tone.pale,'#ecc68b'),9.5,'#472715',2);
  rect(-60,-85,120,170,null,6,tone.ink,1.5);
  rect(-56,-81,112,30,tone.pale,4);
  c.save();
  rect(-56,-46,112,105,null,5);
  c.clip();
  portrait(tone.name.toLowerCase(),rank-1,-56,-49,112,112);
  c.restore();
  rect(-56,-46,112,105,null,5,tone.ink,1.4);
  text(rank,-36,-64,43,tone.ink,'center',40,'serif',900);
  pip(suit,34,-65,15.6,tone.ink);
  line([[-6,-65],[6,-65]],tone.ink+'99',1.5);
  glint(0,-65,5,tone.ink);
  rect(-56,61,112,20,tone.ink,3);
  text(name.toUpperCase(),0,71,14.4,'#fff4d1','center',104,'sans',700,.8);
  for(const sign of [-1,1]) {
    disc(sign*61,57,2.1,'#704829');
    disc(sign*61,-47,2.1,'#704829');
  }
}

function plate(id) {
  if (!cache.has(id)) {
    const surface=document.createElement('canvas');
    surface.width=402;surface.height=552;
    // A tiny set of print plates avoids redrawing all the type every frame.
    const p=surface.getContext('2d');
    p.translate(201,276);p.scale(3,3);
    p.imageSmoothingQuality='high';
    onPlate(p,()=>id?printTicket(id):paintBack());
    cache.set(id,surface);
  }
  return cache.get(id);
}

export function card(id,x,y,w=130,angle=0,light=null,shadow=true) {
  const img=plate(id);
  c.save();c.translate(x,y);c.rotate(angle);c.scale(w/130,w/130);
  if (light) {
    c.save();shade(light,16,0);rect(-68,-93,136,186,light,12);c.restore();
  } else if (shadow) shade('#000c',7,5);
  c.drawImage(img,-67,-92,134,184);
  c.restore();
}
