// Every sounding animation without a browser: its score can be played, its options differ, and chords are what their names say.
//   node decks/music/checks/animations.js [concept ...]
import fs from 'node:fs';
import {kinds} from '../anim/index.js';
import {transform} from '../anim/motif.js';
import {midi,viewAt} from '../../../cards/player.js';
const root=new URL('../concepts/',import.meta.url),only=process.argv[1].endsWith('animations.js')?process.argv.slice(2):[];
const bad=[];let views=0,cards=0;
const TONES={'':[0,4,7],m:[0,3,7],dim:[0,3,6],aug:[0,4,8],7:[0,4,7,10],maj7:[0,4,7,11],m7:[0,3,7,10],m7b5:[0,3,6,10],dim7:[0,3,6,9],mmaj7:[0,3,7,11],6:[0,4,7,9],m6:[0,3,7,9],
 sus4:[0,5,7],sus2:[0,2,7],'7sus4':[0,5,7,10],add9:[0,2,4,7],9:[0,2,4,7,10],maj9:[0,2,4,7,11],m9:[0,2,3,7,10],11:[0,2,4,5,7,10],m11:[0,2,3,5,7,10],13:[0,2,4,7,9,10],'7b9':[0,1,4,7,10],'7#9':[0,3,4,7,10],'7#11':[0,4,6,7,10],'maj7#11':[0,4,6,7,11],5:[0,7]};
// 'F#m7/A' -> root, tones and bass as pitch classes; null when the text is not a chord symbol
export function chord(text){
 const m=/^([A-G][#b♯♭]?)([a-z0-9#♯♭°ø+]*)(?:\/([A-G][#b♯♭]?))?$/.exec(text);if(!m)return null;
 const plain=s=>s.replace(/♯/g,'#').replace(/♭/g,'b'),q=plain(m[2]).replace('°7','dim7').replace('°','dim').replace('ø7','m7b5').replace('ø','m7b5').replace('+','aug');
 if(!(q in TONES))return null;
 const base=midi(plain(m[1])+'4');return {tones:TONES[q].map(x=>(base+x)%12),third:q==='5'?null:(base+TONES[q].find(x=>[2,3,4,5].includes(x)&&(x>2||q==='sus2')))%12,bass:midi(plain(m[3]||m[1])+'4')%12,slash:!!m[3]};
}
for(const id of fs.readdirSync(root).sort()){
 if(only.length&&!only.includes(id))continue;
 const {animations}=JSON.parse(fs.readFileSync(new URL(id+'/exercises.json',root)));if(!animations)continue;
 cards++;
 for(const [name,spec] of Object.entries(animations)){
  const heard=new Set();
  const n=spec.options?spec.options.length:1;
  for(let i=0;i<n;i++){
   const v=viewAt(spec,i),say=(ok,t)=>ok||bad.push(`${id}, ${name}, ${v.label||'only view'}: ${t}`);
   views++;
   try{
    const s=kinds[spec.kind].score(v);
    say(s.end>1&&s.end<=20,`lasts ${s.end.toFixed(1)} s, it needs 1 to 20`);
    say(s.notes.length>0,'makes no sound');
    for(const x of s.notes){
     say(x.t>=0&&x.d>0&&x.t+x.d<=s.end+.01,'a note lies outside the time of the animation');
     if(x.p!=null)say(x.p>=36&&x.p<=88,'pitch '+x.p+' is outside C2 to E6');
    }
    const key=JSON.stringify(s.notes.map(x=>[x.t.toFixed(2),x.d.toFixed(2),x.p,x.hit,x.g]));
    say(!heard.has(key)||v.same,'sounds the same as another option (if that is the point, set "same": true)');heard.add(key);
    if(spec.kind==='motif'){
     // the operations do what their names say, tried on this very motif
     const same=(a,b,t)=>say(JSON.stringify(a)===JSON.stringify(b),t),sounding=ops=>transform(v.notes,ops).filter(n=>n.p!=null);
     const moves=(ops,by=1,of='p')=>sounding(ops).slice(1).map((n,i)=>(n[of]-sounding(ops)[i][of])*by+0),events=ops=>transform(v.notes,ops).map(n=>[n.p,n.beats]);
     same(moves([['invert']]),moves([],-1),'invert does not negate every interval');
     same(events([['invert'],['invert']]),events([]),'two inversions do not cancel');
     same(events([['reverse']]),events([]).reverse(),'reverse does not reverse the events');
     same(moves([['up',3]]),moves([]),'up changes an interval');
     same(moves([['up',3]],1,'l'),moves([],1,'l'),'up changes the name of an interval');
     same(events([['stretch',2]]),events([]).map(([p,b])=>[p,b*2]),'stretch changes the proportions');
     for(const ops of v.statements||[[]])for(const n of transform(v.notes,ops))if(n.p!=null)say(midi(n.name)===n.p,`${n.name} is spelled wrong`);
    }
    if(spec.kind==='wheel'){
     const inside=p=>p>=0&&p<v.steps;
     say(v.rings.length>=1&&v.rings.length<=3,'a wheel has 1 to 3 rings');
     for(const r of v.rings){
      say(['low','high','snare','hat','tick'].includes(r.sound),'unknown sound '+r.sound);
      say(r.hits.every(inside),`${r.name}: a hit lies outside 0 to ${v.steps}`);
      say((r.accents||[]).every(a=>r.hits.includes(a)),`${r.name}: an accent is not one of the hits`);
      say((r.ties||[]).every(([a,z])=>r.hits.includes(a)&&z>a&&z<=v.steps),`${r.name}: a tie starts on a hit and ends by the top`);
     }
     say((v.silent||[]).every(p=>inside(p)&&!v.rings[0].hits.includes(p)),'a silent position is outside the circle or also sounds on the outer ring');
     say((v.count||[]).every(([p])=>inside(p)),'a count lies outside the circle');
     if(v.groups)say(Math.abs(v.groups.reduce((a,x)=>a+x,0)-v.steps)<.001,`the groups add up to ${v.groups.reduce((a,x)=>a+x,0)}, not ${v.steps}`);
    }
    if(spec.kind==='threads'){
     const long=v.voices.map(l=>l.reduce((a,x)=>a+x[1],0)),total=(v.labels||[]).reduce((a,x)=>a+x[1],0);
     say(new Set(long.map(x=>x.toFixed(3))).size===1,'the voices do not last equally long: '+long);
     if(v.labels)say(Math.abs(total-long[0])<.001,`the labels last ${total} beats, the voices ${long[0]}`);
     // chords: only for labels that are chord symbols, unless the view has a reason in "free"
     let b=0;
     for(const [text,beats] of v.labels||[]){
      const c=chord(text);
      if(c&&!v.free){
       const at=v.voices.map(l=>{let t=0;return l.filter(([p,d])=>{const on=t<b+beats-.001&&t+d>b+.001;t+=d;return on&&p!=null}).map(([p])=>midi(p))}).flat();
       const pcs=at.map(p=>p%12),odd=at.filter(p=>!c.tones.includes(p%12)&&!(c.slash&&p%12===c.bass));
       say(!odd.length,`${text}: pitch ${odd} is not in the chord`);
       if(c.third!=null)say(pcs.includes(c.third),`${text}: its third is missing`);
       if(c.slash)say(Math.min(...at)%12===c.bass,`${text}: the lowest note is not the one after the slash`);
      }
      b+=beats}
    }
   }catch(e){say(false,e.message)}
  }
 }
}
if(bad.length){console.error(bad.join('\n'));process.exitCode=1}
console.log(cards+' animated cards, '+views+' views, '+Object.keys(kinds).length+' kinds');
