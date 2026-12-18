import {deck,shuffle,ticket} from '../cards/passengers.js';
import {forecast} from './planAndPreview.js';
import {announce} from '../ai/rivalConductor.js';
import {couple} from './couple.js';
import {crewBook} from '../data/conductors.js';
import {reserveFor} from '../ai/reserveTicket.js';
import {together} from '../data/letters.js';
import {retryLesson} from '../ai/planHint.js';

export const HANDS = 7;
const allIds = deck.map(c=>c.id);
const firstDeal = ['S2','B3','S6','M5','L4','B1','M1','L2','B7','S8','L9',
  'M7','L8','M6','B5','S9','M4','S1','M3','L5','L6','B9'];

function punch(s, opts) {
  const announced = announce({
    rail:s.rail,crew:s.crew,log:s.log.map(({play,trade})=>({play,trade})),
    remaining:s.remaining,profile:crewBook[s.foe],
    playerSwaps:s.punches,bond:s.bond,
    seed:(s.seed + Math.imul(919393,s.log.length+1))>>>0
  },s.rivalPunches===0 ? {...opts,noSwitch:true} : opts);
  const {order,reason,habit,rail,crew,trade} = announced;
  const backup = reserveFor(s.foe,crew,rail,order,habit,s.remaining,opts);
  return {...s,rail,crew,order,reason,habit,rivalTrade:trade,priorRail:s.rail,backup,
    rivalPunches:s.rivalPunches-Number(!!trade)};
}

export function newDuel({seed,foe=0,carry=null,lesson=false,hands=HANDS},opts={}) {
  const lead = lesson ? firstDeal : carry?[carry]:[];
  const pack = shuffle(allIds.filter(id=>!lead.includes(id)),seed);
  if (lesson) pack.unshift(...lead);
  else if (carry) pack.splice(6,0,carry);
  const limit = opts.noSwitch ? 0 : opts.limit ?? [6,5,5,4,4,3,3,2,5,4,3,2][foe];
  const s = {seed,foe,carry,bond:ticket(carry)?.suit||null,lesson,hands,
    punches:limit,rivalPunches:limit,limit,aboard:[],theirRiders:[],
    rail:pack.splice(0,6),hand:pack.splice(0,5),crew:pack.splice(0,5),
    pack,spent:[],shuffles:0,log:[],points:[0,0],riders:[0,0],remaining:hands,result:null};
  return lesson ? {...s,priorRail:s.rail,order:'M7',reason:'Three cars to Indigo',
    habit:{type:'open',text:''},rivalTrade:null} : punch(s,opts);
}

export function outcome(points,riders,log) {
  const diff = points[0]-points[1] || riders[0]-riders[1] ||
    log.slice().reverse().find(f=>f.margin!==0)?.margin || 0;
  return diff===0?'draw':diff>0?'win':'loss';
}

export function depart(s,move,opts={}) {
  if (s.result || s.remaining<=0) throw new RangeError('No trains after dawn');
  const f = forecast(s,move,opts);
  const points = [s.points[0]+f.you.points,s.points[1]+f.rival.points];
  const riders = [s.riders[0]+f.you.taken.length,s.riders[1]+f.rival.taken.length];
  const record = {...f,points,before:s.rail,order:s.order,reason:s.reason,rivalTrade:s.rivalTrade};
  if (f.margin<0)record.lesson=retryLesson(s,f);
  const log = [...s.log,record];
  const remaining = s.remaining-1;
  const punches = s.punches-Number(!!f.trade)+f.refunds;
  const aboard=Array.from(new Set([...s.aboard,...f.you.taken]));
  const gained=opts.noMail?0:together(s.theirRiders,f.rival.taken).length;
  const theirRiders=Array.from(new Set([...s.theirRiders,...f.rival.taken]));
  const rivalPunches=Math.min(s.limit,s.rivalPunches+gained);
  let pack = s.pack.slice(), spent = [...s.spent,...f.you.taken,...f.rival.taken];
  let shuffles = s.shuffles;
  const draw = ()=>{
    if (!pack.length) {
      shuffles++;
      pack = shuffle(spent,s.seed+shuffles*103);
      spent=[];
    }
    const next = pack.shift();
    if (!next) throw new Error('Missing passengers');
    return next;
  };
  const hand = f.hand.filter(id=>id!==f.play);
  const crew = s.crew.filter(id=>id!==f.reply);
  if (!remaining) return {...s,log,points,riders,remaining,hand,crew,rail:f.remaining,spent,punches,aboard,theirRiders,rivalPunches,
    result:outcome(points,riders,log)};
  const inbound = Array.from({length:6-f.remaining.length},draw);
  const {seats,beforeTurn} = couple(f,inbound,opts);
  record.beforeTurn = beforeTurn;
  hand.push(draw());
  crew.push(draw());
  return punch({...s,hand,crew,rail:seats,points,riders,remaining,log,pack,spent,shuffles,punches,aboard,theirRiders,rivalPunches},opts);
}
