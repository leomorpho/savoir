// Two pumps fill a tank, or one pump with two power lines. What fails: the pump or the line.
// spare: the one extra part you can pay for, 'pump' (on the same power line) or 'line' (a second line to the same pump).
// break task: two pumps share one part (power line or intake pipe), and the learner picks what breaks: 'a', 'b' or 'shared'.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown} from '../../../../cards/steps.js';
import {brick,cross} from '../../../../cards/parts.js';
export function water(c){
 const k={...c,...c.preset};
 if(k.task==='break'||k.kind==='two')return {flows:k.fails!=='shared'};
 return {flows:k.fails==='pump'?k.spare==='pump':k.spare==='line'};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const NAME={line:'power line',pipe:'intake pipe'};
export const tasks={
 fix:{
  make(r){const fails=pick(r,['pump','line']),preset={fails};return {task:'fix',fails,preset,spare:fails==='pump'?'line':'pump',show:['spare']}},
  q:s=>'One pump on one power line fills a fire tank. The '+(s.fails==='pump'?'pump':'power line')+' is going to fail. Buy one spare so that water still arrives.',
  solved:(s,c)=>water({...c,...s.preset}).flows,
  answer:s=>({spare:s.fails}),
  why:s=>s.fails==='pump'?'The pump fails, so a second pump keeps water coming. A second line would still feed the broken pump.':'The line fails, so a second pump on the same line stops too. Only a <kbd>Second line</kbd> helps.',
  real:'A spare helps only against failures it does not share with the part it backs up.'},
 break:{
  make(r){const shared=pick(r,['line','pipe']),preset={shared};return {task:'break',shared,preset,fails:'a',show:['fails']}},
  q:s=>'Two pumps fill a fire tank and share one '+NAME[s.shared]+'. Break one thing so that no water arrives.',
  solved:(s,c)=>!water({...c,...s.preset}).flows,
  answer:()=>({fails:'shared'}),
  why:s=>'Either pump alone is enough, but both need the one '+NAME[s.shared]+'. It is a single point of failure.',
  real:'Look for what redundant parts share: power, pipes, networks, software or a wrong requirement.'},
};
export const figures={spare:{kind:'two',shared:'line',fails:'a',show:['fails']}};
export const button='Switch the pumps on';
export const settings=s=>{
 const shared=NAME[s.shared||'line'];
 return shown([
  choices('spare','Spare part',{pump:'Second pump',line:'Second line'}),
  choices('fails','What breaks',{a:'Pump A',b:'Pump B',shared:shared==='intake pipe'?'Intake pipe':'Power line'}),
 ],s);
};
const PUMP=[-2.4,2.4],PZ=.7;
export function timeline(g,c){
 c={...c,...c.preset};
 const r=water(c),two=c.kind==='two'||c.task==='break',single=!two,spare=single&&c.spare,pipe=c.shared==='pipe';
 // the tank at the back, pumps in the middle, the shared thing in front
 g.disc(0,0,-4.2,1.7,.5,C.steel);g.disc(0,.5,-4.2,1.45,.06,C.white);
 const tank=g.group(0,.56,-4.2),waterTop=g.disc(0,0,0,1.4,.14,C.sky);tank.add(waterTop);tank.visible=false;g.label('Tank',-2.9,0,-4.2);
 const pumps=[];
 const pump=(x,i)=>{
  const p=g.group(x,0,PZ),face=g.mat(C.blue);g.box(p,1.9,.3,1.5,.1,g.mat(C.dark),0,.15,0);
  const body=g.disc(0,.3,0,.68,.62,C.blue);p.add(body);body.m=body.m;
  g.link([x,PZ-.6],[x<0?-.6:.6,-3],C.steel,.28);
  pumps[i]={p,m:body.m,x};
 };
 const cable=(from,to,col=C.gold)=>g.link(from,to,col,.18);
 const supply=(x,z)=>{const b=brick(g,x,.45,z,1.5,.9,1,C.gold);return b};
 let power,power2;
 if(two){
  pump(PUMP[0],0);pump(PUMP[1],1);
  g.label('Pump A',-3.5,0,2.5);g.label('Pump B',3.5,0,2.5);
  if(pipe){
   power=g.slab(0,4.3,1,3.2,C.sky,.5);cable([0,2.8],[PUMP[0],PZ+.6],C.sky);cable([0,2.8],[PUMP[1],PZ+.6],C.sky);
   g.label('Shared intake pipe',0,0,6.6);
  }else{
   power=supply(0,4.3);cable([0,4.3],[PUMP[0],PZ+.6]);cable([0,4.3],[PUMP[1],PZ+.6]);
   g.label('One power line',0,0,6.3);
  }
 }else{
  pump(PUMP[0],0);if(spare==='pump')pump(PUMP[1],1);
  power=supply(spare==='pump'?0:spare==='line'?-.4:PUMP[0],4.3);
  cable([power.position.x,4.3],[PUMP[0],PZ+.6]);
  if(spare==='pump')cable([power.position.x,4.3],[PUMP[1],PZ+.6]);
  if(spare==='line'){power2=supply(2.3,4.3);cable([2.3,4.3],[PUMP[0]+.6,PZ+.3])}
  g.label(spare==='line'?'Two power lines':'One power line',0,0,6.3);
  g.label('Pump A',-3.5,0,2.5);if(spare==='pump')g.label('Spare pump',3.3,0,2.5);
 }
 const dead=i=>{pumps[i].m.color.set(C.down)};
 const send=(a)=>{
  pumps.forEach((q,i)=>{if(!q||q.stopped)return;
   for(let k=0;k<3;k++){const drop=g.ball(q.x,.8,PZ,C.sky,.2);const to=[q.x*.2+(k-1)*.5,.9,-4.2+(k-1)*.3];
    if(a)g.wait(k*150).then(()=>g.move(drop,to,420,1)).catch(()=>{});else drop.position.set(...to)}});
  if(r.flows){tank.visible=true;if(a)g.hop(tank)}
 };
 const what=c.task==='fix'?c.fails:c.fails==='shared'?'shared':c.fails;
 const first=two?'Each pump alone can fill the tank. Watch the water when one part breaks.'
  :'One pump and one power line fill the tank, plus the one spare you bought. Watch what breaks.';
 const task=tasks[c.task];
 return steps(r,task?task.solved(c,c):r.flows,first,[
  a=>{
   const out=i=>{if(pumps[i]){pumps[i].stopped=true;dead(i)}};
   let at;
   if(single){
    if(what==='pump'){out(0);at=[PUMP[0],PZ];}
    else{power.children[0].material.color.set(C.down);at=[power.position.x,4.3];if(spare!=='line'){out(0);out(1)}}
   }else if(what==='shared'){(power.m||power.children[0].material).color.set(C.down);out(0);out(1);at=[0,4.3]}
   else{const i=what==='a'?0:1;out(i);at=[PUMP[i],PZ]}
   const x=cross(g,at[0],1.35,at[1],1.5);if(a)g.hop(x);
   if(single)return what==='pump'?'Pump A breaks.':'The power line fails.'+(spare==='pump'?' Both pumps lose power.':' The second line still feeds Pump A.');
   return what==='shared'?'The '+NAME[c.shared||'line']+' fails. Both pumps depend on it.':'Pump '+what.toUpperCase()+' breaks. The other pump has its own parts left.';
  },
  a=>{send(a);return r.flows?'Water still reaches the tank.':'Nothing reaches the tank.'},
  a=>r.flows?(single&&spare==='line'?'The second line saved it. The spare did not share the failure.':single?'The second pump saved it. It did not share the failure.':'One pump broke, and the other still works.')
   :single?(what==='pump'?'A second line cannot help a broken pump. The tank stays empty.':'Two pumps, one power line: both stopped together. The tank stays empty.')
    :'Two pumps did not help, because both needed the same '+NAME[c.shared||'line']+'.',
 ],1400);
}
export const miss={
 fix:(s,c)=>{const k={...c,...s.preset};return water(k).flows?'':k.fails==='pump'?'The second line brings power to Pump A, but Pump A itself is broken. No water moves.':'The second pump sits on the same power line. When the line fails, both pumps stop together.'},
 break:(s,c)=>{const k={...c,...s.preset};return water(k).flows?'One pump broke, but the other one has its own motor and keeps filling the tank.':''},
};
