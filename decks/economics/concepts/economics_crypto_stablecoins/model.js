// A dollar token: holders queue to redeem against reserves that may not all be reachable. Pure rules, then the vault.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options} from '../../../../cards/steps.js';
import {padlock,cross} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
// Illustrative. reach: 0 all reserves reachable, 1 part stuck, 2 most stuck.
const SHARE=[1,.6,.3];
export function sim({holders=6,reach=1}){
 const full=Math.floor(holders*SHARE[reach]);
 return {full,short:holders-full,holders};
}
const FEARS=['the reserves behind it are not all there','they cannot cash the token in themselves'];
export const tasks={
 rush:{
  make:r=>({task:'rush',holders:pick(r,[5,6,7]),reach:1,show:['reach']}),
  q:s=>s.holders+' holders each have a $1 token and hear a rumour. When would the last one in line still get a full dollar?',
  solved:(s,c)=>sim(c).short===0,
  answer:()=>({reach:0}),
  why:()=>'When reserves can all be reached, going first gains nothing. When part is stuck, waiting can cost you, so rushing is sensible.',
  real:'A promise of a dollar is only as good as the reserves and access behind it.'},
 check:{
  make:r=>({task:'check',fear:pick(r,[0,1]),check:0,show:['check']}),
  q:s=>'A shop owner will keep a month of takings in a token promising $1. The worry is that '+FEARS[s.fear]+'. What should the owner check?',
  solved:(s,c)=>c.check===c.fear+1,
  answer:s=>({check:s.fear+1}),
  why:s=>s.fear?'Whether you can redeem directly decides if you can turn the token into dollars yourself.':'What the reserves are decides whether every token can be paid back.',
  real:'Also check who oversees it. A useful payment tool may still be a poor place for savings.'},
};
export const figures={vault:{holders:6,reach:1,show:['reach']}};
export const button='Start redeeming';
export const settings=s=>shown([
 options('reach','Reserves',['All reachable','Part stuck','Most stuck']),
 options('check','Check',['Price today','The reserves','Redeem access','Sign-up bonus']),
],s);
export function timeline(g,c){
 if(c.task==='check')return inspect(g,c);
 const r=sim(c),n=c.holders||6;
 const X=i=>-4.4+i*(8.8/(n-1));
 g.slab(0,-2.8,6,2.4,C.mist,.15);g.label('Reserves',0,0,-4.9);
 const coins=Array.from({length:n},(_,i)=>g.disc(-2.2+i*(4.4/(n-1)),.15,-2.8,.4,.3,i<r.full?C.green:C.gold));
 const locks=coins.map((o,i)=>{if(i<r.full)return null;return padlock(g,o.position.x,.45,-2.7,C.lilac)});
 const people=Array.from({length:n},(_,i)=>{const p=g.person(X(i),1.4,C.purple);p.scale.setScalar(.8);return p});
 g.label('Holders, first to last',0,0,3.5);
 const events=Array.from({length:n},(_,i)=>a=>{
  if(i<r.full){
   const o=coins[i];if(a)g.move(o,[X(i),2.2,1.4],500,1);else o.position.set(X(i),2.2,1.4);
   people[i].m.color.set(C.green);
   return 'Holder '+(i+1)+' gets a full dollar.';
  }
  cross(g,X(i),2.2,1.4,.6);people[i].m.color.set(C.red);if(a)g.shake(people[i]);
  return 'Holder '+(i+1)+' finds the rest stuck and gets no full dollar.';
 });
 const ok=c.task?tasks.rush.solved(c,c):!r.short;
 events.push(()=>r.short?r.short+' of '+n+' come away short, so rushing first makes sense.':'Everyone is paid in full, so nobody needs to rush.');
 return steps(r,ok,'Each token promises $1. Watch who gets it.',events,850);
}
// A token with four covers: only the right one shows the worry.
function inspect(g,c){
 const X=i=>-4.2+i*2.8,names=['Price','Reserves','Redeem','Bonus'];
 const covers=names.map((name,i)=>{
  g.slab(X(i),-.4,2.2,2.2,C.floor,.12);g.label(name,X(i),0,1.8);
  const o=g.group(X(i),.12,-.4);g.box(o,1.6,.9,1.6,.1,g.mat(i===c.check?C.blue:C.steel),0,.45,0);return o;
 });
 const token=g.disc(0,.12,3,.6,.3,C.gold);g.label('Token',0,0,4.2);
 const found=c.check-1===c.fear?c.check:null;
 const events=[
  a=>{if(a)g.move(token,[X(c.check),3,-.4],700,1);else token.position.set(X(c.check),3,-.4);return 'The owner looks at the '+['price today','reserves','way to redeem','sign-up bonus'][c.check]+'.'},
  a=>{
   const o=covers[c.check];if(a)g.move(o,[X(c.check),.12,-2.9],500);else o.position.z=-2.9;
   const inside=g.group(X(c.check),.15,-.4);
   if(found!=null){cross(g,X(c.check),.35,-.4,1.1)}else g.box(inside,.8,.5,.8,.05,g.mat(C.green),0,.25,0);
   return found!=null?'This check turns up the worry: '+(c.fear?'only others can redeem.':'part of the money is missing.'):'This says nothing about the worry.';
  },
 ];
 const ok=tasks.check.solved(c,c);
 events.push(()=>ok?'The owner found the risk before relying on the token.':'The risk is still hidden from the owner.');
 return steps(c,ok,'A token looks steady at $1. Where is the weak point?',events,1200);
}
export const miss={
 rush:(s,c)=>'Part of the reserves cannot be reached, so the last holders miss out and have reason to rush.',
 check:(s,c)=>c.check===0?'A steady price today says nothing about what backs the token or who can cash it in.'
  :c.check===3?'A sign-up bonus says nothing about whether the token can be paid back when needed.'
  :'That check is useful, but it does not answer this worry. Look at what the worry is about.',
};
