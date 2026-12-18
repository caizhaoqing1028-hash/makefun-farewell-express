import {art,c,colors as P,text,rect,plaque,pip,line,grad,ruleLine,cameo} from './ink.js';
import {button,tool,hit} from './controls.js';
import {card} from '../cards/paintTickets.js';
import {deck,ticket,label,suits} from '../cards/passengers.js';
import {crewBook} from '../data/conductors.js';
import {letters,letterOf,partner} from '../data/letters.js';

export function heading(title,subtitle='') {
  text(title,640,105,43,P.gold,'center',975,'serif',800,1);
  text(subtitle,640,148,21,P.soft,'center',947,'italic',500);
  ruleLine(214,177,852);
}

function help(u) {
  if(!u.guide){
    heading('How to take a train','Seven hands. Win the most fare by bringing passengers home.');
    const captions=[
      ['1','READ THE RIGHT END','The other conductor pulls from the right to the first matching suit.','Their punched card is face up. Read the red route before you act.'],
      ['2','SWAP A STOP  ·  OPTIONAL','Choose a ticket, then an equal number anywhere on the train.','Their new suit moves the stop. Spend one swap. You keep the old card.'],
      ['3','PULL FROM THE LEFT','Choose a ticket. Take up to the first matching suit in your three cars.','Score all their numbers. No match? Take just the first car. Confirm with Depart.'],
      ['4','GIVE IT AWAY','The train turns. Your spent ticket is their first passenger next hand.','Play a nine now and you give away nine next. New passengers board in the middle.']
    ];
    captions.forEach(([n,title,a,b],i)=>{
      const y=206+91*i;
      text(n,215,y+24,50,P.gold,'center',54,'serif');
      text(title,269,y,19,i===0?P.red:P.mint,'left',810);
      text(a,269,y+26,20,P.cream,'left',810);
      text(b,269,y+51,17,P.soft,'left',810,'sans',500);
    });
    if(u.page==='title')button(u,'practice','GUIDED HAND',222,586,227,51);
    else button(u,'mail','LETTERS',222,586,227,51);
    button(u,'more','COMBOS & KEYS',464,586,269,51);
    button(u,'back',u.page==='title'?'GOT IT':'BACK TO PLAY',749,586,308,51,'gold');
  }else{
    heading('First whistle','If the rival counters your suit, they pull first. Otherwise you do.');
    ['S','L','B','M','S'].forEach((s,i)=>{
      pip(s,301+i*170,213,19);
      text(suits[s].name,301+i*170,248,17,P.cream);
      if(i<4)text('beats',387+i*170,213,17,P.gold);
    });
    const rows=[
      ['EXPRESS','Your ticket is one above or below your stop. Take one more car, even past the middle.'],
      ['PAIR  +3','Two equal fares among the cars you took. Scores once per pull.'],
      ['RUN  +4','Three consecutive fares in order, up or down. Stacks with a pair.'],
      ['RESERVE','Some rivals show a backup. On its trigger, a higher solo fare replaces the main ticket.'],
      ['BOND  +2','Carry a passenger to start your next duel. Match their suit and collect at least two.'],
      ['LETTERS','Rescue both pen pals in a duel to read their letter and refill a spent swap.'],
      ['TIE','More passengers wins, then the last unequal hand. An exact draw gets a rematch.'],
      ['KEYS','1–5 pick  ·  Q W E R T Y swap  ·  Enter depart  ·  H hint  ·  A alternative  ·  Z undo'],
      ['','L log   ·   M sound   ·   ? rules   ·   Esc back   ·   Tab / arrows navigate   ·   Space select']
    ];
    rows.forEach(([a,b],i)=>{
      text(a,184,281+i*34,16,P.gold,'left',143);
      text(b,333,281+i*34,17,P.cream,'left',772,'sans',500);
    });
    button(u,'more','BASIC RULES',306,586,298,51);
    button(u,'back','GOT IT',645,586,298,51,'gold');
  }
}

