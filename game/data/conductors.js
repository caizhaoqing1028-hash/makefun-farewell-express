// Each station changes who is taking the other end of the train.
export const crewBook = [
  ['Rook','Cinder Pier','Takes the longest line','The ferryman whistles. “Show me who still remembers home.”',[0,0.18,0,2],3.8],
  ['Mallow','Hushwood','Leaves low fares','“No one here is lost,” the dormouse whispers. “Some just like the quiet.”',[1,0.89,0,3],3.3],
  ['Flint','Foxfire Bend','Chases an express','A fox runs the furnace on letters that never arrived.',[0,0.42,4,1],2.5],
  ['Vesper','Ash Viaduct','Counters your suits','A great owl files every farewell by the sound it makes.',[3,0.5,1,6],2],
  ['Nettle','Briar Crossing','Plants false stops','“I keep the names that fall between the tracks.”',[7,0.5,0,2],2.5],
  ['Sable','The Black Cut','Starves the return','A panther offers a shortcut. The toll is one happy memory.',[2,1.05,2,3],1.3],
  ['Quill','Paper Falls','Reads your switches','The last timetable is blank. A porcupine writes your moves into it.',[4,0.7,3,5],1.5],
  ['Crown','Daybreak Gate','Guards the last turn','The white stag knows whose name is on the very last ticket. Yours.',[4,0.96,1,4],0.6],
  ['Skiff','Bluewater Quay','Fishes for pairs','“Two names on one ticket,” sings the kingfisher. “They crossed the lake together.”',[1,.46,1,2],2.4],
  ['Ember','Copper Mile','Raids the fourth car','The red panda leans out of the cab. “Never trust the middle seat.”',[2,.31,3,2],1.7],
  ['Cairn','Horn Pass','Breaks your lead','The mountain cuts the line in two. The old ram decides who passes first.',[5,.71,0,4],1.15],
  ['Iskra','Snowglass','Hunts your return','A paw print on the frosted window. “Keep that eight. I can wait a hand.”',[2,1,1,4],.95]
].map(([name,station,style,story,weights,noise],id)=>({id,name,station,style,story,weights,noise}));

export const route = [[0],[1,2],[3,4],[5,6],[7]];

// Five junctions, both platforms visited once. The order decides who faces
// the returning rider. A stamp on one line never erases a save on the other.
export const grandLine=[0,1,8,2,3,9,4,5,10,6,11,7];
export function destinations(run,leg=run.leg+1) {
  if(!run.grand)return route[leg]||[];
  if(leg<0||leg>=grandLine.length)return [];
  if(leg===0||leg===11)return [grandLine[leg]];
  const first=leg%2?leg:leg-1;
  const forks=grandLine.slice(first,first+2);
  return leg%2?forks:forks.filter(id=>id!==run.path[leg-1]);
}
export const stopCount=run=>run.grand?grandLine.length:route.length;
export const terminus=run=>!!run&&!run.quick&&run.leg===stopCount(run)-1;
