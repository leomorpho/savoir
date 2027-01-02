// A target, three traders outside the sanctions, and what an honest verdict needs. Pure rules, then the map.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options} from '../../../../cards/steps.js';
import {page} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
const NAMES=['A','B','C'];
// join: 0 nobody, else the trader that joins. buyer: the one trader that still buys the target's oil.
export function sim({join=0,buyer=1}){return {open:join!==buyer+1,join}}
// result 0: capacity slowed, policy unchanged. 1: policy changed, capacity as before.
export function verdict({result=0,when=0,aim=0}){
 const met=aim===0?result===1:result===0;
 return {honest:when===1,met,success:when===1&&met};
}
const ROLES=buyer=>NAMES.map((n,i)=>n+(i===buyer?' buys its oil':i===(buyer+1)%3?' sells it toys':' does not trade with it'));
export const tasks={
 door:{
  make:r=>({task:'door',buyer:pick(r,[0,1,2]),join:0,show:['join']}),
  q:s=>'A group sanctions an oil exporter. Outside it, '+ROLES(s.buyer).join(', ')+'. Which trader’s joining would most shrink the way around?',
  solved:(s,c)=>!sim(c).open,
  answer:s=>({join:s.buyer+1}),
  why:s=>'Trader '+NAMES[s.buyer]+' is the door the oil goes through. The others carry none of that income.',
  real:'A gap in the senders’ unity weakens the pressure.'},
 aim:{
  make:r=>({task:'aim',result:pick(r,[0,1]),when:0,aim:0,show:['when','aim']}),
  q:s=>(s.result?'The target changed its policy, but its capacity did not fall.':'The target’s investment slowed, but its policy did not change.')+' When and what aim must have been stated for this to count honestly as success?',
  goals:[
   {t:'the aim was written before the result',ok:c=>c.when===1},
   {t:'the result meets that aim',ok:c=>verdict(c).met}],
  solved:(s,c)=>verdict(c).success,
  answer:s=>({when:1,aim:s.result?0:1}),
  why:s=>'The aim must be fixed before the outcome, then matched to it. Here it was '+(s.result?'changing the policy.':'limiting later capacity.'),
  real:'An aim changed only after the first one fails can excuse almost any result.'},
};
export const figures={leak:{join:0,buyer:1,show:['join']}};
export const button='Squeeze the target';
export const settings=s=>shown([
 options('join','Joins',['Nobody',...NAMES.map(n=>'Trader '+n)]),
 options('when','Aim written',['After','Before']),
 options('aim','Aim',['Change policy','Limit capacity']),
],s);
export function timeline(g,c){
 if(c.task==='aim')return judge(g,c);
 const r=sim(c),buyer=c.buyer??1,X=[-3.6,0,3.6];
 g.disc(0,0,-1.8,1.2,.4,C.gold);g.label('Target',0,0,-4);
 g.box(g.group(0,.4,-1.8),.5,.9,.5,.06,g.mat(C.dark),0,.45,0);
 const joined=i=>c.join===i+1;
 const traders=X.map((x,i)=>{const s=g.slab(x,2.4,2,1.4,joined(i)?C.sky:C.mist,.25);g.label(NAMES[i]+(i===buyer?' · oil':i===(buyer+1)%3?' · toys':' · none'),x,0,3.8);return s});
 const lines=X.map((x,i)=>i===buyer||i===(buyer+1)%3?g.link([x*.25,-.9],[x*.9,1.6],C.steel,.18):null);
 const flow=g.label('',0,0,.4,'num none');
 const events=[
  a=>{
   if(c.join){const b=g.group(X[c.join-1],a?3:.25,1.2);g.box(b,1.6,.35,.2,.05,g.mat(C.red),0,.18,0);if(a)g.move(b,[X[c.join-1],.25,1.2],500)}
   return c.join?'Trader '+NAMES[c.join-1]+' joins and stops dealing with the target.':'Only the original senders apply pressure.';
  },
  a=>{
   const l=lines[buyer];
   if(joined(buyer)){if(a)g.tint(l.m,C.red);else l.m.color.set(C.red);return 'The oil route is closed.'}
   l.m.color.set(C.green);
   return 'Oil still reaches Trader '+NAMES[buyer]+', and income flows.';
  },
  a=>{
   if(r.open){for(let k=0;k<3;k++){const o=g.group(0,.4,-1.2);g.box(o,.35,.35,.35,.05,g.mat(C.dark),0,0,0);
     const f=(k+1)/3.4,to=[X[buyer]*f,.35,-1+2.6*f];if(a)g.move(o,to,700,.5);else o.position.set(...to)}}
   flow.set(r.open?'Still earning':'Income squeezed','num');flow.at(0,0,1.2);
   return r.open?'The target keeps earning through the open door.':'With the buyer in, the target loses this income.';
  },
 ];
 const ok=c.task?tasks.door.solved(c,c):!r.open;
 events.push(()=>r.open?(c.join?'That trader carried none of the oil, so the leak remains.':'The economy can hold up for now.'):'The way around is closed, but other effects take years.');
 return steps(r,ok,'Green lines still carry trade with the target.',events,1200);
}
// Two pages: the aim, written before or after, and the result it is held against.
function judge(g,c){
 const r=verdict(c);
 const aim=page(g,-2.6,1.3,0,C.white,{w:2,h:2.2,lines:4}),res=page(g,2.6,1.3,0,C.pale,{w:2,h:2.2,lines:4});
 aim.visible=false;
 g.label('Result',2.6,0,2);g.label(c.result?'Policy changed':'Investment slowed',2.6,0,3.2);
 const name=g.label('',-2.6,0,2,'none'),sub=g.label('',-2.6,0,3.2,'none');
 const stamp=g.label('',0,3.8,0,'num none');
 const write=()=>{aim.visible=true;name.set(c.when?'Aim first':'Aim later','');sub.set(c.aim?'Limit capacity':'Change policy','')};
 const events=[
  a=>{if(c.when){write();if(a)g.hop(aim);return 'The aim is written down before anything happens.'}return 'No aim is written. The sanctions begin.'},
  a=>{if(a)g.hop(res);return 'The result arrives: '+(c.result?'the policy changed.':'investment slowed, policy did not.')},
  a=>{if(!c.when){write();if(a)g.shake(aim);return 'Only now an aim is chosen, after seeing the result.'}return 'The result is compared with the aim written first.'},
  a=>{stamp.set(r.success?'Success':!r.honest?'Cannot judge':'Not met','num');return r.success?'The written aim was met.':!r.honest?'An aim picked afterwards can fit any result.':'The result does not meet the written aim.'},
 ];
 const ok=tasks.aim.solved(c,c);
 events.push(()=>ok?'An honest success: fixed first, then met.':!r.honest?'Choosing the aim later lets anything count.':'Honest, but this aim was not the one met.');
 return steps(r,ok,'When the aim is written matters as much as what it says.',events,1200);
}
export const miss={
 door:(s,c)=>!c.join?'No trader joined, so the oil still flows to the buyer outside the sanctions.'
  :'Trader '+NAMES[c.join-1]+' carries none of the oil income, so joining leaves the main way around open.',
 aim:(s,c)=>!c.when?'The aim was chosen after seeing the result, so almost anything could be called a success.'
  :'The aim was written first, but the result does not meet it: this is not a success for that aim.',
};
