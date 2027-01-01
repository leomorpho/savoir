// Crude and age-standardised death rates. Two age groups and hypothetical yearly deaths per 100.
import {ConeGeometry} from 'three';
import {C} from '../../../../cards/stage.js';
import {pick} from '../../kit.js';
const RISK={safer:[1,5],risky:[2,10]};
// safer: which town has the lower risk at every age. oldA, oldB: share of old people. shared: use half old for both.
export function sim({safer,oldA,oldB,shared}){
 const town=id=>{
  const old=shared?.5:id==='A'?oldA:oldB,[young,elder]=RISK[id===safer?'safer':'risky'];
  const parts=[(1-old)*young,old*elder];
  return {id,old,young,elder,parts,rate:parts[0]+parts[1]};
 };
 return {A:town('A'),B:town('B')};
}
const lower=r=>r.A.rate<r.B.rate?'A':r.B.rate<r.A.rate?'B':null;
export const tasks={
 flip:{
  make(r){const safer=pick(r,['A','B']);return {task:'flip',safer,oldA:.5,oldB:.5,show:['oldA','oldB']}},
  q:s=>'Town '+s.safer+' has the lower risk of death at every age. Give the two towns age mixes that make its overall death rate the higher one.',
  solved:(s,c)=>lower(sim({...c,shared:false}))!==s.safer&&lower(sim({...c,shared:false}))!==null,
  answer:s=>s.safer==='A'?{oldA:.8,oldB:.2}:{oldA:.2,oldB:.8},
  why:s=>'Town '+s.safer+' has many old people and the other has few. Old age is risky everywhere, so the age mix can outweigh the lower risk.',
  real:'An overall death rate mixes the risk at each age with how many people are that age.'},
 fair:{
  make(r){const safer=pick(r,['A','B']),oldA=pick(r,[.2,.5,.8]),oldB=pick(r,[.2,.5,.8].filter(v=>v!==oldA));return {task:'fair',safer,oldA,oldB,show:['oldB']}},
  q:s=>'Town '+s.safer+' has the lower risk at every age. Use town A as your reference, and remove the effect of age differences from the comparison without changing town A.',
  solved:(s,c)=>c.oldB===s.oldA,
  answer:s=>({oldB:s.oldA}),
  why:()=>'With one shared age mix, any remaining gap comes from the risk at each age. Which mix you pick changes the size of the rates, so say which one was used.',
  real:'This is what an age-standardised rate does: apply each place’s risks to one fixed age mix.'},
};
export const figures={
 crude:{safer:'A',oldA:.2,oldB:.2,shared:false,show:['oldA']},
 shared:{safer:'A',oldA:.8,oldB:.2,shared:false,show:['shared']},
};
export const button='Count the deaths';
import {steps,shown,toggle} from '../../../../cards/steps.js';
const share=[[.2,'20%'],[.5,'50%'],[.8,'80%']];
export const settings=s=>shown([
 ['oldA','Town A older share',share],['oldB','Town B older share',share],
 toggle('shared','Age mix used','Own','Shared'),
],s);
// Each town is a balance: a plank marked in deaths per 100, with ten people standing at their own age's risk.
// The point where the plank balances is the share-weighted average, which is the town's overall rate.
const X=v=>-4+v*.8,H=1.05,MID=5,f=n=>n.toFixed(1);
// One person, a tenth of a town. The old have white hair and a stick.
function human(g,old,x,y,z){
 const o=g.group(x,y,z),s=old?1:.82,body=g.disc(0,0,0,.125,.46*s,old?C.purple:C.cyan);o.add(body);
 o.add(g.ball(0,.58*s,0,C.skin,.125));
 if(old){o.add(g.ball(0,.66,-.03,C.white,.11));g.box(o,.04,.5,.04,.01,g.mat(C.dark),.19,.25,.06)}
 o.scale.setScalar(1.35);
 return o;
}
function balance(g,z){
 const pivot=g.group(X(MID),H,z),deck=g.group(-X(MID),0,0,pivot),wood=g.mat(C.wood);
 g.box(deck,8.9,.16,.9,.04,wood,X(5),-.08,0);
 for(let v=0;v<=10;v++)g.box(deck,.04,.02,v%5?.22:.5,.008,g.mat(C.dark),X(v),.01,.42);
 const prop=g.group(X(MID),0,z),cone=g.put(prop,new ConeGeometry(.55,H-.16,4),g.mat(C.gold),0,(H-.16)/2,0);cone.rotation.y=Math.PI/4;
 let at=MID,tilt=0;
 const pose=(v,a)=>{at=v;tilt=a;pivot.position.x=prop.position.x=X(v);deck.position.x=-X(v);pivot.rotation.z=a};
 // to: slide the support under v and lean by a. The lean waits until the people have arrived.
 const to=(v,a,animate,ms=900,late=.45)=>{
  if(!animate){pose(v,a);return}
  const v0=at,a0=tilt;g.tween(ms,q=>{const t=Math.max(0,(q-late)/(1-late));pose(v0+(v-v0)*t,a0+(a-a0)*t)});
 };
 return {deck,to};
}
// the lean of a plank that carries these risks while the support is in the middle
const lean=risks=>risks.length?-risks.reduce((a,v)=>a+v-MID,0)*.0042:0;
export function timeline(g,c){
 const r=sim(c),Z={A:-2.95,B:3.3};
 const towns=['A','B'].map(id=>{
  const t=r[id],z=Z[id],own=id==='A'?c.oldA:c.oldB,n=Math.round(own*10);
  const b=balance(g,z);
  const tag=g.label('Town '+id+' · '+Math.round(own*100)+'% old',id==='A'?2.4:1.9,2.35,z-.5);
  // waiting in line in front of the plank: young first, then old
  const spot=i=>[-2.5+i*.56,0,z+1.5];
  const people=Array.from({length:10},(_,i)=>({old:i>=10-n,o:human(g,i>=10-n,...spot(i))}));
  return {id,t,z,b,tag,spot,people};
 });
 // key
 human(g,false,-2.2,0,-7.4);g.label('young',-1.2,0,-7.3);
 human(g,true,.9,0,-7.4);g.label('old',1.85,0,-7.3);
 g.label('deaths per 100 people →',.2,0,6.4);
 g.label('0',X(0),0,6.4);g.label('10',X(10),0,6.4);
 const events=[];
 if(c.shared)events.push(a=>{
  for(const town of towns){
   const {t,z,spot,people}=town,n=Math.round(t.old*10);
   people.forEach((p,i)=>{const old=i>=10-n;
    if(old===p.old)return;
    g.remove(p.o);p.old=old;p.o=human(g,old,...spot(i));if(a)g.hop(p.o)});
   town.tag.set('Town '+town.id+' · 50% old');
  }
  return 'Both towns now count with one shared mix: five young and five old people each.';
 });
 const arrive=(old,a)=>{
  for(const town of towns){
   const {t,b,people}=town,group=people.filter(p=>p.old===old),x=X(old?t.elder:t.young),cols=Math.ceil(group.length/2);
   group.forEach((p,i)=>{
    b.deck.attach(p.o);
    const to=[x+(Math.floor(i/2)-(cols-1)/2)*.37,0,i%2?.22:-.22];
    if(a)g.move(p.o,to,520,.7);else p.o.position.set(...to);
   });
   const on=old?people.map(p=>p.old?t.elder:t.young):group.map(()=>t.young);
   b.to(MID,lean(on),a);
  }
 };
 events.push(a=>{arrive(false,a);return 'The young stand at the low risk of their age. Town '+c.safer+' stands nearer to zero.'});
 events.push(a=>{arrive(true,a);return 'The old stand far to the right: their risk is higher. The more there are, the more they weigh.'});
 events.push(a=>{
  for(const {t,z,b} of towns){
   b.to(t.rate,0,a,800,0);
   g.label('<b>'+f(t.rate)+'</b>',X(t.rate),0,z+1.4,'num');
  }
  return 'Slide each support until its plank is level. That balance point is the overall rate.';
 });
 const w=lower(r),ok=c.task?tasks[c.task].solved(c,c):w===c.safer;
 events.push(()=>w===c.safer?'Town '+w+' has the lower overall rate, matching its lower risk at every age.':w?'Town '+w+' looks safer overall, although town '+c.safer+' has the lower risk at every age.':'The overall rates are equal, although town '+c.safer+' has the lower risk at every age.');
 return steps(r,ok,'Each figure is a tenth of a town. Watch where each plank balances: that is its overall death rate.',events,1300);
}
