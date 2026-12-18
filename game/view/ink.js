import {suits} from '../cards/passengers.js';

export const W=1280, H=720;
export const colors = {cream:'#fff1c7',gold:'#ffca63',ink:'#081d24',dark:'#041219',
  mint:'#6bffcc',red:'#ff806e',soft:'#c2d5cf',brass:'#b08a4e'};
export const canvas=document.getElementById('table');
export let c=canvas.getContext('2d',{alpha:false});
export const art={};

export function onPlate(target,paint) {
  const previous=c;
  c=target;
  try { paint(); } finally { c=previous; }
}

export async function lightLamps() {
  await Promise.all(['farewell','conductors','nightcrew','sun','moon','leaf','bell','valley','engines','homecoming','lastlight'].map(async name=>{
    const img=new Image();
    img.src='art/'+name+'.webp';
    await img.decode();
    art[name]=img;
  }));
}

export function resize() {
  const dpr=Math.min(2,Math.max(1,window.devicePixelRatio*canvas.clientWidth/W));
  canvas.width=Math.round(W*dpr);
  canvas.height=Math.round(H*dpr);
  c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  c.imageSmoothingQuality='high';
}

export function grad(y,h,...colors) {
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
  return g;
}

export function rect(x,y,w,h,fill,r=0,edge=null,width=1) {
  c.beginPath();
  c.roundRect(x,y,w,h,r);
  if(fill){c.fillStyle=fill;c.fill();}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke();}
}

export function line(points,color,width=1) {
  c.beginPath();
  points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  c.lineJoin='round';
  c.lineCap='round';
  c.strokeStyle=color;
  c.lineWidth=width;
  c.stroke();
}

export function disc(x,y,r,fill,edge=null,width=1) {
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);
  if(fill){c.fillStyle=fill;c.fill();}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke();}
}

export function text(str,x,y,size,fill=colors.cream,align='center',max=1200,font='sans',weight=700,tracking=0) {
  c.save();
  c.font=(font==='italic'?'italic ':'')+weight+' '+size+'px '+
    (font==='sans'?'Bahnschrift, "Trebuchet MS", Arial, sans-serif':'Georgia, Cambria, serif');
  c.letterSpacing=tracking+'px';
  c.textAlign=align;
  c.textBaseline='middle';
  c.fillStyle=fill;
  c.fillText(String(str),x,y+size*.047,max);
  c.restore();
}

export function glint(x,y,r,fill=colors.gold) {
  c.save();c.translate(x,y);c.scale(r,r);
  c.fillStyle=fill;c.fill(new Path2D('M0 -1 Q.1 -.1 .75 0 Q.1 .1 0 1 Q-.1 .1 -.75 0 Q-.1 -.1 0 -1'));
  c.restore();
}

export function shine(x,y,r,color) {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);
  g.addColorStop(1,'rgba(0,0,0,0)');
  rect(x-r,y-r,r*2,r*2,g);
}

export function shade(col='#000a',size=8,dy=4) {
  c.shadowColor=col;c.shadowBlur=size;c.shadowOffsetY=dy;
}

const symbols={
  M:new Path2D('M.5 -.88 A1 1 0 1 0 .91 .48 A.84 .84 0 0 1 .5 -.88'),
  L:new Path2D('M-.8 .94 L-.96 .78 L-.68 .51 Q-1 -.66 .94 -.96 Q1 .87 -.44 .7 L.53 -.52 Z'),
  B:new Path2D('M-.2 -.75 Q0 -1.23 .2 -.75 C.79 -.58 .46 .11 .89 .38 L.89 .57 H-.89 V.38 C-.46 .11 -.79 -.58 -.2 -.75 M-.3 .72 Q0 1.23 .3 .72 Z')
};

export function pip(s,x,y,r,color=suits[s].bright) {
  c.save();c.translate(x,y);c.scale(r,r);c.fillStyle=color;
  if(s==='S') {
    for(let i=0;i<8;i++){
      c.rotate(Math.PI/4);
      c.beginPath();c.moveTo(-.18,-.66);c.lineTo(0,-1.08);c.lineTo(.18,-.66);c.fill();
    }
    disc(0,0,.55,color);
  } else c.fill(symbols[s]);
  c.restore();
}

export function portrait(sheet,idx,x,y,w,h,inset=4) {
  const n=sheet==='nightcrew'?2:3;
  const img=art[sheet],sw=img.naturalWidth/n,sh=img.naturalHeight/n;
  c.drawImage(img,idx%n*sw+inset,Math.floor(idx/n)*sh+inset,sw-2*inset,sh-2*inset,x,y,w,h);
}

export function cameo(index,x,y,r,color=colors.gold) {
  disc(x,y,r+4,'#07121a',color,1.5);
  c.save();disc(x,y,r,null);c.clip();
  portrait(index<9?'conductors':'nightcrew',index<9?index:index-9,x-r,y-r,2*r,2*r);
  c.restore();
  disc(x,y,r,null,color,2);
}

// Art deco enamel, set into a bevel with clipped corners.
export function plaque(x,y,w,h,fill,stroke=colors.brass,clip=9) {
  c.save();c.translate(x,y);
  const points=[[clip,0],[w-clip,0],[w,clip],[w,h-clip],[w-clip,h],[clip,h],[0,h-clip],[0,clip],[clip,0]];
  line(points,stroke,2.5);
  c.fillStyle=fill;c.fill();c.restore();
}

export function ruleLine(x,y,w,color=colors.brass) {
  line([[x,y],[x+w*.5-12,y]],color,1.4);
  glint(x+w*.5,y,8,color);
  line([[x+w*.5+12,y],[x+w,y]],color,1.4);
}
