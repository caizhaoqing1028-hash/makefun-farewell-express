import {newDuel,depart} from '../rules/departure.js';
import {crewBook,destinations,stopCount} from './conductors.js';
import {ticket} from '../cards/passengers.js';

const storageKey='farewell.railway.v1';
const empty=()=>({seen:[],runs:0,wins:0,met:[],letters:[],lesson:false,last:null,best:0});

export function readBook() {
  try {
    const raw=JSON.parse(localStorage.getItem(storageKey));
    if (!raw || !Array.isArray(raw.seen) || !raw.seen.every(ticket) || !Array.isArray(raw.met))return empty();
    return {...empty(),...raw,letters:Array.isArray(raw.letters)?raw.letters:[]};
  } catch { return empty(); }
}

export function keepBook(u) {
  try { localStorage.setItem(storageKey,JSON.stringify({...u.book,last:u.saved,grandSave:u.grandSave})); }
  catch { u.volatile=true; }
}

export function recordTickets(u) {
  const s=u.s;
  u.book.seen=Array.from(new Set([...u.book.seen,...s.hand,...s.rail,s.order,s.backup?.id].filter(Boolean)));
  u.book.letters=Array.from(new Set([...u.book.letters,...s.log.flatMap(f=>f.mail)]));
  if(!u.book.met.includes(s.foe))u.book.met.push(s.foe);
  if(!u.run.quick)u[u.run.grand?'grandSave':'saved']=structuredClone(u.run);
  keepBook(u);
}

export function randomSeed() {
  const [n]=crypto.getRandomValues(new Uint32Array(1));
  return n%900000+100000;
}

export function startRun(foe,lesson=false,seed=randomSeed(),grand=false) {
  return {seed,quick:foe!==null,grand,leg:0,path:[foe??0],totals:[],carry:null,moves:[],lesson};
}

export function atStation(run) {
  const {seed,path,leg,carry,lesson,moves}=run;
  if (!Number.isInteger(seed) || !Array.isArray(moves) || moves.length>7 ||
    !Number.isInteger(leg)||leg<0||leg>=stopCount(run)||!Array.isArray(path)||path.length!==leg+1||
    !Number.isInteger(path[leg])||!crewBook[path[leg]]||!Array.isArray(run.totals)||
    (!run.quick&&path.some((id,i)=>!destinations(run,i).includes(id))) || (carry&&!ticket(carry))) throw new Error('Ticket missing');
  let s=newDuel({seed:(seed+leg*3359669)>>>0,foe:path[leg],carry,lesson:lesson&&leg===0});
  for(const move of moves)s=depart(s,move);
  return s;
}

export function onward(run,foe,carry) {
  if (!destinations(run).includes(foe)||!ticket(carry))throw new Error('No route');
  return {...run,leg:run.leg+1,path:[...run.path,foe],moves:[],carry};
}

export function mementos(s) {
  const found = [];
  for(const f of s.log.slice().reverse())for(const id of f.you.taken) {
    if (!found.some(previous=>ticket(previous).suit===ticket(id).suit))found.push(id);
  }
  return found;
}
