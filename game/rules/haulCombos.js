import { ticket } from '../cards/passengers.js';

export const beats = {S:'L',L:'B',B:'M',M:'S'};

export function firstWhistle(play, order) {
  return beats[ticket(order).suit] === ticket(play).suit ? 'rival' : 'you';
}

export function pull(rail, id, fromRight = false, options = {}) {
  const line = fromRight ? rail.slice().reverse() : rail;
  const pass = ticket(id);
  const signal = line.slice(0,3).findIndex(c=>ticket(c).suit===pass.suit);
  const matched = signal >= 0;
  const stop = matched ? signal : 0;
  const express = matched && !options.noExpress && stop+1<line.length &&
    Math.abs(pass.rank-ticket(line[stop]).rank) === 1;
  const count = stop+1+Number(express);
  const taken = line.slice(0,count);
  const ranks = taken.map(c=>ticket(c).rank);
  const base = ranks.reduce((sum,n)=>sum+n,0);
  const pair = new Set(ranks).size < ranks.length;
  const run = ranks.some((v,i)=> i>=2 && Math.abs(v-ranks[i-1])===1 &&
    v+ranks[i-2]===2*ranks[i-1]);
  const bond = matched && count>=2 && options.bond === pass.suit;
  const points = base + (pair ? 3 : 0) + (run ? 4 : 0) + (bond ? 2 : 0);
  const rest = [id,...line.slice(count)];
  return {id,matched,stop:line[stop],express,pair,run,bond,base,points,taken,
    next:fromRight?rest.reverse():rest};
}
