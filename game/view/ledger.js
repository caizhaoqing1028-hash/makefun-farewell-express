import {art,c,colors as P,text,rect,plaque,pip,line,grad,ruleLine,cameo} from './ink.js';
import {button,tool,hit} from './controls.js';
import {card} from '../cards/paintTickets.js';
import {deck,ticket,label,suits} from '../cards/passengers.js';
import {crewBook} from '../data/conductors.js';

export function heading(title,subtitle='') {
  text(title,640,105,43,P.gold,'center',975,'serif',800,1);
  text(subtitle,640,148,21,P.soft,'center',947,'italic',500);
  ruleLine(214,177,852);
}

function help(u) {
  if(!u.guide){
    heading('How to take a train','Seven hands. Win the most fare by bringing passengers home.');
    const captions=[
      ['1','READ THE RIGHT END','Rook pulls from the right to his first matching suit.','His punched card is face up. Read the red route before you act.'],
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
    button(u,'practice','GUIDED HAND',222,586,227,51);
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
      ['TIE','More passengers wins, then the last unequal hand. An exact draw gets a rematch.'],
      ['KEYS','1–5 choose   ·   Q W E R T Y swap at cars 1–6   ·   Enter depart   ·   H hint   ·   Z undo'],
      ['','L log   ·   M sound   ·   ? rules   ·   Esc back   ·   Tab / arrows navigate   ·   Space select']
    ];
    rows.forEach(([a,b],i)=>{
      text(a,184,287+i*35,16,P.gold,'left',143);
      text(b,333,287+i*35,17,P.cream,'left',772,'sans',500);
    });
    button(u,'more','BASIC RULES',306,586,298,51);
    button(u,'back','GOT IT',645,586,298,51,'gold');
  }
}

function logbook(u) {
  const {s,profile}=u;
  heading('Conductor’s log',profile.station+'     ·     '+profile.style+'     ·     Journey '+s.seed);
  if(!s.log.length) {
    text('The whistle has yet to sound.',640,249,30,P.cream,'center',870,'serif');
    text(profile.story,640,310,22,P.gold,'center',851,'italic',500);
  }
  s.log.forEach((f,i)=>{
    const y=204+i*53;
    text(i+1,197,y+10,25,P.gold);
    const names=f.you.taken.map(id=>ticket(id).name);
    const swap=f.trade?ticket(f.trade.held).name+' ⇄ '+ticket(f.before[f.trade.at]).name+' · ':'';
    text(swap+ticket(f.play).name+' took '+names.join(', '),238,y,19,P.cream,'left',666);
    text(profile.name+(f.diverted?' rerouted to ':' played ')+label(f.reply)+' · '+f.rival.taken.map(id=>ticket(id).name).join(', '),
      238,y+22,16,P.soft,'left',666);
    text('+'+f.you.points+'   /   +'+f.rival.points,1008,y+10,21,f.margin>=0?P.mint:P.red);
  });
  button(u,'back','RETURN',481,589,318,49,'gold');
}

function chooseDuel(u) {
  heading('Choose a rival','One duel, seven hands. Your saved journey stays on the platform.');
  crewBook.forEach((p,i)=>{
    const x=277+(i%4)*242,y=248+Math.floor(i/4)*187;
    const hot=hit(u,'quick:'+i,x-109,y-57,218,168,p.name);
    cameo(i+1,x,y,hot?56:51,hot?P.mint:P.gold);
    text(p.name,x,y+76,23,hot?P.mint:P.cream,'center',211,'serif');
    text(p.style,x,y+100,15,P.soft,'center',209);
  });
  button(u,'back','BACK',490,590,300,46);
}

function album(u) {
  const suit=Object.keys(suits)[u.shelf];
  heading('The passenger book',u.book.seen.length+' of 36 seen    ·    '+u.book.met.length+' of 8 conductors met');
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
  button(u,'back','RETURN',500,605,280,42);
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
    button(u,'back','RETURN',624,550,290,48);
  }
  if(u.modal==='menu'||u.modal==='fresh') {
    const fresh=u.modal==='fresh';
    heading(fresh?'Leave the old train?':'At the platform',fresh?'Starting over will replace your saved route. Your passenger book stays.':u.run.quick?'Quick duel · no progress lost on your main journey':'Journey saved after each departure.');
    cameo(fresh?0:u.profile.id+1,640,283,77);
    button(u,'back',fresh?'KEEP MY ROUTE':'RESUME',442,401,396,61,'gold');
    if(!fresh)button(u,'rules','HOW TO PLAY',442,480,396,54);
    button(u,fresh?'replace':'title',fresh?'START OVER':'TITLE SCREEN',442,557,396,54);
  }
  tool(u,'back','×',1080,77,42);
}
