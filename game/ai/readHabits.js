import { ticket, suits } from '../cards/passengers.js';
import { beats } from '../rules/haulCombos.js';

// The conductor can remember a public pattern but cannot inspect a hand.
export function readHabits(publicLog) {
  const past = publicLog.slice(-4);
  const tally = {};
  for (const hand of past) {
    const s = ticket(hand.play).suit;
    tally[s] = (tally[s]||0) + 1;
  }
  const favorite = Object.keys(tally).sort((a,b)=>tally[b]-tally[a])[0];
  const count = tally[favorite]||0;
  const switched = past.filter(r=>r.trade?.at>=3).length;
  const counter = Object.keys(beats).find(s=>beats[s]===favorite);
  if (switched>=2) return {type:'guard',count:switched,text:'You cut my line twice'};
  if (count>=2) return {type:'read',count,counter,favorite,text:'You played '+suits[favorite].name+' ×'+count};
  if (past.length && !past.at(-1).trade) return {type:'push',text:'You skipped the switch'};
  return {type:'open',text:''};
}
