// A carbon budget. Hypothetical units of CO2 over six decades, starting at 20 a decade.
import {Shape,ExtrudeGeometry} from 'three';
import {C} from '../../../../cards/stage.js';
import {pick} from '../../kit.js';
const PATHS={stay:[20,20,20,20,20,20],half:[10,10,10,10,10,10],zero:[15,10,5,0,0,0]};
export function sim({level,when}){
 const later=when==='later',plan=PATHS[level];
 // Starting later keeps today's level for two decades first.
 const path=later?[20,20,...plan].slice(0,6):plan;
 const totals=path.reduce((a,v)=>[...a,a.at(-1)+v],[0]).slice(1);
 return {path,total:totals[5],totals,stopped:path[5]===0};
}
const fits=(r,budget)=>r.total<=budget;
export const tasks={
 keep:{
  make(r){const budget=pick(r,[30,60,70]);return {task:'keep',budget,level:'stay',when:'now',show:['level','when']}},
  q:s=>'Six decades of emissions must total no more than '+s.budget+' units. Today’s level is 20 each decade. Choose a plan that fits.',
  solved:(s,c)=>fits(sim(c),s.budget),
  answer:s=>({30:{level:'zero',when:'now'},60:{level:'half',when:'now'},70:{level:'zero',when:'later'}})[s.budget],
  why:()=>'The budget limits the sum of every decade. A later or shallower cut leaves more emitted, so a smaller budget needs a faster, deeper one.',
  real:'Every year of emissions uses up part of a fixed total.'},
 stop:{
  make(r){const budget=pick(r,[40,80]);return {task:'stop',budget,level:'half',when:'now',show:['level','when']}},
  q:s=>'Warming must stop rising by the last decade, within a total of '+s.budget+' units. Which plan does that '+(s.budget===80?'while allowing the latest start':'at all')+'?',
  solved:(s,c)=>{const r=sim(c);return r.stopped&&fits(r,s.budget)&&(s.budget!==80||c.when==='later')},
  answer:s=>({level:'zero',when:s.budget===80?'later':'now'}),
  why:()=>'Temperature stops rising only when emissions reach net zero. A budget also limits how much may be emitted before then.',
  real:'Halving emissions still adds to the total. Only net zero stops it growing.'},
};
export const figures={
 halving:{level:'stay',when:'now',show:['level']},
 delay:{level:'zero',when:'now',show:['when']},
};
export const button='Pass six decades';
import {steps,shown,choices} from '../../../../cards/steps.js';
export const settings=s=>shown([
 choices('level','Cut to',{stay:'No cut',half:'Half',zero:'Zero'}),
 ['when','Starts',[['now','Now'],['later','Later']]],
],s);
// A finite ring of allowance, five units per removable wedge. It never refills.
// Emitting consumes the wedges; a separate thermometer follows the amount already emitted.
const CX=-1.25,R=2.85;
function sector(g,k,n,r0,r1,col){
 const gap=.035,a=k*Math.PI*2/n+gap,b=(k+1)*Math.PI*2/n-gap,s=new Shape();
 s.moveTo(r0*Math.sin(a),r0*Math.cos(a));
 for(let j=0;j<=12;j++){const t=a+(b-a)*j/12;s.lineTo(r1*Math.sin(t),r1*Math.cos(t))}
 for(let j=12;j>=0;j--){const t=a+(b-a)*j/12;s.lineTo(r0*Math.sin(t),r0*Math.cos(t))}
 s.closePath();
 const o=g.group(CX,.04,0),m=g.mat(col),mesh=g.put(o,new ExtrudeGeometry(s,{depth:.16,bevelEnabled:false}),m);mesh.rotation.x=-Math.PI/2;o.m=m;return o;
}
export function timeline(g,c){
 const r=sim(c),task=tasks[c.task],budget=c.budget||60,n=budget/5;
 const cells=Array.from({length:n},(_,k)=>{
  sector(g,k,n,1.65,R,C.mute);
  const o=sector(g,k,n,1.72,R-.07,C.white);o.position.y=.13;return o;
 });
 const remain=g.label('Left '+budget,CX,0,-.5,'pill');
 const spent=g.label('Emitted 0',CX,0,1,'pill');
 g.label('Budget '+budget,CX,0,-5,'pill');
 g.label('One wedge = 5 units',CX,0,4.2);
 const decade=g.label('Six decades',CX,0,5.8);
 // A thermometer is a relative warming indicator, not a calibrated temperature scale.
 const tx=3.7,tz=1.3,stem=g.group(tx,0,tz);
 g.box(stem,.55,4.4,.16,.07,g.mat(C.white),0,2.6,0);
 for(let i=0;i<=6;i++)g.box(stem,.17,.035,.04,.005,g.mat(C.dark),.14,.65+i*.58,.11);
 const fluid=g.group(tx,.48,tz+.14),ink=g.mat(C.gold);
 g.box(fluid,.2,3.5,.12,.025,ink,0,1.75,0);fluid.scale.y=.001;
 const bulb=g.ball(tx,.48,tz+.14,C.gold,.36);
 g.label('Warming',tx,0,3.8);
 let used=0;
 const events=r.path.map((v,i)=>a=>{
  const before=i?r.totals[i-1]:0,after=r.totals[i];
  // Wedges already used stay empty, even if this decade emits less or nothing.
  const next=Math.min(n,after/5);
  for(let k=used;k<next;k++){
   const o=cells[k];
   if(a)g.tween(550,q=>{o.scale.setScalar(1-q);o.position.y=.13-q*.1});else o.visible=false;
  }
  used=next;
  const h0=Math.max(.001,before/120),h1=Math.max(.001,after/120);
  if(a)g.tween(600,q=>{fluid.scale.y=h0+(h1-h0)*q});else fluid.scale.y=h1;
  if(after>budget){ink.color.set(C.red);bulb.m.color.set(C.red)}
  remain.set(after>budget?'Over by '+(after-budget):'Left '+(budget-after),after>budget?'pill bad':'pill');
  spent.set('Emitted '+after);
  decade.set('Decade '+(i+1)+' · '+v+' units');
  return 'Decade '+(i+1)+': '+(v?v+' more units. '+(after>budget?'The budget is exhausted; warming keeps rising.':'Less allowance remains; warming rises with all emitted.'):'nothing is added, so warming holds and the remaining allowance stays.');
 });
 events.push(()=>{const over=r.total>budget;return 'Total '+r.total+(over?', past the budget of '+budget+'.':', within the budget of '+budget+'.')+(r.stopped?' Emissions reached zero.':' Emissions never reached zero.')});
 return steps(r,task?task.solved(c,c):r.total<=budget,'The white wedges are a fixed allowance. Each decade empties some; the thermometer follows all emissions so far.',events,1000);
}
