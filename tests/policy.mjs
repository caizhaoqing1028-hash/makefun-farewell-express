import {newDuel,depart} from '../game/rules/departure.js';
import {recommend} from '../game/ai/planHint.js';
import {choices} from '../game/rules/planAndPreview.js';
import {ticket} from '../game/cards/passengers.js';
import {crewBook} from '../game/data/conductors.js';
import assert from 'node:assert/strict';

const n = Number(process.argv[2] || 60);
const variants = {normal:{},straight:{noTurn:true},fixed:{noSwitch:true},drift:{randomAI:true},noLetters:{noMail:true}};
const pick = (type,s,opts)=>{
  if (type==='plan') return recommend(s,opts);
  const list = choices(s,opts);
  if (type==='random') return list[((Math.imul(s.seed^s.remaining,2654435769)>>>0)%list.length)];
  const w = f => type==='greedy'?f.you.points:
    type==='lowest'?-ticket(f.play).rank:ticket(f.play).rank;
  return list.reduce((x,y)=>w(y)>w(x)?y:x);
};
function check(s) {
  const all = [...s.rail,...s.hand,...s.crew,...s.pack,...s.spent];
  assert.equal(all.length,36);
  assert.equal(new Set(all).size,36);
  if (!s.result) {
    assert.ok(s.crew.includes(s.order));
    assert.equal(s.rail.length,6);
    assert.equal(s.hand.length,5);
  }
}
for(const [kind,opts] of Object.entries(variants)) {
  if(process.argv[3]&&process.argv[3]!==kind)continue;
  for(const type of ['random','highest','lowest','greedy','plan']) {
    if(kind!=='normal' && !['greedy','plan'].includes(type)) continue;
    let duels=0,delta=0,moves=0,swaps=0,express=0,block=0,miss=0,top=0,low=0,cross=0;
    const wins=[];
    for(const profile of crewBook) {
      let won=0;
      for(let i=0;i<n;i++) {
        let s=newDuel({seed:Math.imul(71+i,1103515245)>>>0,foe:profile.id},opts);
        while(!s.result) {
          check(s);
          const choice=pick(type,s,opts);
          const ranks=choice.hand.map(c=>ticket(c).rank);
          swaps+=Number(!!choice.trade);
          express+=Number(choice.you.express);
          block+=Number(choice.saved>0);
          miss+=Number(!choice.you.matched);
          cross+=Number(choice.you.taken.length===4 || choice.rival.taken.length===4);
          top+=Number(ticket(choice.play).rank===Math.max(...ranks));
          low+=Number(ticket(choice.play).rank===Math.min(...ranks));
          const next=depart(s,choice,opts);
          assert.equal(next.points[0],s.points[0]+choice.you.points);
          assert.equal(next.points[1],s.points[1]+choice.rival.points);
          if(!next.result && !opts.noTurn) {
            assert.equal(next.priorRail[0],choice.reply);
            assert.equal(next.priorRail[5],choice.play);
          }
          s=next;
          moves++;
        }
        check(s);
        delta+=s.points[0]-s.points[1]; duels++;
        won+=Number(s.result==='win');
      }
      wins.push(won);
    }
    const percent=x=>Math.round(x*100/moves);
    console.log(kind,type,Math.round(wins.reduce((a,b)=>a+b,0)*100/duels)+'%',
      'avg', (delta/duels).toFixed(1),'win counts',wins.join(','),
      'switch/express/deny/local/max/min/cross %',[swaps,express,block,miss,top,low,cross].map(percent).join('/'));
  }
}
