import { ticket, label } from '../cards/passengers.js';
import { choices } from '../rules/planAndPreview.js';

// Value the fare and the stop we leave behind. Everything used is face up.
export function plans(state,options={}) {
  const {rail,hand,order,bond,remaining,backup,punches,aboard,limit} = state;
  const lines = choices({rail,hand,order,bond,backup,punches,aboard,limit},options);
  const value = f=>{
    if (remaining<=1) return f.margin+(f.you.taken.length-f.rival.taken.length)*0.01;
    const fare = ticket(f.play).rank;
    const next = f.remaining.at(-1);
    const retained = f.hand.filter(id=>id!==f.play);
    const optionsLeft = new Set(retained.map(id=>ticket(id).suit)).size;
    const switchBack = retained.some(id=>ticket(id).rank===ticket(next).rank);
    const hold = f.trade && punches<remaining ? 4.7*(1-punches/remaining) : 0;
    return f.margin - hold + (options.noTurn ? fare*0.72 : -fare*0.9) +
      optionsLeft*0.4 + Number(switchBack)*1.2 + (punches<remaining?f.refunds*3.8:0);
  };
  const best=lines.reduce((a,b)=>value(b)>value(a)?b:a);
  const metric = f=>f.margin+Math.min(3,f.you.points*.1)+
    (best.trade&&!f.trade?1:0)+(best.you.points!==f.you.points?1:0);
  const other=lines.filter(f=>f!==best&&f.play!==best.play);
  const different=other.filter(f=>
    f.you.points!==best.you.points||f.rival.points!==best.rival.points||!!f.trade!==!!best.trade);
  const alt=(different.length?different:other).reduce((a,b)=>metric(b)>metric(a)?b:a);
  return [best,alt];
}

export function recommend(state,options={}) {
  return plans(state,options)[0];
}

export function explainMove(f) {
  const action = f.trade ? 'Swap '+label(f.trade.held)+' @'+(f.trade.at+1)+'  →  ' : '';
  return action+'Play '+label(f.play);
}

// Retain one concrete way to improve a lost hand. Recompute only from the
// pre-play view. No later tickets enter this comparison.
export function retryLesson(state,played) {
  const {rail,hand,order,bond,backup,punches,aboard,limit}=state;
  const best=choices({rail,hand,order,bond,backup,punches,aboard,limit})
    .reduce((a,b)=>b.margin>a.margin?b:a);
  if(best.margin<=played.margin)return null;
  return {move:explainMove(best),gain:best.margin-played.margin,margin:best.margin};
}
