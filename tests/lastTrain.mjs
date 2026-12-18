import assert from 'node:assert/strict';
import {depart,newDuel,outcome} from '../game/rules/departure.js';
import {forecast,choices} from '../game/rules/planAndPreview.js';
import {pull} from '../game/rules/haulCombos.js';
import {ticket} from '../game/cards/passengers.js';
import {plans,recommend} from '../game/ai/planHint.js';
import {partner,together} from '../game/data/letters.js';
import {atStation,startRun} from '../game/data/journey.js';

const plain=pull(['B2','S4','M7','L1','B6','M4'],'S1');
assert.equal(plain.points,6);
assert.deepEqual(plain.taken,['B2','S4']);
assert.equal(pull(['B2','S4','M7','L1','B6','M4'],'L2').points,2);
const run=pull(['B3','S4','M5','L5','B6','M4'],'M6');
assert.equal(run.points,3+4+5+5+4+3);
assert.ok(run.express&&run.pair&&run.run);
const crossing=forecast({rail:['M2','L7','B7','L2','S1','B8'],hand:['B9','M8','S9','M5','L8'],order:'L3'},
  {play:'B8',trade:{held:'L8',at:5}});
assert.deepEqual([crossing.initial.points,crossing.rival.points,crossing.you.points,crossing.margin],[18,8,21,13]);
assert.equal(crossing.lead,'rival');
assert.deepEqual(crossing.you.taken,['M2','L7','B7','L2']);
assert.equal(outcome([81,81],[17,17],[{margin:1},{margin:0}]),'win');
assert.equal(outcome([81,81],[16,17],[{margin:5}]),'loss');
assert.equal(outcome([81,81],[16,16],[{margin:0}]),'draw');
assert.equal(outcome([81,82],[17,15],[]),'loss');
assert.equal(together(['B1'],['L2']).length,1);
assert.equal(together(['B1','L2'],['L2']).length,0);
assert.equal(together([],['B1','L2']).length,1);
assert.equal(partner(partner('S3')),'S3');
const one=newDuel({seed:0,lesson:true,hands:1});
const final=depart({...one,points:[10,13]},{trade:{held:'M1',at:5},play:'B1'});
assert.deepEqual(final.points,[15,14]);
assert.equal(final.result,'win');
assert.throws(()=>depart(final,{play:'M1'}));
const noTrades={...one,punches:0};
assert.equal(choices(noTrades).length,5);
assert.throws(()=>forecast(noTrades,{trade:{held:'M1',at:5},play:'B1'}));
assert.throws(()=>forecast(one,{trade:{held:'S8',at:0},play:'S2'}));
assert.equal(choices(one,{noSwitch:true}).length,5);
assert.deepEqual(plans(one).map(f=>f.margin),[4,1]);
const campaign=startRun(null,false,1957);
let s=atStation(campaign);
let checked=0;
while(!s.result){
  const i=s.log.length;
  const move=i<3?{play:s.hand[[1,3,0][i]]}:i===3?{trade:{held:'L8',at:5},play:'B8'}:recommend(s);
  if(i===3)assert.deepEqual(s.points,[35,40]);
  if(i===4) {
    assert.deepEqual(s.points,[56,48]);
    assert.deepEqual([s.rail[0],s.rail[5]],['L3','B8']);
    assert.equal(s.log.at(-1).refunds,1);
  }
  const secret=()=>{throw new Error('Accessed a hidden card');};
  const publicView={...s,get pack(){return secret();},get crew(){return secret();}};
  assert.deepEqual(recommend(publicView),recommend(s));
  for (const line of choices(publicView)){
    const check=depart(s,line);
    assert.deepEqual(check.points,[s.points[0]+line.you.points,s.points[1]+line.rival.points]);
    assert.ok(check.punches>=0&&check.punches<=s.limit);
    checked++;
  }
  s=depart(s,move);
  campaign.moves.push({trade:move.trade,play:move.play});
  assert.deepEqual(atStation(campaign),s);
}
assert.deepEqual(s.points,[81,74]);
assert.ok(s.shuffles>0);
console.log('Manual cases, hidden hands, final margin, ties, reshuffle and replay passed.',checked,'branch previews.');
