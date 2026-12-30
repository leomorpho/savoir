// Sound for the player: one score in, one clock out. core.js owns the audio context, the samples and the rule that one thing sounds at a time.
// A note is {t, d, p, g}: start and length in seconds, MIDI pitch, loudness from 0 to 1. Instead of p it can have
// hit: 'low', 'high', 'snare', 'hat' or 'tick', or clip: the media name of a recording.
const page=()=>window.__mcatSound;
const pause=ms=>new Promise(r=>setTimeout(r,ms));

function hit(ac,out,kind,t,keep){
 const g=ac.createGain();g.connect(out);
 const fade=(peak,s)=>{g.gain.setValueAtTime(peak,t);g.gain.exponentialRampToValueAtTime(.0008,t+s)};
 const tone=(type,from,to,s)=>{const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+s*.6);o.connect(g);o.start(t);o.stop(t+s);keep(o)};
 const noise=(type,freq,s)=>{
  const b=ac.createBuffer(1,Math.ceil(ac.sampleRate*s),ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  const n=ac.createBufferSource(),f=ac.createBiquadFilter();n.buffer=b;f.type=type;f.frequency.value=freq;n.connect(f).connect(g);n.start(t);keep(n)};
 if(kind==='low'){fade(.9,.24);tone('sine',150,48,.24)}
 else if(kind==='high'){fade(.4,.09);tone('triangle',1250,900,.09)}
 else if(kind==='snare'){fade(.5,.16);noise('highpass',1400,.16);tone('triangle',220,160,.1)}
 else if(kind==='hat'){fade(.22,.05);noise('highpass',7000,.05)}
 else{fade(.16,.035);tone('sine',1700,1600,.035)}
}
export const recording=name=>page().load(name,null);
export function preload(score){
 const S=page();if(!S||typeof fetch!=='function')return;
 for(const name of needed(S,score))S.load(name,null).catch(()=>{});
}
function needed(S,{notes,inst='piano'}){
 const names=new Set();
 for(const n of notes)if(n.clip)names.add(n.clip);else if(n.p!=null){const m=S.near(n.p);if(m!=null)names.add(S.sample(inst,m))}
 return [...names];
}
const crowd=notes=>Math.max(1,...notes.map(n=>notes.filter(x=>x.t<=n.t+.01&&x.t+x.d>n.t+.01).length));

// Must be called from a tap. Resolves to a clock, or to null when something else took over while it loaded.
export async function start(score,from=0){
 const S=page(),began=performance.now();
 const silent={time:()=>from+(performance.now()-began)/1000,on:()=>true,stop(){}};
 if(!S)return silent;
 S.halt();
 const me=S.AU.cur={key:'player:'+began,playing:true},on=()=>S.AU.cur===me&&me.playing;
 S.unmute();
 let ac=S.ctx();
 if(!ac)return silent;
 if(ac.state!=='running'&&ac.state!=='suspended')ac=S.ctx(true)||ac;
 const ready=Promise.resolve(ac.resume()).catch(()=>{}),bufs={},{inst='piano'}=score;
 const loads=needed(S,score).map(n=>S.load(n,null).then(b=>{bufs[n]=b},()=>{}));
 await Promise.all([Promise.race([ready,pause(600)]),Promise.race([Promise.all(loads),pause(1500)])]);
 if(!on())return null;
 if(ac.state!=='running'){me.playing=false;return {...silent,on:()=>true}}
 const master=ac.createGain(),zero=ac.currentTime+.08-from,keep=n=>S.AU.nodes.push(n);
 master.gain.value=.85;master.connect(ac.destination);S.AU.masters.push(master);
 const share=1/Math.sqrt(crowd(score.notes.filter(n=>n.p!=null)));
 for(const n of score.notes){
  const end=n.t+n.d;if(end<=from+.02)continue;
  const at=zero+Math.max(n.t,from),skip=Math.max(0,from-n.t),d=n.d-skip,out=ac.createGain();
  if(n.hit){if(!skip){out.gain.value=n.g??1;out.connect(master);hit(ac,out,n.hit,at,keep)}continue}
  out.gain.value=(n.g??1)*(n.clip?1:share);out.connect(master);
  const near=n.clip?null:S.near(n.p),buf=bufs[n.clip||(near!=null&&S.sample(inst,near))];
  if(!buf){if(n.p!=null)S.voice(ac,out,440*2**((n.p-69)/12),at,d,inst==='strings'||inst==='organ'?inst:'piano');continue}
  const src=ac.createBufferSource(),g=ac.createGain(),rate=n.clip?1:2**((n.p-near)/12);
  src.buffer=buf;src.playbackRate.value=rate;src.connect(g).connect(out);
  g.gain.setValueAtTime(1,at+d);g.gain.linearRampToValueAtTime(.0001,at+d+.12);
  src.start(at,skip*rate);src.stop(at+d+.14);keep(src);
 }
 return {time:()=>ac.currentTime-zero-(ac.outputLatency||0),on,stop(){if(on())S.halt()}};
}

