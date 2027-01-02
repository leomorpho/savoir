import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
// Six households each saving one more coin. One alone barely moves its own pay; all together shrink sales unless investment picks it up.
export function town({who,invest}){
 const savers=who==='all'?6:1;
 const gain=who==='one'?1:invest==='rises'?6:invest==='falls'?-2:0;
 return {savers,saving:gain,pay:who==='all'&&invest!=='rises'?'falls':'holds'};
}
// An older worker retires. A young person only gains a job on net if spending around town does not fall.
export function jobs({retire,spend}){
 const young=retire==='yes'?1:0,lost=retire==='yes'&&spend==='cuts'?1:0;
 return {young,lost,net:young-lost};
}
export const tasks={
 thrift:{
  make(r){return {task:'thrift',who:'all',invest:pick(r,['none','falls']),show:['invest']}},
  q:()=>'Every household saves more. Set what firms do so the town’s total saving really rises.',
  solved:(s,c)=>town(c).saving>0,
  answer:()=>({invest:'rises'}),
  why:()=>'Firms spending on new investment replaces the lost sales, so pay holds and the planned saving appears.',
  real:'The warning is strongest when workers and machines stand idle.'},
 retire:{
  make(r){return {task:'retire',retire:'no',spend:pick(r,['cuts','keeps']),n:pick(r,[1,2]),show:['retire','spend']}},
  q:()=>'One older worker may retire. Get one young person hired without losing any other job in town.',
  solved:(s,c)=>{const r=jobs(c);return r.young===1&&r.net===1},
  answer:()=>({retire:'yes',spend:'keeps'}),
  why:()=>'A young person takes the empty post, and the retiree’s unchanged spending keeps other work going. Cut that spending and another job goes.',
  real:'The number of jobs is not a fixed pile.'},
};
export const miss={
 thrift:(s,c)=>c.invest==='falls'?'Everyone saves while firms cut too, so sales and pay fall further and total saving can even drop.':'With no new investment, less spending means less income. The planned saving is cancelled by smaller pay.',
 retire:(s,c)=>c.retire==='no'?'Nobody retires, so no post opens for the young person.':'The retiree spends less, so a job elsewhere disappears as one is filled. The town ends with no net gain.',
};
export const figures={circle:{who:'one',invest:'none',show:['who']}};
export const button='Run the town';
export const settings=s=>shown([
 choices('who','Who saves more',{one:'One family',all:'Every family'}),
 choices('invest','Firms’ investment',{none:'Same',falls:'Falls',rises:'Rises'}),
 choices('retire','Older worker',{no:'Stays',yes:'Retires'}),
 choices('spend','Retiree spending',{keeps:'Same',cuts:'Cut'}),
],s);

export function timeline(g,c){
 if(c.task==='retire'){
  const r=jobs(c);
  g.slab(-3,-2.5,3,2,C.mist);g.slab(3,-2.5,3,2,C.mist);
  g.label('Workplace',-3,0,-4.8);g.label('Town shop',3,0,-4.8);
  const old=g.person(-3,-2.5,C.mute),worker=g.person(3,-2.5,C.cyan),young=g.person(-3,3,C.purple);
  g.label('Young person',-3,0,5);
  const total=g.label('Jobs 2',2.5,0,3,'pill');
  return steps(r,tasks.retire.solved(c,c),'Two jobs in this town: one at the workplace, one at the shop that the older worker uses.',[
   a=>{if(c.retire==='yes')place(g,old,0,0,3,a);return c.retire==='yes'?'The older worker retires.':'The older worker stays.'},
   a=>{if(r.young)place(g,young,-3,0,-2.5,a);return r.young?'The young person takes the empty post.':'No post opens.'},
   a=>{if(r.lost)place(g,worker,3,0,3,a);total.set('Jobs '+(2+r.young-(c.retire==='yes'?1:0)-r.lost));return r.lost?'The retiree cuts back and the shop lays off its worker.':c.retire==='yes'?'The retiree keeps spending, so the shop keeps its worker.':'The shop is unaffected.'},
   ()=>r.young&&!r.lost?'The young person is hired and no other job went.':r.lost?'One job was filled and another lost. Jobs do not simply pass along.':'Nothing changed.',
  ],1100);
 }
 const r=town(c);
 const ring=[[-3.6,-2.6],[0,-4],[3.6,-2.6],[3.6,2.2],[0,3.6],[-3.6,2.2]];
 const homes=ring.map(([x,z])=>{g.slab(x,z,1.5,1.2,C.wood,.7);g.box(g.root,1,.3,.9,.05,g.mat(C.brown),x,.85,z);return [x,z]});
 const shop=g.slab(0,0,2,1.5,C.cyan,.5);
 const moving=homes.map(([x,z])=>g.ball(x*.62,.5,z*.62,C.gold,.28));
 const saved=g.label('Saved +0',-3.9,0,5.4,'pill'),pay=g.label('Pay holds',3.7,0,5.4,'pill');
 g.label('Shop',0,0,1.9);
 return steps(r,c.task?tasks.thrift.solved(c,c):c.who==='one','Coins go to the shop and come back to families as pay.',[
  a=>{for(let i=0;i<r.savers;i++){const m=moving[i],[x,z]=homes[i];place(g,m,x,1.4,z,a)}return c.who==='all'?'Every family holds a coin back.':'One family holds a coin back. The rest spend as before.'},
  a=>{moving.slice(r.savers).forEach(m=>place(g,m,m.position.x*.15,.9,m.position.z*.15,a));return c.invest==='rises'?'Firms invest more, so money still reaches the shop.':r.savers>1?'The shop takes in much less.':'The shop barely notices.'},
  ()=>{pay.set('Pay '+r.pay,'pill '+(r.pay==='falls'?'bad':'green'));if(c.invest==='rises')g.slab(-3,0,1,1,C.green,1.1);return r.pay==='falls'?'Lower sales mean less pay to save from.':'Pay holds up.'},
  ()=>{saved.set('Saved '+(r.saving>0?'+':'')+r.saving,'pill '+(r.saving>0?'green':'bad'));return r.saving>1?'Total saving rose, because investment kept incomes up.':r.saving===1?'One family saves more and the town barely changes.':'Everyone tried to save, yet the town saved no more.'},
 ],1100);
}
