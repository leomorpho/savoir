import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {network} from "../../network.js";
export function simulate(c){const spread=c.a===2&&c.b===(c.v?2:1);
 const note=c.mode!==1?(spread?'Retries spread out':'Clients collide again')
  :spread?'Spread out: no spike reproduced':c.a===2?'Synchronized spike reproduced':'Clients collide, but not as asked';
 return {spread,note}}
const spec={controls:[["Wait", ["same delay", "longer delay", "random delay"]], ["Random seed", s=>["failure time",s.v?"app version (shared)":"OS entropy (independent)",s.v?"client identity":"shared seed file"]]],sim:simulate,rounds:[{q:s=>`Clients fail together. ${s.v?'The app version is shared, but each identity is unique':'The seed file is shared, but OS entropy is independent'}. Spread the retries.`,ok:(c,r)=>r.spread,why:"Random waits need independent random sequences. A seed shared by every client can recreate the wave."},{q:s=>`Reproduce a synchronized retry spike despite random delay selection. ${s.v?'Clients share one app version':'Clients share one seed file'} after the outage.`,ok:(c,r)=>c.a===2&&!r.spread,why:"Random delays do not help when every client uses the same random sequence. Shared seed material recreates synchronized spikes."}],real:"Jitter works by decorrelating arrivals, not by merely increasing their delay."};
export const {tasks,figures,button,result,controls}=network(spec);
// The failure time also makes a shared seed; the answer shown is the one the question tells about.
tasks.adapt.answer=s=>({a:2,b:s.v?1:2});
// Six clients that failed together, and the moments at which their retries reach a service with room for two at once.
const X=[0,1,2,3,4,5].map(i=>-4+i*1.15),CZ=-3.3,SZ=1.2,GREY=C.mute;
// a die is a client's source of random numbers: one each, or the same one for all
function die(k,x,z,turn){const o=k.group(x,.27,z),dot=k.mat(C.dark);k.box(o,.5,.5,.5,.1,k.mat(C.white),0,0,0);for(let i=0;i<=turn%3;i++)k.box(o,.1,.04,.1,.02,dot,(i-turn%3/2)*.14,.26,0);o.rotation.y=turn*.5;return o}
function draw(k,c){
 const own=c.b===(c.v?2:1);
 X.forEach((x,i)=>{k.person(x,CZ,GREY);if(own)die(k,x,CZ+1.1,i);else k.link([x,CZ+.3],[-1.1,CZ+1.5],GREY,.09)});
 if(!own)die(k,-1.1,CZ+1.5,0).scale.setScalar(1.5);
 const balls=X.map(x=>k.ball(x,2.35,CZ,C.white,.27));
 X.forEach(x=>k.slab(x,SZ,1,1.1,C.pale));
 const line=k.group(-1.1,0,SZ-.65),m=k.mat(GREY);k.box(line,6.9,.07,.07,.03,m,0,1.33,0);for(const d of [-3.45,3.45])k.box(line,.09,1.33,.09,.03,m,d,.66,0);
 const rack=k.rack(3.8,SZ-.2);
 k.label('failed together',3.6,2,CZ,'');k.label('room for 2',-3.8,1.75,SZ-.65,'pill');k.label('time of retry',-1.1,0,SZ+1.25,'');
 return {balls,rack};
}
async function act(k,c,{balls,rack}){
 const r=simulate(c),slot=r.spread?[3,0,5,1,4,2]:Array(6).fill([2,4,3][c.a]),high=Array(6).fill(0),clock=k.ball(X[0]-.6,.3,SZ+.75,C.dark,.16);
 for(let t=0;t<6;t++){
  await k.move(clock,[X[t],.3,SZ+.75],230);
  const now=balls.filter((b,i)=>slot[i]===t);
  await Promise.all(now.map(async(b,i)=>{
   const n=high[t]++;await k.wait(i*70);await k.move(b,[X[t],.5+n*.56,SZ],380,1);
   await k.tint(b.m,n<2?C.green:C.red,120);
  }));
  if(now.length>2){rack.lamp('bad');await Promise.all([k.shake(rack),...now.map(b=>k.shake(b))])}
 }
 await k.wait(300);
 return {...r,ok:spec.rounds[c.mode||0].ok(c,r)};
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 repair:(s,c)=>{const good=c.b===(c.v?2:1);
  if(c.a!==2)return (c.a===0?'All six clients waited the same time and came back together. ':'A longer wait only moved the crowd later. All six still came back together. ')
   +(good?'Your source differs per client, but no random wait used it.':'The service has room for 2, so 4 failed.');
  return c.b===0?'The waits were random, but every client seeded them with the same failure time. All six drew the same wait and collided again.'
   :'The waits were random, but every client drew them from the same '+(c.v?'app version':'seed file')+'. All six got the same wait and collided again.';},
 adapt:(s,c)=>c.a!==2?(c.a===0?'The six clients did collide, but only because they all waited the same time. The task is a spike that happens even with random waits.'
    :'The clients collided later, but only because they all got the same longer wait. No random choice was involved, which the task asks for.')
  :'Each client had its own source of random numbers, so the six retries landed at different moments. No spike happened.',
};
