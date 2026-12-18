// Empty couplers face the centre. Each side keeps its own unclaimed cars,
// unless an express crossed the middle and stole one of them.
export function couple(preview, inbound, options={}) {
  const seats = preview.remaining.slice();
  const vacancy = 6-seats.length;
  const left = Math.min(seats.length-1,1+Math.max(0,3-preview.you.taken.length));
  const boarding = inbound.slice(0,vacancy);
  seats.splice(left,0,...boarding);
  const beforeTurn = seats.slice();
  if (!options.noTurn) seats.reverse();
  return {seats,boarding,beforeTurn};
}
