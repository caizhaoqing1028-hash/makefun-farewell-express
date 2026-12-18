// Stable ticket ids survive trades, reshuffles and saving the journey.
export const suits = {
  S: { name: 'Sun', ink: '#933708', bright: '#ffbe3b', pale: '#ffefc6' },
  B: { name: 'Bell', ink: '#ad1930', bright: '#ff634f', pale: '#ffded1' },
  M: { name: 'Moon', ink: '#353a9d', bright: '#99aaff', pale: '#e2e7ff' },
  L: { name: 'Leaf', ink: '#00604b', bright: '#3bddac', pale: '#cbf7e5' }
};

const roster = {
  S: ['Pipkin','Marigold','Clement','Saffron','Pollen','Bramble','Topaz','Dandy','Aurelia'],
  B: ['Penny','Ribbon','Rusty','Peppers','Rosette','Poppy','Briar','Figaro','Scarlet'],
  M: ['Dew','Lyra','Fable','Velvet','Indigo','Mist','Opal','Stella','Nimbus'],
  L: ['Pipette','Clover','Parsley','Willow','Juniper','Basil','Thyme','Fern','Laurel']
};

export const deck = Object.entries(roster).flatMap(([suit,names]) =>
  names.map((name,i)=>Object.freeze({id:suit+(i+1),suit,rank:i+1,name})));
const byId = Object.fromEntries(deck.map(card=>[card.id,card]));
export const ticket = id => byId[id];
export const label = id => suits[ticket(id).suit].name+' '+ticket(id).rank;

export function shuffle(ids, seed) {
  const a = ids.slice();
  let v = seed >>> 0;
  for (let n=a.length; n>1; n--) {
    v = (Math.imul(v,1664525) + 1013904223) >>> 0;
    const pick = Math.floor(v * n / 4294967296);
    [a[pick],a[n-1]] = [a[n-1],a[pick]];
  }
  return a;
}
