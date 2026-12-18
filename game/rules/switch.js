import { ticket } from '../cards/passengers.js';

export function canTrade(held, riding) {
  return !!ticket(held) && !!ticket(riding) && held !== riding &&
    ticket(held).rank === ticket(riding).rank;
}

export function trades(hand, rail) {
  const choices = [null];
  for (const held of hand) {
    rail.forEach((riding,at)=>{
      if (canTrade(held,riding)) choices.push({held,at});
    });
  }
  return choices;
}

export function switchCar(hand, rail, trade) {
  if (!trade) return {hand, rail};
  const {held,at} = trade;
  const index = hand.indexOf(held);
  if (index < 0 || !canTrade(held,rail[at])) throw new RangeError('Different fare');
  const changed = hand.slice(), shifted = rail.slice();
  changed[index] = rail[at];
  shifted[at] = held;
  return {hand:changed, rail:shifted};
}
