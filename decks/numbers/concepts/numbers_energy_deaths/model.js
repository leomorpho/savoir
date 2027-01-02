// Harm for the same electricity: a slow daily stream against a rare event, and the harm a response itself can do.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
// Illustrative harm marks per year of the same output. Coal is mostly daily air; solar very little.
export function years({span=1}){return {coal:span*4,solar:Math.ceil(span/5)}}
// Two sources with different output. Each harm is [accident, daily air].
export function fair({basis='total',harm='accidents'}){
 const coal={made:4,acc:1,air:11},other={made:1,acc:2,air:0};
 const value=s=>(s.acc+(harm==='all'?s.air:0))/(basis==='unit'?s.made:1);
 return {coal:value(coal),other:value(other),ok:basis==='unit'&&harm==='all'};
}
export function respond({plan='all',hazard='low'}){
 const h={low:1,high:4}[hazard],move=3;
 const harm={all:move+.2,none:h,weigh:Math.min(h,move)*.8}[plan];
 return {harm,exposed:plan==='none'?h:plan==='weigh'&&h<move?h*.8:.2,moved:plan==='all'?move:plan==='weigh'&&h>=move?move*.8-.2:0};
}
export const tasks={
 fair:{
  make:r=>({task:'fair',...pick(r,[{basis:'total',harm:'accidents'},{basis:'unit',harm:'accidents'},{basis:'total',harm:'all'}]),show:['basis','harm']}),
  q:()=>'Compare a coal plant with a source that made much less electricity. Set up a fair comparison of harm.',
  solved:(s,c)=>fair(c).ok,
  answer:()=>({basis:'unit',harm:'all'}),
  why:()=>'Harm must be set against the same electricity delivered, and daily air pollution belongs beside accidents.',
  real:'Estimates vary widely, yet coal stays far above solar even at the low end.'},
 respond:{
  make:r=>({task:'respond',hazard:pick(r,['low','high']),plan:'none',show:['plan']}),
  q:s=>'After an accident the hazard outside is '+s.hazard+', and moving people has harms of its own. Choose a response that weighs both.',
  solved:(s,c)=>c.plan==='weigh',
  answer:()=>({plan:'weigh'}),
  why:s=>s.hazard==='low'?'Here the move would harm more than the hazard, so disruption has to be counted.':'Here the hazard is greater than the harm of moving, but disruption still needs care.',
  real:'Evacuation and disruption can cause deaths too.'},
};
export const miss={
 fair:(s,c)=>c.basis!=='unit'?'Totals set a large producer against a small one, so the sizes of the plants decide the result.'
  :'Accidents alone leave out the daily air pollution, which is where most of coal’s harm lies.',
 respond:(s,c)=>c.plan==='all'?'Everyone was moved without looking at the size of the hazard or at what the move itself does to people.'
  :'The hazard was ignored. A response must weigh the danger of staying as well as the harm of leaving.',
};
export const figures={towns:{span:1,show:['span']}};
export const button='Count the harm';
export const settings=s=>shown([
 ['span','Years running',[[1,'1'],[5,'5'],[10,'10']]],
 choices('basis','Compare',{total:'Totals',unit:'Per unit made'}),
 choices('harm','Include',{accidents:'Accidents',all:'Daily air too'}),
 choices('plan','Response',{all:'Move all',none:'Change none',weigh:'Weigh both'}),
],s);
const mark=(g,x,z,col,a)=>{const o=g.disc(x,.1,z,.17,.12,col);if(a)g.hop(o)};
function towns(g,c){
 const r=years(c);
 const plant=(x,coal)=>{const o=g.group(x,0,-2.6);if(coal){g.box(o,1.8,.9,1,.05,g.mat(C.off),0,.45,0);g.box(o,.35,1.5,.35,.08,g.mat(C.steel),.5,1.1,0)}else for(let i=0;i<3;i++)g.box(o,.5,.1,.9,.02,g.mat(C.night),-.6+i*.6,.4,0).rotation.x=.5};
 plant(-2.6,true);plant(2.6,false);
 g.slab(-2.6,.9,4.2,4,C.floor,.06);g.slab(2.6,.9,4.2,4,C.floor,.06);
 g.label('Coal town',-2.6,0,3.5);g.label('Solar town',2.6,0,3.5);
 const tag=g.label('Same power',0,2.2,-2.6,'pill');
 let shownCoal=0,shownSolar=0;
 const events=[1,2,3].map(k=>a=>{
  const y=Math.max(1,Math.round(c.span*k/3)),now=years({span:y});
  while(shownCoal<now.coal){mark(g,-4.3+(shownCoal%8)*.48,-.7+Math.floor(shownCoal/8)*.66,C.red,a);shownCoal++}
  while(shownSolar<now.solar){mark(g,.9+(shownSolar%8)*.48,-.7,C.red,a);shownSolar++}
  return 'Year '+y+': smoke adds harm quietly, day after day.';
 });
 events.push(()=>'No single headline, yet coal’s harm far exceeds solar’s for the same power.');
 return steps(r,true,'Two towns make the same electricity. Each red mark is harm.',events,1000);
}
function scales(g,c){
 const r=fair(c);
 g.slab(0,0,8.6,2,C.floor,.08);
 g.label('Coal: made 4',-2.2,0,2.3);g.label('Other: made 1',2.2,0,2.3);
 const col=(x,v,colour,a)=>{const h=Math.max(.05,v*.28),o=g.group(x,.08,0);g.box(o,1.6,h,1,.04,g.mat(colour),0,h/2,0);if(a)g.tween(500,q=>o.scale.y=q||.001)};
 const tag=g.label('',0,0,3.9,'num none');
 const events=[
  a=>{col(-2.2,r.coal,C.off,a);return 'Coal’s harm, counted your way.'},
  a=>{col(2.2,r.other,C.purple,a);return 'The other source, counted the same way.'},
  ()=>{tag.set(r.coal>r.other?'Coal harms more':'Coal looks safer','num');return r.ok?'Per unit, daily air included: coal is far more harmful.':c.basis==='total'?'Totals mix up how harmful with how much was made.':'Without daily air, coal’s main harm is missing.'},
 ];
 return steps(r,c.task?tasks.fair.solved(c,c):true,'The taller column looks more harmful. Watch what it counts.',events,1100);
}
function response(g,c){
 const r=respond(c);
 g.slab(0,0,8.6,2,C.floor,.08);
 g.label('From the hazard',-2.2,0,2.3);g.label('From the response',2.2,0,2.3);
 const col=(x,v,colour,a)=>{const h=Math.max(.05,v*.8),o=g.group(x,.08,0);g.box(o,1.6,h,1,.04,g.mat(colour),0,h/2,0);if(a)g.tween(500,q=>o.scale.y=q||.001)};
 const tag=g.label('',0,0,3.9,'num none');
 const events=[
  a=>{col(-2.2,r.exposed,C.red,a);return 'Harm that reaches people from the hazard itself.'},
  a=>{col(2.2,r.moved,C.gold,a);return 'Harm caused by moving and disrupting their care.'},
  ()=>{tag.set('Hazard '+c.hazard,'num');return c.plan==='weigh'?'Both harms were counted before choosing.':'Only one side was considered.'},
 ];
 return steps(r,c.task?tasks.respond.solved(c,c):true,'Two kinds of harm. A response can add to one while cutting the other.',events,1100);
}
export const timeline=(g,c)=>c.task==='fair'?scales(g,c):c.task==='respond'?response(g,c):towns(g,c);
