import {c,colors as P,grad,rect,plaque,disc,shade,text,line,glint} from './ink.js';

export function hit(u,key,x,y,w,h,label,enabled=true) {
  if(enabled)u.targets.push({key,x,y,w,h,label});
  return (u.focus===key||u.hover===key)&&enabled;
}

export function button(u,key,label,x,y,w,h,style='plain',shortcut='') {
  const on=style!=='off'&&style!=='signal';
  const hot=hit(u,key,x,y,w,h,label,on);
  const bright=style==='gold'||style==='signal'||hot;
  const fg=bright?'#261906':on?P.cream:'#789090';
  const edge=bright?'#ffe59d':on?'#c59550':'#567073';
  c.save();c.translate(0,hot?-2:0);
  shade('#000b',8,5);
  plaque(x,y+3,w,h,'#422316','#392514',Math.min(11,h*.23));
  c.shadowColor='transparent';
  const fill=bright?grad(y,h,hot?'#fff6bd':'#ffe49c','#ffc554','#e59a34'):
    grad(y,h,'#183941','#081c24','#0b242b');
  plaque(x,y,w,h,fill,edge,Math.min(11,h*.23));
  rect(x+5,y+5,w-10,h-10,null,5,bright?'#8c4a17':'#a28d5b65',1.1);
  if(w>185) for(const px of [x+13,x+w-13])disc(px,y+h/2,2.5,bright?'#6f3e13':P.brass);
  const size=h>54?25:h>42?19:15;
  text(label,x+w/2,y+h/2-(shortcut?7:0),size,fg,'center',w-(w>185?35:18),
    h>54?'serif':'sans',800,h>42?.85:.4);
  if(shortcut)text(shortcut,x+w/2,y+h/2+15,12,fg,'center',w-20,'sans',650,.8);
  c.restore();
}

export function tool(u,key,label,x,y,w,enabled=true) {
  const hot=hit(u,key,x,y,w,34,label,enabled);
  rect(x,y,w,34,hot?'#ffcf71':'#06171de8',6,hot?P.gold:enabled?'#b39969':'#425258',1);
  text(label,x+w/2,y+17,15,hot?P.ink:enabled?P.cream:'#839298','center',w-12);
}

export function toggleAudio(u,x,y) {
  const hot=hit(u,'mute',x-20,y-19,40,38,u.muted?'Enable sound':'Mute sound');
  const color=hot?P.gold:P.cream;
  disc(x,y,18,'#071b22ed',hot?P.gold:P.brass,1.5);
  c.save();c.translate(x,y);
  c.fillStyle=color;c.fill(new Path2D('M-11 -4 H-7 L-1 -10 V10 L-7 4 H-11Z'));
  if(u.muted){
    line([[4,-4],[11,4]],color,2);line([[11,-4],[4,4]],color,2);
  }else for(const r of [5,10]){
    c.beginPath();c.arc(0,0,r,-.88,.88);c.strokeStyle=color;c.lineWidth=2;c.stroke();
  }
  c.restore();
}

export function focusRing(u) {
  const target=u.targets.find(t=>t.key===u.focus);
  if(!target)return;
  const {x,y,w,h}=target;
  c.save();c.setLineDash([5,5]);
  rect(x-4,y-4,w+8,h+8,null,8,'#ffffff',2);
  c.restore();glint(x,y,8);
}
