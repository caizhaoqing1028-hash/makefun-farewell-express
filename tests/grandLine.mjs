import assert from 'node:assert/strict';
import {crewBook,destinations,stopCount,terminus} from '../game/data/conductors.js';
import {startRun,atStation,onward,mementos,recordTickets,readBook} from '../game/data/journey.js';
import {newDuel,depart} from '../game/rules/departure.js';
import {choices} from '../game/rules/planAndPreview.js';
import {recommend} from '../game/ai/planHint.js';

function paths(run) {
  const options=destinations(run);
  if(!options.length){
    assert.equal(run.path.length,stopCount(run));
    assert.equal(new Set(run.path).size,run.path.length);
    assert.ok(terminus(run));
    return 1;
  }
  return options.reduce((n,foe)=>n+paths(onward(run,foe,'S4')),0);
}
assert.equal(paths(startRun(null)),8);
assert.equal(paths(startRun(null,false,1957,true)),32);
assert.equal(crewBook.length,12);

const store=new Map();
globalThis.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
const book=readBook();
const u={book,run:startRun(null,false,1957)};
u.s=atStation(u.run);
recordTickets(u);
const kept=structuredClone(u.saved);
u.run=startRun(null,false,1957,true);
while(true){
  let s=atStation(u.run);
  while(!s.result){
    const move=s.foe===0&&s.remaining===4?{trade:{held:'L8',at:5},play:'B8'}:recommend(s);
    u.run.moves.push({trade:move.trade,play:move.play});
    s=depart(s,move);
    u.s=s;
    recordTickets(u);
    const read=readBook();
    assert.deepEqual(read.last,kept);
    assert.deepEqual(atStation(read.grandSave),s);
  }
  assert.equal(s.result,'win');
  u.run.totals[u.run.leg]=s.points;
  if(terminus(u.run))break;
  const fork=destinations(u.run);
  u.run=onward(u.run,fork[u.run.leg===8?1:0],mementos(s)[0]);
}
assert.equal(book.met.length,12);
assert.equal(u.run.totals.reduce((n,p)=>n+p[0],0),1097);
console.log('Both save slots, 8 short routes, 32 Grand Line routes, 84 replayed hands passed.');

for(let foe=8;foe<12;foe++){
  let pivots=0,branches=0,retries=0;
  for(let seed=1;seed<=40;seed++){
    let s=newDuel({foe,seed:seed*269});
    while(!s.result) {
      const options=choices(s);
      const best=Math.max(...options.map(f=>f.margin));
      for(const m of options) {
        branches++;
        const after=depart(s,m);
        const record=after.log.at(-1);
        assert.equal(after.points[0]-s.points[0],m.you.points);
        assert.equal(after.points[1]-s.points[1],m.rival.points);
        assert.ok(m.you.taken.length+m.rival.taken.length<=6);
        if(m.diverted){
          assert.equal(m.reply,s.backup.id);
          pivots++;
        }
        if(record.lesson){
          assert.equal(record.lesson.gain,best-m.margin);
          retries++;
        }
      }
      s=depart(s,recommend(s));
    }
  }
  assert.ok(pivots>0&&retries>0);
  console.log(crewBook[foe].name,{branches,pivots,retries});
}
