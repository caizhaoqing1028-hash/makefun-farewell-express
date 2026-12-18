import { ticket, label } from '../cards/passengers.js';
import { choices } from '../rules/planAndPreview.js';

// Value the fare and the stop we leave behind. Everything used is face up.
export function recommend(state,options={}) {
  const {rail,hand,order,bond,remaining,backup,punches} = state;
  const lines = choices({rail,hand,order,bond,backup,punches},options);
  const value = f=>{
    if (remaining<=1) return f.margin+f.you.taken.length*0.001;
    const fare = ticket(f.play).rank;
    const next = f.remaining.at(-1);
    const retained = f.hand.filter(id=>id!==f.play);
    const optionsLeft = new Set(retained.map(id=>ticket(id).suit)).size;
    const switchBack = retained.some(id=>ticket(id).rank===ticket(next).rank);
    const hold = f.trade && punches<remaining ? 4.7*(1-punches/remaining) : 0;
    return f.margin - hold + (options.noTurn ? fare*0.72 : -fare*0.9) +
      optionsLeft*0.4 + Number(switchBack)*1.2;
  };
  return lines.reduce((a,b)=>value(b)>value(a)?b:a);
}

export function explainMove(f,remaining) {
  const action = f.trade ? 'Swap '+label(f.trade.held)+' at car '+(f.trade.at+1)+'  →  ' : '';
  const price = remaining>1 ? '  ·  Give '+ticket(f.play).rank+' next' : '  ·  Last call';
  return action+'Play '+label(f.play)+'  ·  '+f.you.points+' vs '+f.rival.points+price;
}
