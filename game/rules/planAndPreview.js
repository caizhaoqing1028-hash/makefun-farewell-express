import { switchCar, trades } from './switch.js';
import { pull, firstWhistle } from './haulCombos.js';
import { divert } from '../ai/reserveTicket.js';
import {together} from '../data/letters.js';

// No draw pile or rival hand is required to plan a departure.
export function forecast({rail,hand,order,bond,backup,punches,limit,aboard}, move, options={}) {
  const {trade,play} = move;
  if (trade && (options.noSwitch || punches===0)) throw new Error('Switch closed');
  const step = switchCar(hand,rail,trade);
  if (!step.hand.includes(play)) throw new RangeError('Ticket not in hand');
  const diverted = divert(backup,trade,play,step.rail,order,options);
  const reply = diverted ? backup.id : order;
  const lead = firstWhistle(play,reply);
  const playerOpts = {...options,bond};
  const first = lead==='you' ? pull(step.rail,play,false,playerOpts) : pull(step.rail,reply,true,options);
  // Spent tickets sit in the new engines, out of reach until the turnaround.
  const oldCars = lead==='you' ? first.next.slice(1) : first.next.slice(0,-1);
  const last = lead==='you' ? pull(oldCars,reply,true,options) : pull(oldCars,play,false,playerOpts);
  const remaining = lead==='you' ? [play,...last.next] : [...last.next,reply];
  const [you,rival] = lead==='you' ? [first,last] : [last,first];
  const initial = pull(rail,order,true,options);
  const mail = options.noMail?[]:together(aboard,you.taken);
  const room = (limit??0)-(punches??0)+Number(!!trade);
  const refunds = Math.min(mail.length,room);
  return {trade,play,rail:step.rail,hand:step.hand,you,rival,initial,lead,remaining,diverted,reply,
    mail,refunds,saved:initial.points-rival.points, margin:you.points-rival.points};
}

export function choices(state, options={}) {
  const exchanges = options.noSwitch || state.punches===0 ? [null] : trades(state.hand,state.rail);
  return exchanges.flatMap(trade=>{
    const {hand} = switchCar(state.hand,state.rail,trade);
    return hand.map(play=>forecast(state,{trade,play},options));
  });
}

// A slot stays under the same key when its ticket changes. Compare what
// pressing that key buys on the original train and on the proposed train.
// Never read either hidden cards or the next deal to price a ticket.
const faresByDeal = new WeakMap();
export function compareFares(state,trade=null) {
  let routes=faresByDeal.get(state);
  if(!routes) {
    routes=new Map();
    faresByDeal.set(state,routes);
  }
  const key=trade?trade.held+'@'+trade.at:'direct';
  if(!routes.has(key)) {
    const {hand}=switchCar(state.hand,state.rail,trade);
    const direct=trade?compareFares(state):null;
    routes.set(key,hand.map((play,i)=>{
      const f=forecast(state,{trade,play});
      return {play,before:direct?direct[i].margin:f.margin,margin:f.margin,reply:f.reply};
    }));
  }
  return routes.get(key);
}
