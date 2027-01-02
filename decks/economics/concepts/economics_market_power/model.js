// A street of repair shops. Size alone blocks nothing; what happens to rivals, tools and bids does.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,toggle,place} from '../../../../cards/steps.js';
import {cross,meter,badge} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
export function sim({deal='none',entry=true}){
 return {tool:deal!=='shelve',challenge:entry,rival:deal==='none'};
}
export function pay({clause=false,rival=true}){
 const bid=!clause&&rival;
 return {bid,raise:bid};
}
export const tasks={
 keep:{
  make:r=>({task:'keep',...pick(r,[{deal:'shelve',entry:true},{deal:'none',entry:false},{deal:'shelve',entry:false}]),show:['deal','entry']}),
  q:()=>'A popular repair chain is big. Keep the new repair tool reaching customers, and keep a way for rivals to challenge.',
  goals:[
   {t:'customers can still get the new tool',ok:c=>sim(c).tool},
   {t:'a newcomer can still open',ok:c=>sim(c).challenge}],
  solved:(s,c)=>tasks.keep.goals.every(g=>g.ok(c)),
  answer:()=>({deal:'none',entry:true}),
  why:()=>'A large chain can stay large. The worry is a deal that removes a coming rival, or conduct that stops newcomers.',
  real:'A buyer who develops the tool may raise fewer worries than one who shelves it, but it still removes a rival.'},
 bid:{
  make:r=>({task:'bid',...pick(r,[{clause:true,rival:true},{clause:false,rival:false},{clause:true,rival:false}]),show:['clause','rival']}),
  q:()=>'A shop worker will not try to leave. Still give the employer a reason to raise their pay.',
  solved:(s,c)=>pay(c).raise,
  answer:()=>({clause:false,rival:true}),
  why:()=>'A rival that is there and allowed to hire can bid. That possibility pushes pay up, even if the worker stays.',
  real:'A stop clause, or no nearby rival, can both leave a worker without an outside offer.'},
};
export const miss={
 keep:(s,c)=>c.deal==='shelve'?'The chain bought the small firm and shelved its tool. A future rival is gone before its sales ever showed in market shares.'
  :'The tool survives, but the way in is blocked. A newcomer cannot open and test whether it can do better.',
 bid:(s,c)=>c.clause?'The contract stops the rival from hiring this worker, so the employer faces no competing bid.'
  :'There is no clause, but also no rival shop nearby. With nobody else to bid, pay can stay where it is.',
};
export const figures={deal:{deal:'none',entry:true,show:['deal']}};
export const button='Open the street';
export const settings=s=>shown([
 choices('deal','Deal',{none:'No deal',shelve:'Buy and shelve',build:'Buy and build'}),
 toggle('entry','Newcomers','Blocked','Can open'),
 toggle('clause','Contract','Free to move','Stop clause'),
 toggle('rival','Rival shop','None nearby','Open'),
],s);
function shop(g,x,z,w,h,col){
 const o=g.group(x,0,z);g.box(o,w,h,1.6,.05,g.mat(C.white),0,h/2,0);
 for(let k=-w/2+.22;k<w/2;k+=.44)g.box(o,.44,.16,1.9,.04,g.mat(Math.round(k*10)%2?col:C.mist),k,h+.08,0);
 g.box(o,.5,h*.6,.08,.03,g.mat(C.night),0,h*.3,.82);
 return o;
}
function street(g,c){
 const r=sim(c);
 g.slab(0,1.5,11,1.1,C.mist,.06);
 shop(g,-3.4,-1.6,3,1.9,C.blue);g.label('Big chain',-3.4,3.5,-1.6);
 const small=shop(g,.5,-1.6,1.6,1.1,C.purple),sl=g.label('Small firm',.5,2.4,-1.6);
 const tool=g.disc(.5,1.35,-1.6,.34,.14,C.gold);g.disc(0,.16,0,.14,.05,C.dark).position.set(0,.16,0);
 const site=g.slab(4.1,-1.6,1.9,1.7,c.entry?C.mint:C.grey,.08);g.label('Newcomer',4.1,0,.1);
 const buyers=[0,1,2,3,4].map(i=>g.person(-4.4+i*.9,3,C.cyan));
 const events=[
  a=>{
   if(c.deal==='none'){if(a)g.hop(small);return 'No deal. The small firm keeps working on its new tool.'}
   if(a)g.move(tool,[-3.4,2.45,-1.6],700,1.2);else tool.position.set(-3.4,2.45,-1.6);
   small.visible=false;sl.set('Bought');
   return 'The chain buys the small firm. Its tool goes with it.';
  },
  a=>{
   if(c.deal==='shelve'){tool.visible=false;cross(g,-3.4,2.7,-1.4,.8).rotation.x=.9;return 'The tool is shelved. Customers never get to try it.'}
   const to=c.deal==='build'?-3.4:.5;
   buyers.slice(0,2).forEach((p,i)=>place(g,p,to-.4+i*.9,0,.5,a));
   return c.deal==='build'?'The chain develops the tool and sells it. No separate rival is left.':'Some customers try the new tool at the small firm.';
  },
  a=>{
   if(c.entry){const o=shop(g,4.1,-1.6,1.4,.9,C.green);if(a)g.hop(o);return 'A newcomer can still open and win customers.'}
   for(let i=0;i<3;i++)g.box(g.group(3.4+i*.7,.5,-.55),.16,1,.16,.03,g.mat(C.red),0,0,0);
   return 'Conduct bars the way in. A newcomer cannot open.';
  },
 ];
 const ok=c.task?tasks.keep.solved(c,c):r.tool&&r.challenge;
 return steps(r,ok,'The big chain is popular. Watch the small firm’s new tool and the empty site.',events,1100);
}
function worker(g,c){
 const r=pay(c);
 shop(g,-3.5,-1.8,2.4,1.5,C.blue);g.label('Employer',-3.5,3,-1.8);
 if(c.rival)shop(g,3.5,-1.8,2.4,1.5,C.purple);else g.slab(3.5,-1.8,2.4,1.6,C.grey,.08);
 g.label('Rival',3.5,3,-1.8);
 const p=g.person(-2.6,1,C.cyan);g.label('Worker',-2.6,0,2.2);
 const wage=meter(g,-4.7,1,1,C.green,2.4);g.label('Pay',-4.7,0,2.2);
 const events=[
  a=>{if(c.clause){for(let i=0;i<5;i++)g.box(g.group(.2,.55,-1.6+i*.8),.18,1.1,.18,.03,g.mat(C.red),0,0,0);return 'A stop clause bars the worker from joining the rival.'}
   return 'Nothing in the contract stops a move.'},
  a=>{if(!r.bid)return c.rival?'The rival cannot bid for this worker.':'No rival is nearby to make an offer.';
   const coin=g.disc(3.5,2.2,-1.8,.35,.16,C.gold);if(a)g.move(coin,[-2.6,2.3,1],800,1.4);else coin.position.set(-2.6,2.3,1);
   badge(g,'tag',1,2.6,0,'blue');return 'The rival can offer more. The worker does not even have to go.'},
  a=>{if(r.raise){if(a)wage.to(2.2,500);else wage.to(2.2,0),wage.children[0].scale.y=1;if(a)g.hop(p)}
   return r.raise?'To keep the worker, the employer raises pay.':'With no outside bid, pay stays where it was.'},
 ];
 return steps(r,c.task?tasks.bid.solved(c,c):r.raise,'Watch whether anyone else can bid for the worker.',events,1100);
}
export const timeline=(g,c)=>c.task==='bid'?worker(g,c):street(g,c);
