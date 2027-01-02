// A cause has to arrive before the gap it explains, and has to predict something the others do not.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {flag,cross} from '../../../../cards/parts.js';

const CAUSES={markets:['Old market rules',0],coal:['Coal near mills',2],rail:['Later railways',3],school:['Mass schooling',4]};
const DATES={early:['before 1700',1],late:['around 1800',2.5]};
// The gap opens at one place on the time axis. Only a cause that is already there can have opened it.
export const fits=c=>CAUSES[c.cause][1]<DATES[c.date][1];
export const tells=c=>c.look==='where'&&c.against==='without';
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 sieve:{
  make:r=>({task:'sieve',date:pick(r,['early','late']),cause:'rail',show:['cause']}),
  q:s=>'Suppose the gap was clear '+DATES[s.date][0]+'. Choose a cause that arrived early enough to have opened it.',
  solved:(s,c)=>fits(c),
  answer:s=>({cause:s.date==='early'?'markets':'coal'}),
  why:s=>s.date==='early'?'Only an older difference is already there when the gap appears.':'A late gap leaves room for coal, and for older differences too. Later arrivals are still ruled out.',
  real:'Fitting the date only keeps a cause in the running. It does not show that it mattered.'},
 test:{
  make:r=>({task:'test',claim:pick(r,['Coal','High wages']),look:'present',against:'none',show:['look','against']}),
  q:s=>'Someone says '+s.claim.toLowerCase()+' drove industry. Set up a check that could tell this story from the others.',
  solved:(s,c)=>tells(c),
  answer:()=>({look:'where',against:'without'}),
  why:s=>'Check where industry gathered, and places that had '+s.claim.toLowerCase()+' without it. Other stories do not predict the same pattern.',
  real:'A fact every story already accepts cannot rank the stories.'},
};
export const miss={
 sieve:(s,c)=>fits(c)?'':CAUSES[c.cause][0]+' arrives after a gap that is clear '+DATES[s.date][0]+'. An effect cannot come before its cause.',
 test:(s,c)=>c.look!=='where'?'Showing that '+s.claim.toLowerCase()+' was there fits every story that also accepts it. Look at where industry gathered.':'A pattern of places needs a contrast. Also study places that had '+s.claim.toLowerCase()+' but no industry.',
};
export const figures={dates:{date:'late',show:['date']}};
export const button='Place the gap';
export const settings=s=>shown([
 choices('date','Gap clear',{early:'Before 1700',late:'Around 1800'}),
 choices('cause','Cause',Object.fromEntries(Object.entries(CAUSES).map(([k,[n]])=>[k,n]))),
 choices('look','Look at',{present:'It was there',where:'Where mills grew'}),
 choices('against','Compare',{none:'Nothing',without:'Places without mills'}),
],s);
const X=t=>-4.4+t*2.15;
function axis(g){
 g.slab(0,3.4,10.4,.16,C.grey,.08);
 g.label('Earlier',-4.4,0,4.6);g.label('Later',4.4,0,4.6);
}
export function timeline(g,c){
 if(c.task==='test')return check(g,c);
 axis(g);
 const date=c.date,T=DATES[date][1],ok=c.task?fits(c):true;
 const list=c.task?[c.cause]:Object.keys(CAUSES);
 const pins=list.map((k,i)=>{const f=flag(g,X(CAUSES[k][1]),3.1,C.purple);g.label(c.task?CAUSES[k][0]:['Markets','Coal','Rail','Schools'][i],X(CAUSES[k][1]),0,c.task?5.8:(i%2?6.9:5.8));return f});
 const line=(y,col,gap)=>{for(let t=0;t<4.1;t+=.25){const z=v=>y-(gap&&v>T?(v-T)*gap:0);g.link([X(t),z(t)],[X(t+.25),z(t+.25)],col,.18)}};
 const first=c.task?'The gate marks where the gap is clear. Watch which side the cause arrives on.':'Four candidate causes arrive over time. Watch which come before the gap.';
 return steps({ok},ok,first,[
  a=>{line(-.2,C.cyan,0);line(.5,C.sky,0);g.label('China',-4.4,0,1.6);return 'Both regions start close together. The dates here are a teaching sketch, not data.'},
  a=>{line(-.2,C.purple,1.15);g.label('Europe',3.5,0,-4.6);const gate=g.slab(X(T),.5,.14,5.4,C.gold,.3);g.label('Gap clear',X(T),0,-3.1);if(a)g.hop(gate);return 'Here Europe pulls ahead, '+DATES[date][0]+'. A cause must already be in place.'},
  a=>{
   let n=0;
   list.forEach((k,i)=>{if(CAUSES[k][1]>=T){cross(g,X(CAUSES[k][1]),1.6,3.1);pins[i].m.color.set(C.off)}else{n++;if(a)g.hop(pins[i])}});
   if(c.task)return ok?CAUSES[c.cause][0]+' is already there, so it stays a possible cause.':CAUSES[c.cause][0]+' comes too late to open this gap.';
   return n+' of the four stay possible. The date rules causes in or out, but does not weigh them.';
  },
 ],1300);
}
function check(g,c){
 const ok=tells(c),at=[[-3.6,-2.6],[0,-2.6],[3.6,-2.6],[-1.8,1.6],[1.8,1.6]];
 for(const [x,z] of at){g.slab(x,z,2.4,2.2,C.mist);g.disc(x-.55,.22,z,.38,.2,C.dark)}
 g.label(c.claim,-3.6,0,-4.8);
 const mills=(a)=>[0,1,2].map(i=>{const [x,z]=at[i],m=g.group(x+.5,.22,z);g.box(m,.75,.65,.8,.05,g.mat(C.wood),0,.33,0);g.box(m,.18,.65,.18,.03,g.mat(C.brown),.2,.9,0);if(a)g.hop(m);return m});
 const events=[a=>{mills(a);g.label('Mills',0,0,-4.8);return 'Some places with '+c.claim.toLowerCase()+' grew mills. That alone is a fact every story can accept.'}];
 events.push(a=>{
  if(c.look==='where'){for(let i=0;i<3;i++){const [x,z]=at[i];g.link([x-.55,z+.55],[x+.5,z+.55],C.blue,.18)}return 'The check asks whether mills gather where this cause is strong.'}
  return 'The check only notes that the cause was present. It predicts nothing new.';
 });
 events.push(a=>{
  if(c.against==='without'){for(const i of [3,4]){const [x,z]=at[i];const q=cross(g,x+.5,.7,z);if(a)g.hop(q)}g.label('No mills',0,0,3.9)}
  else{for(const i of [3,4])g.slab(at[i][0],at[i][1],2.5,2.3,C.off,.4);g.label('Not studied',0,0,3.9)}
  return ok?'Places with the cause but no mills show what else was needed. Now stories can differ.':c.against==='without'?'There is a contrast, but no prediction about where mills should gather.':'Without places that lacked the result, the check cannot rank the stories.';
 });
 return steps({ok},ok,'Dark discs mark places that had the cause. Watch what the check compares.',events,1300);
}
