// Every kind of compute has its own contract. A job walks from Start to Done, one piece at a time.
// run: 'function' (each run is stopped after 3 pieces) | 'spot' (cheap, taken back once, after 4) | 'machine' (yours, never stopped).
// save: progress is stored after each piece. job: 'long' (6 pieces) | 'short' (2).
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,place} from '../../../../cards/steps.js';
import {flag,brick} from '../../../../cards/parts.js';
export const PIECES={long:6,short:2},STOP={function:3,spot:4,machine:99};
export function sim({run,save=false,job='long'}){
 const n=PIECES[job],stop=STOP[run],hit=n>stop;
 const finishes=!hit||save||run==='spot';
 return {n,hit,finishes,redone:hit&&!save?stop:0};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const at=(s,c)=>({...c,...s.preset});
const full=(s,c)=>{
 const k={...c,...s.preset};
 if(c.task==='fix')Object.assign(k,{run:c.plan==='save'?'spot':c.plan,save:c.plan==='save'});
 return k;
};
export const tasks={
 fix:{
  make(r){const job=pick(r,['long','short']),preset={job};
   return {...preset,preset,task:'fix',plan:'spot',show:['plan']}},
  q:s=>s.job==='long'?'A 1 hour job. A function stops after 15 minutes, and spot is cheap but can be taken back. Run it without doing work again.'
   :'A 2 minute job runs a few times a day. Pay nothing between jobs, and write no code you do not need.',
  solved:(s,c)=>c.plan===(s.preset.job==='long'?'save':'function'),
  answer:s=>({plan:s.preset.job==='long'?'save':'function'}),
  why:s=>s.preset.job==='long'?'With progress saved, the next spot machine carries on where the last one stopped.'
   :'A short job fits inside the time limit and costs nothing between runs.',
  real:'Ask how long it runs, how often, and what happens if it stops halfway. Then choose where it runs.'},
 break:{
  make(r){const want=pick(r,['never','twice']),preset={want,save:false,job:'long'};
   return {...preset,preset,task:'break',run:'machine',show:['run']}},
  q:s=>'A long job saves no progress. '+(s.want==='never'?'Run it where it will never finish.':'Run it where it does finish, but some work is done twice.'),
  solved:(s,c)=>{const r=sim(full(s,c));return s.preset.want==='never'?!r.finishes:r.finishes&&r.redone>0},
  answer:s=>({run:s.want==='never'?'function':'spot'}),
  why:s=>s.want==='never'?'Each run is stopped at the time limit and starts again from nothing.'
   :'Spot capacity is taken back once, and the job repeats the work it had done.',
  real:'A lower price or less to manage does not remove a limit. It moves the work of coping with it to you.'},
};
export const figures={contract:{run:'function',save:false,job:'long',show:['run']}};
export const button='Start the job';
export const settings=s=>shown([
 choices('run','Run on',{function:'Function',spot:'Spot machine',machine:'Own machine'}),
 choices('plan','Run on',{function:'A function',spot:'Spot',save:'Spot, saving progress'}),
],s);

// The job is a road of pieces from front to back.
export function timeline(g,c){
 c=c.task?full(c,c):c;
 const r=sim(c),{n}=r,stop=STOP[c.run],Z=i=>4.6-i*1.75,END=Z(n)-.6;
 const tiles=Array.from({length:n},(_,i)=>g.slab(0,Z(i+1)+.35,3,1.55,C.mist,.16));
 g.label('Start',-3,0,5.6);
 g.label('Done',-3,0,END);flag(g,1.9,END,C.purple);
 const where=g.label('',3.4,0,Z(Math.min(stop,n)));
 if(r.hit){brick(g,0,.3,Z(stop)-.5,3.6,.45,.22,C.gold);where.set(c.run==='function'?'Time limit':'Taken back')}
 let worker=g.person(0,5.6,C.blue);
 const flags=[];
 // walk over the pieces from..to, leaving them done
 const walk=(from,to,a)=>{
  for(let i=from;i<to;i++){tiles[i].m.color.set(C.sky);if(c.save)flags[i]||(flags[i]=g.disc(-1.05,.16,Z(i+1)+.35,.3,.22,C.green))}
  place(g,worker,0,.16,Z(to)+.35,a);
 };
 const first=Math.min(stop,n),ok=c.task?tasks[c.task].solved(c,c):r.finishes&&!r.redone;
 return steps(r,ok,'A job of '+(n>2?'six pieces':'two pieces')+' starts.'+(c.save?' Each finished piece is saved.':''),[
  a=>{
   walk(0,first,a);
   if(!r.hit){return n>2?'Nothing stops the job on your own machine.':'The job is short enough to finish in one go.'}
   return c.run==='function'?'The function reaches its time limit after three pieces.':'The provider takes the spot machine back.';
  },
  a=>{
   if(!r.hit){walk(first,n,a);return 'It reaches the end.'}
   g.remove(worker);
   const from=c.save?first:0;
   if(!c.save)tiles.forEach(t=>t.m.color.set(C.mist));
   worker=g.person(0,c.save?Z(from)+.35:5.6,C.blue);
   if(a)g.hop(worker);
   return c.save?'A new one starts and reads what was saved.':'A new one starts, and nothing of the work is left.';
  },
  a=>{
   if(!r.hit){worker.m.color.set(C.green);if(c.run==='machine')return n>2?'Done. You also pay for and look after that machine when idle.':'Done, but you pay for this machine all day.';
    return c.run==='spot'?'Done on cheap capacity before anybody took it back.':'Done, and nothing to pay until the next job.'}
   if(!r.finishes){walk(0,first,a);worker.m.color.set(C.red);return 'It stops at the same limit every time. It never finishes.'}
   walk(c.save?first:0,n,a);worker.m.color.set(C.green);
   return c.save?'Done. No piece was worked twice.':'Done, but the first '+r.redone+' pieces were worked twice.';
  },
 ],1500);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{
  if(s.preset.job==='long')return c.plan==='function'?'The function is stopped at its limit and starts from nothing again, so this job never ends.'
   :'The job ends, but the spot machine was taken back and the work it had done was repeated.';
  return c.plan==='save'?'The job is far shorter than the limit, so code that saves progress is never used.':'A spot machine waiting for files is paid for while idle, and can be gone when one arrives.';
 },
 break:(s,c)=>{
  const r=sim(full(s,c));
  if(s.preset.want==='never')return r.redone?'The spot machine is taken back only once, so the second attempt gets to the end.':'Your own machine is not stopped, so the job simply finishes.';
  return !r.finishes?'The function never gets past its limit, so the job does not finish at all.':'Your own machine is not stopped, so no work is done a second time.';
 },
};
