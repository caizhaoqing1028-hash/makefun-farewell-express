// Pairs are unique across the whole deck. Either traveller can arrive first.
export const letters=[
  ['S1','M1','A late delivery','I kept your letter in my coat. I knew one day I’d get to read it to you.'],
  ['S2','L5','A small garden','The flowers on your hat took root. There’s a meadow behind the station now.'],
  ['S3','B6','The missing note','I left a rest in every song. You were always meant to sing that part.'],
  ['S4','B3','The great race','You won our last race. I went the long way so we’d ride longer.'],
  ['S5','M7','Two winters','Even in the desert I saved a place for snow.'],
  ['S6','L4','The river road','Leave the boat untied tonight. I know the river back.'],
  ['S7','M5','The vanishing act','I found your missing button in my hat. I never figured out the trick.'],
  ['S8','M6','Landfall','When you flew over the ship, I knew we were nearly home.'],
  ['S9','L9','The empty throne','We can put the crowns down now. Come out to the garden.'],
  ['B1','L2','Pocket luck','You forgot your clover. It rode every mile in the brim of my cap.'],
  ['B2','M4','The ribbon bridge','I tied a ribbon on the branch where you first learned to fly.'],
  ['B4','L6','The slow train','I always said you took too long. What I meant was, wait for me.'],
  ['B5','L8','The florist','Your roses filled the shop with bees. I gave them all your name.'],
  ['B7','L7','The wild path','Your pawprints made it through the snow. I followed them for miles.'],
  ['B8','M2','The encore','They said I played to an empty hall. I saw you on the sill.'],
  ['B9','L3','New plumage','I saved a feather from that first summer. It still smells of salt.'],
  ['M3','L1','The borrowed book','Keep the book. I remember the ending. We both get home.'],
  ['M8','M9','Northern lights','When the night grew too long, I tied the stars to your antlers.']
].map(([a,b,title,note],id)=>({id,a,b,title,note}));

const lookup=new Map(letters.flatMap(l=>[[l.a,l],[l.b,l]]));
export const letterOf=id=>lookup.get(id);
export const partner=id=>{
  const l=letterOf(id);
  return l.a===id?l.b:l.a;
};

export function together(aboard,taken) {
  if(!aboard)return [];
  const pairs=new Set();
  for(const id of taken) {
    const other=partner(id);
    if(!aboard.includes(id) && (aboard.includes(other)||taken.includes(other))) {
      pairs.add(letterOf(id).id);
    }
  }
  return [...pairs];
}
