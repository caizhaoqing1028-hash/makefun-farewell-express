import { ticket, suits } from '../cards/passengers.js';
import { trades, switchCar } from '../rules/switch.js';
import { pull } from '../rules/haulCombos.js';
import { readHabits } from './readHabits.js';

// Points, low fares to give away, breaking the other line, and express risk
// have different weights for each conductor. Commit before Pip touches a card.
export function announce({rail,crew,log,remaining,profile,seed}, options={}) {
  const habit = readHabits(log);
  const swaps = options.randomAI || options.noSwitch ? [null] : trades(crew,rail);
  const candidates = [];
  const [brake,thrift,express,read] = profile.weights;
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
      const value = aim + wobble*profile.noise - (trade?0.3:0);
      const reason = trap ? 'Blocking your '+suits[guess].name :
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
  return candidates.reduce((a,b)=>a.value>=b.value?a:b);
}
