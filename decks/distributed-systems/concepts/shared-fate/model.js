import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {network} from "../../network.js";
export function simulate(c){const separated=c.a===1,staged=c.b!==0,capacity=c.b!==2;return {separated,staged,capacity,note:separated&&staged&&capacity?'One copy keeps serving':c.a===2?'Shared bug took both down':!staged?'Bad update took both down':separated?'Survivor overloaded, both down':'Power cut took both down'}}
const spec={controls:[["Placement", ["same rack", "separate sites", "same software"]], ["Rollout", ["all at once", "staged", "staged, copies full"]]],sim:simulate,rounds:[{q:s=>`Survive both a site outage and a bad setting during ${s.v?'the evening':'the morning'} rollout. Keep one capable copy outside each failure.`,ok:(c,r)=>r.separated&&r.staged&&r.capacity,why:"Separate sites address physical failures. Staged rollout addresses shared configuration failures. The survivor also needs capacity."},{q:s=>`Two copies exist. Reproduce both failing together through ${s.v?'a shared deployment despite separate sites':'a shared rack despite a staged rollout'}.`,ok:(c,r)=>c.v?c.a===1&&c.b===0:c.a===0&&r.staged,why:"Separating one failure domain leaves others. Separate sites can share a broken rollout, while staged updates cannot protect two copies on a failed rack."}],real:"Redundancy must be evaluated against specific shared causes and the survivor\u2019s capacity."};
export const {tasks,figures,button,result,controls,judge}=network(spec);
// Two copies, each with four places for requests. Whatever they stand on or run is shared fate: a bad update, then a power cut.
const X=[-2.6,2.6],Z=-2.4,LZ=-.5,NEUTRAL=C.mute;
function draw(k,c){
 const one=c.a===0,full=c.b===2;
 const grounds=one?[k.slab(0,-1.6,9,3.8)]:X.map(x=>k.slab(x,-1.6,4,3.8));
 (one?[0]:X).forEach((x,i)=>k.label(one?'one rack':'site '+(i+1),x,.3,.95,''));
 const racks=X.map(x=>k.rack(x,Z,C.blue));
 let soft;
 if(c.a===2){soft=k.group(0,.35,Z);soft.m=k.mat(C.dark);k.box(soft,3.5,.4,.5,.1,soft.m,0,0,0);k.label('same software',0,1.15,Z,'pill')}
 const slot=(i,n)=>[X[i]-1.05+n*.7,.34,LZ];
 const load=X.map((x,i)=>[0,1,2,3].map(n=>{
  const [a,,z]=slot(i,n),pit=k.group(a,.24,z);k.box(pit,.58,.04,.58,.015,k.mat(NEUTRAL),0,0,0);
  if(n>1&&!full)return;
  const o=k.group(...slot(i,n));o.m=k.mat(full?C.gold:C.white);k.box(o,.45,.3,.45,.08,o.m,0,0,0);return o}).filter(Boolean));
 // the bad update, waiting above what it will reach first
 const bad=(c.a===2?[[0,3.1]]:c.b===0?X.map(x=>[x,3.2]):[[X[0],3.2]]).map(([x,y])=>{const o=k.group(x,y,Z);o.m=k.mat(C.red);k.box(o,.65,.65,.65,.12,o.m,0,0,0);return o});
 const news=bad.length?k.label('bad update',bad[0].position.x,bad[0].position.y+.85,Z,'pill'):null;
 if(full)k.label('no spare room',0,.1,1.9,'pill gold');
 return {racks,grounds,soft,load,slot,bad,news};
}
async function act(k,c,{racks,grounds,soft,load,slot,bad,news}){
 news?.set('','none');
 const up=[true,true],kill=i=>{up[i]=false;racks[i].down();load[i].forEach(o=>k.tint(o.m,C.red));return k.shake(racks[i])};
 const say=(t,cls)=>k.label(t,0,4.1,Z,'pill '+cls);
 await Promise.all(bad.map(o=>k.move(o,soft?[0,.75,Z]:[o.position.x,1.9,Z],650)));
 if(soft&&bad.length){k.tint(soft.m,C.red);await Promise.all([kill(0),kill(1)])}
 else if(bad.length)await Promise.all(bad.map((o,i)=>kill(i)));
 await k.wait(350);
 if(!soft&&c.b!==0){                       // staged: only the first copy had it, so it is taken back
  bad.forEach(k.remove);const n=say('update stopped','green');await k.wait(500);up[0]=true;racks[0].up();load[0].forEach(o=>k.tint(o.m,C.white));await k.wait(450);n.set('','none');
 }
 if(up[0]||up[1]){
  const cut=c.a===0?[0,1]:[0];
  k.label('power cut',c.a?X[0]:0,3,Z,'pill off');
  grounds.slice(0,1).forEach(s=>k.tint(s.m,C.off));await Promise.all(cut.map(kill));
  if(c.a===1){                             // the requests move to the other copy
   const base=load[1].length;
   await Promise.all(load[0].map((o,n)=>{const [x,,z]=slot(1,(base+n)%4),y=base+n>3?.7:.34;k.tint(o.m,c.b===2?C.gold:C.white);return k.move(o,[x,y,z],650,1.4)}));
   if(c.b===2){load[1].push(...load[0]);await kill(1)}else [...load[0],...load[1]].forEach(o=>k.tint(o.m,C.green));
  }
 }
 await k.wait(200);
 if(up[1])k.label('still serving',X[1],3,Z,'pill green');else say('both down','bad');
 await k.wait(400);
 return judge(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
const together=c=>c.a===0?(c.b===0?'Both copies shared a rack and got the new setting together. One power cut or one bad setting takes both down.'
   :c.b===1?'The staged rollout stopped the bad setting, but both copies sit in one rack, so one power cut took both down.'
   :'Both copies sit in one rack, so one power cut took both. Copies that are already full also could not take over extra work.')
 :c.a===1?(c.b===0?'Separate sites survive an outage, but the bad setting reached both copies at once and took both down.'
   :'Sites were separate and the rollout staged, but the other copy was already full. It could not take the extra work and failed too.')
 :c.b===0?'The copies share software and got the change at once, so one shared bug took both down. They were not placed in separate sites.'
 :c.b===1?'The rollout was staged, but the copies were set to share software, not to sit in separate sites. One shared bug took both down.'
 :'The copies share software, so one bug took both down. They are not in separate sites, and a full copy has no room for extra work.';
export const miss={
 repair:(s,c)=>together(c),
 adapt:(s,c)=>c.a===2?(s.v?'Both failed from a bug in software they share, not from one rollout reaching copies in separate sites.'
   :'A shared bug took both down, but the question is about copies in one rack'+(c.b?'.':', and the rollout was not staged either.'))
  :s.v?(c.a===0?(c.b===0?'Both can fail here, but they sit in one rack. The question asks to take down copies in separate sites with one rollout.'
     :'With a staged rollout, only a power cut in the shared rack takes both. The question asks for a rollout that hits separate sites.')
    :c.b===1?'The staged rollout stopped the bad setting at the first site, so the other copy kept serving. Both did not fail.'
    :'Both went down because the other copy was already full. The question asks for one rollout reaching both sites at once.')
  :c.a===0?'Both sat in one rack, but the change also went to both at once. The question asks to show that a staged rollout cannot save a rack.'
  :c.b===0?'Both failed through the rollout, but they sit in separate sites. The question asks for a shared rack, with the rollout staged.'
  :c.b===1?'Separate sites and a staged rollout kept one copy serving, so nothing took both down.'
  :'Both failed because the other copy was full, not because of a rack. These two copies sit in separate sites.',
};
