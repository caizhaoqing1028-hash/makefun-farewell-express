import {pull,firstWhistle} from '../rules/haulCombos.js';
import {ticket,suits} from '../cards/passengers.js';

// Face-up contingency, selected before the player's decision. The conductor
// can pivot once. Nothing here uses another card from either hand.
export function reserveFor(foe,crew,rail,order,habit,remaining,opts) {
  if (foe===0 || opts.randomAI || opts.noReserve) return null;
  const main = ticket(order);
  const rule = ['','guard','express','habit','switch','cheap','long','best','twins','centre','whistle','return'][foe];
  const alternatives = crew.filter(id=>id!==order);
  const price = id=>{
    const c = ticket(id);
    const p = pull(rail,id,true,opts);
    const specialty = rule==='twins'&&p.pair?5:rule==='centre'&&p.express?4:
      rule==='whistle'&&c.suit===habit.counter?4:rule==='return'?9-c.rank:0;
    return p.points - (remaining>1 ? c.rank*0.75:0) +specialty+
      (c.suit===main.suit ? -8:0) + (c.suit===habit.counter ? 3:0);
  };
  const id = alternatives.sort((a,b)=>price(b)-price(a))[0];
  const mark = habit.favorite || ticket(rail[2]).suit;
  const tags = {guard:'Right swap',express:'Express',habit:'Play '+suits[mark].name,
    switch:'Any swap',cheap:'Play 1–4',long:'Reach 3+',best:'Any play',
    twins:'Pull a pair',centre:'Swap car 3 or 4',whistle:'You lead',return:'Play 6–9'};
  return {id,rule,mark,when:tags[rule]};
}

export function divert(backup,trade,play,rail,main,opts) {
  if (!backup) return false;
  // The backup fires only if it brings in a higher fare on the changed train.
  const p = ticket(play);
  const allowed = {
    guard:()=>trade?.at>=3, express:()=>pull(rail,play,false,opts).express,
    habit:()=>p.suit===backup.mark, switch:()=>!!trade, cheap:()=>p.rank<=4,
    long:()=>pull(rail,play,false,opts).taken.length>=3, best:()=>true,
    twins:()=>pull(rail,play,false,opts).pair,
    centre:()=>trade?.at===2||trade?.at===3,
    whistle:()=>firstWhistle(play,main)==='you',
    return:()=>p.rank>=6
  };
  return !!allowed[backup.rule]() &&
    pull(rail,backup.id,true,opts).points > pull(rail,main,true,opts).points;
}
