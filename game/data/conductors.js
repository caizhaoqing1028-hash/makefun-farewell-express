// Each station changes who is taking the other end of the train.
export const crewBook = [
  ['Rook','Cinder Pier','Takes the longest line','The ferryman whistles. “Show me who still remembers home.”',[0,0.18,0,2],3.8],
  ['Mallow','Hushwood','Leaves low fares','“No one here is lost,” the dormouse whispers. “Some just like the quiet.”',[1,0.89,0,3],3.3],
  ['Flint','Foxfire Bend','Chases an express','A fox runs the furnace on letters that never arrived.',[0,0.42,4,1],2.5],
  ['Vesper','Ash Viaduct','Counters your suits','A great owl files every farewell by the sound it makes.',[3,0.5,1,6],2],
  ['Nettle','Briar Crossing','Plants false stops','“I keep the names that fall between the tracks.”',[7,0.5,0,2],2.5],
  ['Sable','The Black Cut','Starves the return','A panther offers a shortcut. The toll is one happy memory.',[2,1.05,2,3],1.3],
  ['Quill','Paper Falls','Reads your switches','The last timetable is blank. A porcupine writes your moves into it.',[4,0.7,3,5],1.5],
  ['Crown','Daybreak Gate','Guards the last turn','The white stag knows whose name is on the very last ticket. Yours.',[4,0.96,1,4],0.6]
].map(([name,station,style,story,weights,noise],id)=>({id,name,station,style,story,weights,noise}));

export const route = [[0],[1,2],[3,4],[5,6],[7]];
