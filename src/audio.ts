type AudioContextConstructor=new()=>AudioContext;

let audioContext:AudioContext|null=null;
let musicTimer:number|null=null;
let musicStep=0;

const getAudioContext=()=>{
 if(typeof window==='undefined')return null;
 const Context=(window.AudioContext??(window as typeof window&{webkitAudioContext?:AudioContextConstructor}).webkitAudioContext) as AudioContextConstructor|undefined;
 if(!Context)return null;
 if(!audioContext)audioContext=new Context();
 return audioContext;
};

const playTone=(frequency:number,duration:number,type:OscillatorType,gainValue:number,when=0,endFrequency=frequency)=>{
 const context=getAudioContext();
 if(!context)return;
 const start=context.currentTime+when;
 const oscillator=context.createOscillator();const gain=context.createGain();
 oscillator.type=type;oscillator.frequency.setValueAtTime(frequency,start);oscillator.frequency.exponentialRampToValueAtTime(Math.max(35,endFrequency),start+duration);
 gain.gain.setValueAtTime(0.0001,start);gain.gain.exponentialRampToValueAtTime(gainValue,start+0.012);gain.gain.exponentialRampToValueAtTime(0.0001,start+duration);
 oscillator.connect(gain);gain.connect(context.destination);oscillator.start(start);oscillator.stop(start+duration+0.03);
};

export const startBattleMusic=()=>{
 const context=getAudioContext();
 if(!context)return;
 void context.resume();
 if(musicTimer!==null)return;
 musicStep=0;
 const notes=[146.83,174.61,220,261.63,220,174.61,164.81,196];
 const tick=()=>{
  const note=notes[musicStep%notes.length];
  playTone(note,0.42,'triangle',0.028);
  if(musicStep%4===0)playTone(note/2,0.8,'sine',0.018,0,Math.max(40,note/2-8));
  musicStep+=1;
 };
 tick();musicTimer=window.setInterval(tick,520);
};

export const stopBattleMusic=()=>{
 if(musicTimer!==null){window.clearInterval(musicTimer);musicTimer=null}
};

export const playImpactSound=()=>{
 const context=getAudioContext();
 if(!context)return;
 void context.resume();
 playTone(190,0.16,'sawtooth',0.13,0,58);
 playTone(82,0.24,'sine',0.11,0.015,43);
};
