// A street with a job queue, shops and newcomers, and pay by group. Pure rules, then the scene.
import {C} from '../../../../cards/stage.js';
import {steps,shown,place} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
// newcomers arrive. spend: they also rent and buy there. invest: firms can expand to serve them.
export function sim({newcomers=4,spend=true,invest=true}){
 const opened=spend&&invest?newcomers:spend?Math.floor(newcomers/2):0;
 return {opened,waiting:newcomers-opened};
}
const GROUPS={average:'City average',managers:'Local managers',earlier:'Earlier immigrant cooks',fluent:'Local accountants'};
// how far each group’s pay is pushed down, by who arrives
export const pressure=kind=>kind==='cooks'?{average:.1,managers:-.2,earlier:1,fluent:0}:{average:.1,managers:0,earlier:0,fluent:1};
const hardest=kind=>Object.entries(pressure(kind)).reduce((a,b)=>b[1]>a[1]?b:a)[0];
export const tasks={
 street:{
  make:r=>({task:'street',newcomers:pick(r,[3,4,6]),spend:false,invest:false,show:['spend','invest']}),
  q:s=>s.newcomers+' newcomers join the job queue in a town. Set up the street where new places open for as many people as arrived.',
  solved:(s,c)=>sim(c).waiting===0,
  answer:()=>({spend:true,invest:true}),
  why:()=>'Newcomers who rent and buy add demand. Firms that can expand turn that demand into jobs.',
  real:'This takes time, and housing and services can strain before building and hiring catch up.'},
 rival:{
  make:r=>({task:'rival',kind:pick(r,['cooks','accountants']),group:'average',show:['group']}),
  q:s=>s.kind==='cooks'?'Many cooks with limited English arrive. Check the group whose pay is likely to feel the most pressure.':'Many accountants with fluent English and local-style training arrive. Check the group whose pay is likely to feel the most pressure.',
  solved:(s,c)=>c.group===hardest(c.kind),
  answer:s=>({group:hardest(s.kind)}),
  why:s=>s.kind==='cooks'?'Earlier immigrant cooks are the closest substitutes. An average hides their loss.':'Here newcomers can do the local accountants’ work, so they are the close rivals. Who competes depends on skills.',
  real:'How large the effect is in a given episode is still debated.'},
};
export const figures={
 street:{newcomers:4,spend:false,invest:true,show:['spend']},
 who:{kind:'cooks',group:'average',show:['group']},
};
export const button='Newcomers arrive';
export const settings=s=>shown([
 ['spend','Newcomers spend',[[false,'Not here'],[true,'Here']]],
 ['invest','Firms expand',[[false,'Cannot'],[true,'Can']]],
 ['group','Check pay of',Object.entries(GROUPS)],
],s);
function groups(g,c){
 const p=pressure(c.kind),keys=Object.keys(GROUPS),Z=i=>-2.7+i*1.7;
 const rows=keys.map((k,i)=>{
  g.label(GROUPS[k],-2.75,0,Z(i),k===c.group?'pill blue':'');
  g.slab(1.7,Z(i),5.6,.7,C.floor,.08);
  const o=g.group(-.9,.08,Z(i));o.m=g.mat(k===c.group?C.sky:C.grey);g.box(o,1,.35,.5,.04,o.m,.5,.18,0);o.scale.x=3.6;return o;
 });
 g.box(g.group(2.7,0,0),.07,.07,6,.02,g.mat(C.dark),0,.5,0);
 g.label('Pay before',2.7,0,-4.2);
 const cooks=c.kind==='cooks';
 const events=[
  a=>{keys.forEach((k,i)=>{const to=3.6-p[k]*1.6,o=rows[i];if(a)g.tween(700,q=>{o.scale.x=3.6+(to-3.6)*q});else o.scale.x=to;if(p[k]>.5)o.m.color.set(C.red)});return (cooks?'Cooks':'Accountants')+' arrive. Each bar moves with its group’s pay.'},
  ()=>'You check '+GROUPS[c.group].toLowerCase()+': '+(p[c.group]>.5?'pay is pushed well down.':p[c.group]>0?'pay barely moves.':p[c.group]<0?'pay edges up.':'pay does not move.'),
 ];
 events.push(()=>c.group===hardest(c.kind)?'The closest substitutes carry most of the pressure.':'Another group carries much more of the pressure than this one.');
 return steps(p,c.group===hardest(c.kind),'Every bar starts at the dark line, each group’s pay before.',events,900);
}
export function timeline(g,c){
 if('kind' in c)return groups(g,c);
 const {newcomers=4}=c,r=sim(c);
 const shop=(x,col)=>{const o=g.group(x,0,-2);g.box(o,1.15,.9,1.1,.06,g.mat(C.white),0,.45,0);g.box(o,1.3,.24,1.25,.06,g.mat(col),0,1.02,0);g.box(o,.34,.55,.08,.03,g.mat(C.dark),0,.28,.57);return o};
 shop(-4.4,C.blue);shop(-2.9,C.blue);
 for(let i=0;i<4;i++)g.slab(-.9+i*1.45,-2,1.2,1.2,C.mist,.06);
 g.label('Old shops',-3.65,0,-3.6);g.label('Room for new places',1.3,0,-3.6);
 const resident=[0,1,2].map(i=>g.person(-4.6+i*1.05,-.4,C.grey));
 g.label('Residents at work',-3.55,0,.9);
 const come=Array.from({length:newcomers},(_,i)=>g.person(5,1.2+(i%2)*1.3,C.cyan));
 come.forEach((p,i)=>p.visible=false);
 const tag=g.label('',0,0,4.4,'num none');
 const events=[
  a=>{come.forEach((p,i)=>{p.visible=true;place(g,p,-3.6+i*1.15,0,2.4,a)});tag.set(newcomers+' looking for work','num');return newcomers+' newcomers arrive and queue for work.'},
  a=>{const coins=come.map((p,i)=>c.spend?g.disc(-3.4+i*1.15,.12,1.2,.22,.14,C.gold):null);return c.spend?'They rent, eat and buy services here, so shops have more customers.':'They send their money elsewhere, so no shop here gains a customer.'},
  a=>{if(c.invest)for(let i=0;i<Math.min(r.opened,4);i++){const s=shop(-.9+i*1.45,C.cyan);if(a)g.hop(s)}return !r.opened?'With no new customers here, no place opens.':c.invest?'Firms expand: '+r.opened+' new places open.':'Firms cannot expand: only '+r.opened+' places open in the old shops.'},
  a=>{come.slice(0,r.opened).forEach((p,i)=>place(g,p,-1.3+i*1.15,0,-.4,a));tag.set(r.waiting+' still looking','num'+(r.waiting?' bad':''));return r.waiting?r.waiting+' are still waiting for work.':'Each newcomer has a place, and no resident lost theirs.'},
 ];
 const ok=c.task?tasks.street.solved(c,c):!r.waiting;
 events.push(()=>r.waiting?(c.spend?'Demand grew, but supply of places could not keep up.':'Counting only new job seekers, the queue just gets longer.'):'Labour and demand both grew, so the number of jobs was not fixed.');
 return steps(r,ok,'Grey residents have jobs. Watch the queue and the empty plots.',events,900);
}
export const miss={
 street:(s,c)=>sim(c).waiting===0?'':!c.spend?'The newcomers spend nothing here, so firms get no new customers. They add workers without adding demand.':'There are new customers, but firms cannot expand, so too few places open and some people keep waiting.',
 rival:(s,c)=>c.group===hardest(c.kind)?'':c.group==='average'?'The city average barely moves because it mixes gainers and losers. It can hide the group that competes most closely.':'These workers do different work from most newcomers, so they are not the closest rivals.',
};
