import {C} from '../../../../cards/stage.js';
import {steps,choices,shown} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
// Old share in percent at ten-year steps. Services take three decades to build.
export const SHARE={gradual:[7,8,9,10,11],sudden:[7,10,14,18,22]};
export const doubles=fall=>SHARE[fall].findIndex(v=>v>=14);
export function ready({fall,start}){
 const doubleAt=fall==='sudden'?2:10,done={queue:doubleAt+3,now:3,early:1}[start];
 return {done,doubleAt,ok:done<=doubleAt};
}
export const tasks={
 ready:{
  make(r){return {task:'ready',fall:'sudden',start:'queue',n:pick(r,[1,2]),show:['start']}},
  q:()=>'Births fell suddenly. Have pensions and care ready by the time the old share doubles.',
  solved:(s,c)=>ready(c).ok,
  answer:()=>({start:'early'}),
  why:()=>'The old share doubles in about two decades here, less than the three that services need, so work must already have begun.',
  real:'Waiting for the care queue leaves the fewest choices.'},
 shape:{
  make(r){const goal=pick(r,['fast','slow']);return {task:'shape',goal,fall:goal==='fast'?'gradual':'sudden',life:'same',show:['fall','life']}},
  q:s=>s.goal==='fast'?'Make the old share rise fast.':'Keep the rise of the old share gradual, even if lives get longer.',
  solved:(s,c)=>c.fall===(s.goal==='fast'?'sudden':'gradual'),
  answer:s=>({fall:s.goal==='fast'?'sudden':'gradual'}),
  why:s=>s.goal==='fast'?'A sudden fall leaves a large group ageing ahead of much smaller ones.':'Births that fell slowly leave groups of similar size, so the share rises slowly.',
  real:'Long life adds to ageing, but the shape left by earlier births sets much of the speed.'},
};
export const miss={
 ready:(s,c)=>'Services finish after '+ready(c).done+' decades but the old share has doubled after '+ready(c).doubleAt+'.',
 shape:(s,c)=>(c.fall==='sudden'?'A sudden fall in births makes the large group reach old age with small groups behind it.':'A gradual fall keeps the groups close in size, so the share creeps up.'),
};
export const figures={pyramid:{fall:'gradual',show:['fall']}};
export const button='Move time on';
export const settings=s=>shown([
 choices('fall','Births fell',{gradual:'Gradually',sudden:'Suddenly'}),
 choices('start','Start building',{queue:'When queues form',now:'Today',early:'Already begun'}),
 choices('life','Lives',{same:'Same length',longer:'Longer'}),
],s);

export function timeline(g,c){
 // Age bands from young at the front to old at the back. The band's width is its size.
 const sizes=c.fall==='sudden'?[2,2.2,5,5]:[3.8,4.2,4.6,5];
 const band=(k,w,col)=>g.slab(-1.8,2.4-k*1.6,w,1.2,col,.5);
 const bands=sizes.map((w,k)=>band(k,w,k===2?C.gold:C.steel));
 g.label('Young',-4.8,0,3.6);g.label('Old',-4.8,0,-3.6);
 const tag=g.label('',3.4,0,-2.4),time=g.label('',3.4,0,.6);
 const values=SHARE[c.fall];
 const events=[1,2,3].map(i=>a=>{
  bands.forEach((o,k)=>{const from=sizes[Math.max(0,k-i+1)],to=sizes[Math.max(0,k-i)];if(a)g.tween(400,q=>{o.scale.x=(from+(to-from)*q)/sizes[k]});else o.scale.x=to/sizes[k]});
  const extra=c.life==='longer'?1:0;
  tag.set('Aged 65+: '+(values[i]+extra)+'%','pill');time.set(i*10+' years on','pill');
  return i*10+' years on, the old share is '+(values[i]+extra)+'%.';
 });
 if(c.task==='ready'){
  const r=ready(c);
  events.push(a=>{for(let i=0;i<3;i++){const o=g.box(g.root,.9,.9,.9,.1,g.mat(r.ok?C.green:C.red),2.4+i*1.1,.6,2.8);if(a)g.hop(o)}return 'Services are ready after '+r.done+' decades; the share doubles after '+r.doubleAt+'.'});
  events.push(()=>r.ok?'Ready in time.':'The old share doubled before the services were built.');
  return steps(r,tasks.ready.solved(c,c),'Gold is the large group. Building pensions and care takes three decades.',events,900);
 }
 events.push(()=>c.fall==='sudden'?'A large group moves up ahead of small ones, so the old share climbs fast.':'Groups of similar size move up, so the old share climbs slowly.');
 return steps({},c.task?tasks.shape.solved(c,c):true,'Each band is an age group. Gold is the group born just before births fell.',events,1000);
}