// Keys under a finger. There is no clock here, and no wait once the sound is awake. A new note ends the one before.
// The phone's audio stays on for a moment between notes: switching it on again for each one is what a finger notices.
const decoded={},REST=10000,LEAD=.025;   // LEAD: the silence at the start of every sample, in seconds
let keys=null,last=null,rest=0;
const sampleOf=(S,p)=>{const m=S.near(p);return m==null?null:S.sample('piano',m)};
export function warm(pitches){
 const S=page();if(!S||typeof fetch!=='function')return Promise.resolve();
 return Promise.all([...new Set(pitches.map(p=>sampleOf(S,p)))].filter(n=>n&&!decoded[n]).map(n=>S.load(n,null).then(b=>{decoded[n]=b},()=>{})));
}
export const awake=()=>page()?.ctx()?.state==='running';
// Must be called from a tap, unless the sound is awake already.
export async function strike(pitches){
 const S=page();let ac=S&&S.ctx();if(!ac)return;
 if(!keys||S.AU.cur!==keys||!keys.playing){S.halt();keys=S.AU.cur={key:'keys',playing:true}}
 const me=keys,on=()=>S.AU.cur===me&&me.playing;
 S.unmute();clearTimeout(rest);rest=setTimeout(()=>{if(on())S.halt()},REST);
 if(ac.state!=='running'){
  if(ac.state!=='suspended')ac=S.ctx(true)||ac;
  await Promise.race([ac.resume().catch(()=>{}),pause(600)]);
 }
 if(pitches.some(p=>sampleOf(S,p)&&!decoded[sampleOf(S,p)]))await Promise.race([warm(pitches),pause(800)]);
 if(!on()||ac.state!=='running')return;
 const t=ac.currentTime,out=ac.createGain(),loud=.85/Math.sqrt(pitches.length);
 if(last&&last.ac===ac){last.out.gain.cancelScheduledValues(t);last.out.gain.setTargetAtTime(0,t,.02);for(const n of S.AU.nodes)try{n.stop(t+.15)}catch(e){}}
 last={ac,out};S.AU.masters=[out];S.AU.nodes=[];
 out.connect(ac.destination);out.gain.setValueAtTime(loud,t);out.gain.setValueAtTime(loud,t+1.1);out.gain.linearRampToValueAtTime(.0001,t+1.45);
 for(const p of pitches){
  const buf=decoded[sampleOf(S,p)];
  if(!buf){S.voice(ac,out,440*2**((p-69)/12),t,1.4,'piano');continue}
  const src=ac.createBufferSource();src.buffer=buf;src.playbackRate.value=2**((p-S.near(p))/12);
  src.connect(out);src.start(t,LEAD);S.AU.nodes.push(src);
 }
}
