import { deck, ticket, suits } from '../cards/passengers.js';
import { trades, switchCar } from '../rules/switch.js';
import { pull,firstWhistle } from '../rules/haulCombos.js';
import { readHabits } from './readHabits.js';

// Points, low fares to give away, breaking the other line, and express risk
// have different weights for each conductor. Commit before Pip touches a card.
function risks(rail,crew,order,habit,playerSwaps,remaining,bond) {
  // At the last stations, price the line we might leave open. Consider all
  // unseen cards equally instead of sampling the player's actual draw.
  const unknown=deck.filter(d=>!rail.includes(d.id)&&!crew.includes(d.id));
  const rival=pull(rail,order,true);
  const top=[];
  for(const d of unknown) {
    const second=firstWhistle(d.id,order)==='rival';
    const left=second?rail.slice(0,6-rival.taken.length):rail;
    const pip=pull(left,d.id,false,{bond});
    const loss=!second && pip.taken.length+rival.taken.length>6 ?
      rival.points-pull(rail.slice(pip.taken.length),order,true).points : 0;
    const price=remaining>1?d.rank*.92:0;
    top.push(pip.points+loss-price+(d.suit===habit.favorite?1.5:0));
  }
  top.sort((a,b)=>b-a);
  // A smart player often has one way to interrupt a long pull. How costly
  // would losing the back of the train be on the very next switch?
  let risk=0;
  if (playerSwaps) {
    for(const id of rival.taken.slice(0,-1)){
      const nr=ticket(id).rank;
      if(unknown.some(d=>d.rank===nr&&d.suit===ticket(order).suit)) {
        const alt=rail.slice();
        alt[rail.indexOf(id)]=ticket(order).suit+nr;
        risk=Math.max(risk,rival.points-pull(alt,order,true).points);
      }
    }
  }
  return .24*top[0]+.36*top[1]+.24*top[3]+.16*top[6]+.21*risk;
}

export function announce({rail,crew,log,remaining,profile,seed,playerSwaps,bond}, options={}) {
  const habit = readHabits(log);
  const swaps = options.randomAI || options.noSwitch ? [null] : trades(crew,rail);
  const candidates = [];
  const [brake,thrift,express,read] = profile.weights;
  const look=options.simpleAI?0:[0,0,.24,.46,.72,.88,.97,1.14,.36,.64,.91,1.08][profile.id];
  const guess = habit.favorite || ticket(log.at(-1)?.play)?.suit;
  for (const trade of swaps) {
    const changed = switchCar(crew,rail,trade);
    const trap = !!(trade && trade.at===0 && guess && ticket(trade.held).suit===guess);
    for (const order of changed.hand) {
      const card = ticket(order);
      const route = pull(changed.rail,order,true,options);
      const match = habit.type==='read' && habit.counter===card.suit;
      const guarded = habit.type==='guard' && route.taken.length===2;
      const cost = remaining===1 ? 0 : card.rank*thrift;
      const aim = route.points-cost + (trap?brake:0) + (route.express?express:0)
        + (match?read:0) + (guarded?read*0.6:0)
        + (habit.type==='push'?route.taken.length*0.5:0);
      const wobble = ((Math.imul(seed+13,candidates.length+5)>>>3)%997)/997;
      const specialty = profile.id===8&&route.pair ? [5,'Hunting a matched pair'] :
        profile.id===9&&route.taken.length===4 ? [6,'Stealing the fourth car'] :
        profile.id===10&&guess&&firstWhistle(guess+'1',order)==='rival' ? [3,'Counters your '+suits[guess].name] :
        profile.id===11&&remaining>1&&card.rank<=3 ? [4,'Leaving a cheap return'] : null;
      const value = aim + wobble*profile.noise - (trade?0.3:0) + (specialty?.[0]||0);
      const reason = specialty ? specialty[1] : trap ? 'Blocking your '+suits[guess].name :
        match ? habit.text+' · counter' :
        guarded ? 'Guarding a short route' :
        route.express ? 'One apart · extra car' :
        route.run ? 'Three in sequence' :
        route.pair ? 'Two equal fares' :
        trade ? 'Switched to reach '+ticket(route.stop).name :
        habit.type==='push'? 'No switch last turn' :
        card.rank<=3 && remaining>1?'Leaving you a low fare':
        route.matched?'First '+suits[card.suit].name+' from right':'No match · first car only';
      candidates.push({trade,crew:changed.hand,rail:changed.rail,order,reason,habit,value});
    }
  }
  if (options.randomAI) return candidates[seed%candidates.length];
  if (look) {
    const floor=Math.max(...candidates.map(c=>c.value))-15*look;
    const bands=candidates.filter(c=>c.value>=floor);
    for (const option of bands) {
      option.value-=look*risks(option.rail,option.crew,option.order,habit,playerSwaps,remaining,bond);
    }
    return bands.reduce((a,b)=>a.value>=b.value?a:b);
  }
  return candidates.reduce((a,b)=>a.value>=b.value?a:b);
}