function logbook(u) {
  const {s,profile}=u;
  heading('Conductor’s log',profile.station+'    ·    '+profile.style+'    ·    '+(s.lesson?'Guided deal':(u.run.quick?'Train no. ':'Journey ')+u.run.seed));
  if(!s.log.length) {
    text('The whistle has yet to sound.',640,249,30,P.cream,'center',870,'serif');
    text(profile.story,640,310,22,P.gold,'center',851,'italic',500);
  }
  s.log.forEach((f,i)=>{
    const y=204+i*53;
    text(i+1,197,y+10,25,P.gold);
    const names=f.you.taken.map(id=>ticket(id).name);
    const swap=f.trade?ticket(f.trade.held).name+' ⇄ '+ticket(f.before[f.trade.at]).name+' · ':'';
    const letter=f.mail.length?' · '+f.mail.map(id=>letters[id].title).join(' + '):'';
    text(swap+ticket(f.play).name+' took '+names.join(', ')+letter,238,y,19,P.cream,'left',666);
    const response=profile.name+(f.diverted?' rerouted to ':' played ')+label(f.reply);
    const fix=f.lesson;
    text(response+' · '+(fix?'Try '+fix.move+'  (improve by '+fix.gain+')':f.rival.taken.map(id=>ticket(id).name).join(', ')),
      238,y+22,16,fix?P.mint:P.soft,'left',666);
    text('+'+f.you.points+'   /   +'+f.rival.points,1008,y+10,21,f.margin>=0?P.mint:P.red);
  });
  button(u,'mail','LETTERS   '+u.book.letters.length+' / 18',332,589,288,49);
  button(u,'back','RETURN',647,589,288,49,'gold');
}

function chooseDuel(u) {
  heading('Choose a rival','One duel, seven hands. Pick a conductor. Your saved journey stays here.');
  crewBook.forEach((p,i)=>{
    const x=234+(i%6)*162,y=244+Math.floor(i/6)*187;
    const hot=hit(u,'quick:'+i,x-77,y-55,154,164,p.name);
    cameo(i+1,x,y,hot?55:49,hot?P.mint:P.gold);
    text(p.name,x,y+74,23,hot?P.mint:P.cream,'center',151,'serif');
    text(p.style,x,y+98,15,P.soft,'center',155);
  });
  text('TRAIN NO.',213,600,16,P.gold,'left',126,'sans',750,1.2);
  text('Type 1–6 digits to replay a deal',213,629,16,P.soft,'left',327);
  plaque(550,582,267,60,'#051820',P.brass);
  text(u.trainNo||'RANDOM',670,612,24,P.cream,'center',186,'serif',700,2);
  tool(u,'erase','×',764,594,38);
  if(u.trainNo){
    button(u,'line','5 STOPS',834,587,113,49,'gold');
    button(u,'line:grand','12 STOPS',962,587,124,49);
  }
  else button(u,'back','BACK',857,587,183,49);
}

function album(u) {
  const suit=Object.keys(suits)[u.shelf];
  heading('The passenger book',u.book.seen.length+' of 36 seen    ·    '+u.book.met.length+' of 12 conductors met');
  for(let i=0;i<4;i++){
    const s=Object.keys(suits)[i];
    button(u,'shelf:'+i,suits[s].name.toUpperCase(),190+230*i,194,210,45,s===suit?'gold':'plain');
  }
  deck.filter(d=>d.suit===suit).forEach(({id,name},i)=>{
    const x=i<5?293+i*173:381+(i-5)*173,y=i<5?337:510;
    const hot=hit(u,'inspect:'+id,x-56,y-80,112,160,name);
    card(id,x,y,hot?118:108,0,hot?P.gold:null);
    if(u.book.seen.includes(id))text('✓',x+53,y-67,24,P.mint);
  });
  button(u,'mail','LETTERS   '+u.book.letters.length+' / 18',355,605,272,42);
  button(u,'back','RETURN',652,605,272,42);
}

