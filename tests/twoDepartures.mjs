import assert from 'node:assert/strict';
import {forecast,choices} from '../game/rules/planAndPreview.js';
import {ticket} from '../game/cards/passengers.js';
import {trades} from '../game/rules/switch.js';
import {couple} from '../game/rules/couple.js';

const rail = ['S2','B3','S6','M5','L4','B1'];
const hand = ['M1','L2','B7','S8','L9'];
const brake = {trade:{held:'M1',at:5},play:'B1'};
const open = {trade:{held:'L2',at:0},play:'S2'};
const reserve = ['M4','S1','M3','L5','L6','B9'];
for (const order of ['M7','B8']) {
  const s = {rail,hand,order};
  for (const move of [brake,open]) {
    const f = forecast(s,move);
    const {seats} = couple(f,reserve);
    const follow = {rail:seats,hand:[...f.hand.filter(id=>id!==move.play),'S7'],order:'L8'};
    const replies = choices(follow).sort((a,b)=>b.margin-a.margin);
    const best = replies[0];
    console.log(order,move.play,f.you.points,f.rival.points,'margin',f.margin,
      'then',seats.join(' '),'trades',trades(follow.hand,seats).length-1,
      'best',best.trade,best.play,best.margin);
    assert.equal(f.you.points,move===brake?5:11);
    assert.equal(f.rival.points,move===open&&order==='M7'?10:1);
    assert.equal(new Set(seats).size,6);
    assert.equal(seats[0],order);
    assert.equal(seats.at(-1),move.play);
    assert.ok(follow.hand.every(ticket));
  }
  for (const options of [{},{noSwitch:true}]) {
    const list = choices(s,options).sort((a,b)=>b.margin-a.margin);
    console.log(options,'max',list[0].margin,'play',list[0].play,'trade',list[0].trade);
  }
}
