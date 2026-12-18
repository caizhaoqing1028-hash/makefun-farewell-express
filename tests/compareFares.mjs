import assert from 'node:assert/strict';
import {newDuel,depart} from '../game/rules/departure.js';
import {trades} from '../game/rules/switch.js';
import {compareFares} from '../game/rules/planAndPreview.js';
import {stage,select,tradeAt,undo,clearPlan} from '../game/rules/stageUndo.js';

let cover=newDuel({seed:1957});
for(const i of [1,3,0])cover=depart(cover,{play:cover.hand[i]});
const swap={held:'L8',at:5};
const rows=compareFares(cover,swap);
assert.deepEqual(rows.map(r=>[r.play,r.before,r.margin]),[
  ['B9',-16,11],['M8',-16,-6],['S9',-16,-6],['M5',-16,-6],['B8',8,13]
]);
const u={s:cover};
clearPlan(u);
select(u,4);
u.hover='car:5';
assert.equal(stage(u).f.margin,13);
u.hover=null;
assert.equal(stage(u).f.margin,8);
assert.ok(tradeAt(u,4,5));
assert.equal(stage(u).f.play,'B8');
select(u,0);
assert.equal(stage(u).f.margin,11);
undo(u);
undo(u);
assert.equal(stage(u).f.play,'L8');
assert.equal(stage(u).f.margin,8);

let previews=0,reserves=0;
for(let foe=0;foe<12;foe++) {
  let s=newDuel({seed:1957+173*foe,foe});
  while(!s.result) {
    const {rail,hand,order,backup,bond,aboard,limit,punches}=s;
    const publicState={rail,hand,order,backup,bond,aboard,limit,punches};
    const original=JSON.stringify(publicState);
    for(const trade of punches?trades(hand,rail):[null]) {
      const quotes=compareFares(publicState,trade);
      assert.equal(quotes.length,5);
      for(const [slot,quote] of quotes.entries()) {
        const log=depart(s,{trade,play:quote.play}).log.at(-1);
        assert.equal(log.hand[slot],quote.play);
        assert.equal(log.margin,quote.margin);
        assert.equal(log.reply,quote.reply);
        assert.equal(quote.before,compareFares(s)[slot].margin);
        if(log.diverted)reserves++;
        previews++;
      }
    }
    assert.equal(JSON.stringify(publicState),original);
    s=depart(s,{play:hand[(s.remaining+foe)%5]});
  }
}
assert.ok(reserves>0);
console.log('Verified',previews,'ticket comparisons including',reserves,'reserve responses.');
