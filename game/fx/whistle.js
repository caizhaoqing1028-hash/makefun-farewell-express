// A whistle, ticket punch, wheel clatter, paper slide and brass chords.
let audio,master;
let muted=false;

export function wakeSound() {
  if (!window.AudioContext) return;
  if (!audio) {
    audio = new AudioContext();
    master=audio.createGain();
    master.gain.value=muted?0:0.34;
    master.connect(audio.destination);
  }
  if (audio.state==='suspended') audio.resume().catch(()=>{});
}

export function mute(value) {
  muted=value;
  if (audio) master.gain.setTargetAtTime(value?0:.34,audio.currentTime,.01);
}

function tone(hz,secs,volume,at=0,kind='sine',end=hz) {
  const start=audio.currentTime+at;
  const osc=audio.createOscillator(), env=audio.createGain();
  osc.type=kind;
  osc.frequency.setValueAtTime(hz,start);
  osc.frequency.exponentialRampToValueAtTime(end,start+secs);
  env.gain.setValueAtTime(.0001,start);
  env.gain.exponentialRampToValueAtTime(volume,start+Math.min(.02,secs*.2));
  env.gain.exponentialRampToValueAtTime(.0001,start+secs);
  osc.connect(env).connect(master);
  osc.start(start);osc.stop(start+secs+.01);
}

function paper(duration,gain,offset=0) {
  const n=Math.floor(audio.sampleRate*duration);
  const buffer=audio.createBuffer(1,n,audio.sampleRate);
  const data=buffer.getChannelData(0);
  let prev=0;
  for (let i=0;i<n;i++) {
    prev=prev*.69+(Math.random()-.5)*.5;
    data[i]=prev*gain*(1-i/n)**2;
  }
  const src=audio.createBufferSource();
  src.buffer=buffer;src.connect(master);src.start(audio.currentTime+offset);
}

export function sound(name) {
  if (!audio||muted) return;
  if(name==='deal') {
    for(let i=0;i<5;i++) {
      paper(.12,.88,.07*i);
      tone(182+i*19,.09,.23,i*.07,'triangle',85);
    }
  } else if(name==='swap') {
    paper(.27,.8);tone(380,.15,.22,0,'triangle',540);tone(680,.33,.22,.10);
  } else if(name==='punch'){
    paper(.065,1.3);tone(165,.12,.4,0,'square',42);
    for(let i=0;i<4;i++) {
      tone(110,.17,.34,.23+i*.17,'triangle',47);
      paper(.08,.8,.24+i*.17);
    }
  } else if(name==='express'||name==='start'){
    for(const f of [392,494,587]) tone(f*.94,.9,.17,0,'sine',f*1.07);
    paper(.66,.15);
  } else if(name==='win'||name==='loss'||name==='draw'){
    const phrase=name==='win'?[392,494,587,784,988,1175,1568]:[392,370,294,196];
    phrase.forEach((hz,i)=>{
      tone(hz,1.18,.27,i*.14,'triangle');
      tone(hz/2,1.8,.19,i*.14);
    });
  } else {
    tone(name==='undo'?298:525,.14,.22,0,'sine',name==='undo'?156:700);
    paper(.064,.5);
  }
}