function mailbox(u) {
  const l=letters[u.letter];
  const read=u.book.letters.includes(l.id);
  heading('Letters home','Reunite each pair in a duel to refill one spent swap. Letters stay with you.');
  card(l.a,548,291,126,-.08,P.gold);
  card(l.b,732,291,126,.08,P.gold);
  text(ticket(l.a).name+'    &    '+ticket(l.b).name,640,412,23,P.gold,'center',590,'serif');
  const textLine=read?'“'+l.note+'”':'Bring both passengers home to open this letter.';
  text(textLine,640,454,22,P.cream,'center',927,'italic',500);
  text(l.title.toUpperCase()+'    ·    LETTER '+(l.id+1)+' / 18',640,503,17,read?P.mint:P.soft,'center',906,'sans',700,1.8);
  for(let i=0;i<18;i++){
    const x=283+42*i;
    const hot=hit(u,'envelope:'+i,x-19,529,38,38,'Letter '+(i+1));
    const color=i===l.id?P.gold:u.book.letters.includes(i)?P.mint:'#668286';
    rect(x-15,535,30,22,hot?P.cream:color,3);
    line([[x-14,536],[x,548],[x+14,536]],P.ink,2);
    if(i===l.id)line([[x-14,564],[x+14,564]],P.gold,3);
  }
  button(u,'letter:-1','PREVIOUS',245,590,228,48);
  button(u,'back','RETURN',519,590,242,48,'gold');
  button(u,'letter:1','NEXT',807,590,228,48);
}

export function overlay(u) {
  u.targets.length=0;
  rect(0,0,1280,720,'#020a10bd');
  plaque(120,48,1040,627,grad(48,624,'#113442','#061c26','#04141b'),P.gold,32);
  rect(132,60,1016,602,null,23,'#c1985355',1.2);
  if(u.modal==='rules')help(u);
  if(u.modal==='log')logbook(u);
  if(u.modal==='quick')chooseDuel(u);
  if(u.modal==='album')album(u);
  if(u.modal==='mail')mailbox(u);
  if(u.modal==='inspect'){
    const id=u.inspect,d=ticket(id);
    heading(d.name,label(id)+'    ·    '+(u.book.seen.includes(id)?'Met on the line':'Yet to meet'));
    card(id,411,400,260,0,P.gold);
    text('SWAP',610,254,20,P.mint,'left');
    text('Trade for another '+d.rank+' anywhere on the train.',610,292,20,P.cream,'left',478);
    text('EXPRESS',610,350,20,P.mint,'left');
    text('Pull to '+[d.rank-1,d.rank+1].filter(n=>n>=1&&n<=9).map(n=>label(d.suit+n)).join(' or ')+'. Take an extra car.',610,389,19,P.cream,'left',488);
    text('TURNAROUND',610,448,20,P.gold,'left');
    text('Leaves '+d.rank+' fare on the rival’s side.',610,486,20,P.cream,'left');
    button(u,'penpal:'+letterOf(id).id,'LETTER WITH '+ticket(partner(id)).name.toUpperCase(),615,526,371,44);
    button(u,'back','RETURN',615,586,371,46);
  }
  if(u.modal==='menu'||u.modal==='fresh') {
    const fresh=u.modal==='fresh';
    heading(fresh?'Leave the old train?':'At the platform',fresh?'Starting over replaces your '+(u.pendingGrand?'12':'5')+'-stop save only. Your passenger book stays.':u.run.quick?'Quick duel · no progress lost on your main journey':'Journey saved after each departure.');
    cameo(fresh?0:u.profile.id+1,640,283,77);
    button(u,'back',fresh?'KEEP MY ROUTE':'RESUME',442,401,396,61,'gold');
    if(!fresh)button(u,'rules','HOW TO PLAY',442,480,396,54);
    button(u,fresh?'replace':'title',fresh?'START OVER':'TITLE SCREEN',442,557,396,54);
  }
  tool(u,'back','×',1080,77,42);
}
