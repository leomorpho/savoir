// A person fills a tank from a gauge. Sensor, person and tap each follow their rule.
// late: the gauge shows the level from before the last pour. size: cups per pour. line: where to stop; the rim is one cup higher.
import {C} from '../../../../cards/stage.js';
import {steps,shown} from '../../../../cards/steps.js';
import {flag,cross} from '../../../../cards/parts.js';
export function fill(c){
 const {late,size,line}={...c,...c.preset};
 const levels=[0],seen=[];
 while(levels.length<9){
  const read=late?levels[Math.max(0,levels.length-2)]:levels.at(-1);
  seen.push(read);
  if(read>=line)break;
  levels.push(levels.at(-1)+Number(size));
 }
 const top=levels.at(-1),reached=levels.findIndex(v=>v>=line);
 return {levels,seen,top,pours:reached,spill:top>line+1,line};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const inTime=c=>{const r=fill(c);return !r.spill&&r.pours>0&&(({...c,...c.preset}).late||r.pours<=3)};
export const tasks={
 fix:{
  make(r){const late=pick(r,[true,false]),preset={late,line:4};return {task:'fix',late,line:4,preset,size:late?2:1,show:['size']}},
  q:s=>s.late?'The gauge lags one pour behind. There is no hurry. Choose a pour size that fills to the line without spilling.'
   :'The gauge is up to date. Reach the line in at most 3 pours, without spilling.',
  solved:(s,c)=>inTime({...c,...s.preset}),
  answer:s=>({size:s.late?1:2}),
  why:s=>s.late?'With an old reading, one more pour always follows the line. A small pour keeps that extra water below the rim.':'With a fresh reading nothing extra is poured, so <kbd>2 cups</kbd> is safe and fast. <kbd>1 cup</kbd> needs 4 pours.',
  real:'Autoscalers and retry loops act on old measurements. The older the reading, the gentler each step must be.'},
 break:{
  make(r){const line=pick(r,[2,4]);return {task:'break',line,late:false,size:1,preset:{line},show:['late','size']}},
  q:s=>'The sensor, the person and the tap each follow their rule. Stop line: '+s.line+' cups. Make the tank spill anyway.',
  solved:(s,c)=>fill({...c,...s.preset}).spill,
  answer:()=>({late:true,size:2}),
  why:()=>'A late reading with a big pour: the person keeps pouring on old news, and each pour is large. No single part is broken.',
  real:'Ask which combinations of correct parts can be unsafe, not only which part can break.'},
};
export const figures={lag:{late:true,size:2,line:4,show:['late']}};
export const button='Start filling';
export const settings=s=>shown([
 ['late','Gauge',[[false,'Up to date'],[true,'One pour old']]],
 ['size','Each pour',[[1,'1 cup'],[2,'2 cups']]],
],s);
const H=.62;
export function timeline(g,c){
 c={...c,...c.preset};
 const r=fill(c),line=r.line,rim=line+1,h=Math.min(H,3.4/Math.max(rim,4));
 // the tank: a stack of water slices inside two posts
 const TX=-1.2,Z=-1.2;
 g.slab(TX,Z,2.9,2.4,C.steel,.25);
 for(const d of [-1.3,1.3])g.box(g.group(TX+d,0,Z),.18,rim*h+.25,.18,.04,g.mat(C.dark),0,(rim*h+.25)/2,0);
 const slice=i=>{const s=g.group(TX,.25+i*h,Z);s.m=g.mat(i<rim?C.sky:C.red);g.box(s,2.3,h*.82,1.9,.08,s.m,0,h/2,0);return s};
 flag(g,TX+1.95,Z,C.green,.25+line*h-1.18);
 g.label('Stop line',3,.25+line*h,Z);
 // what the person sees: a small column beside them
 const GX=3.1,GZ=2.9;
 g.slab(GX,GZ,1.3,1.1,C.dark,.2);
 const gauge=[];const show=n=>{while(gauge.length<n){const s=g.group(GX,.2+gauge.length*h*.6,GZ);s.m=g.mat(C.gold);g.box(s,.85,h*.48,.7,.05,s.m,0,h*.3,0);gauge.push(s)}while(gauge.length>n)g.remove(gauge.pop())};
 g.label('Gauge shows',GX,0,5.1);
 const who=g.person(.3,3.4,C.purple);
 g.label('Tank',TX,0,1.3);
 let n=0;
 const pour=(from,to,a)=>{for(let i=from;i<to;i++){const s=slice(i);if(a){s.position.y+=2;g.move(s,[TX,.25+i*h,Z],320)}}};
 const steps_=r.levels.slice(1).map((level,k)=>({level,read:r.seen[k],from:r.levels[k]}));
 const events=steps_.map(s=>a=>{
  show(s.read);pour(s.from,s.level,a);if(a)g.hop(who);
  if(s.level>rim){const x=cross(g,TX,.25+s.level*h+.5,Z,1.4);if(a)g.shake(x);return 'Gauge says '+s.read+', so one more pour. The tank overflows.'}
  return 'Gauge says '+s.read+', below the line. Pour. The tank holds '+s.level+'.';
 });
 events.push(a=>{
  show(r.seen.at(-1));
  if(r.spill)return 'Every part kept its rule. The old reading made the person pour too much, and it spilled.';
  if(!c.late&&c.task==='fix'&&r.pours>3)return 'Safe, but '+r.pours+' pours were needed. Too slow.';
  return 'The gauge reaches the line, so the person stops. The tank holds '+r.top+' cups, no spill.';
 });
 const first=(c.late?'The gauge lags one pour behind.':'The gauge is up to date.')+' The person pours until it shows the line.';
 const task=tasks[c.task];
 return steps(r,task?task.solved(c,c):!r.spill,first,events,900);
}
export const miss={
 fix:(s,c)=>{const k={...c,...s.preset},r=fill(k);
  return r.spill?'The gauge was one pour behind, so the person poured once more than needed. With 2 cups that extra went over the rim.'
   :!k.late&&r.pours>3?'With a fresh gauge nothing is wasted, but 1 cup at a time takes '+r.pours+' pours, more than the 3 allowed.':''},
 break:(s,c)=>{const k={...c,...s.preset},r=fill(k);
  return r.spill?'':k.late?'The gauge lagged, but each pour was only 1 cup, so the extra water stayed under the rim.':'The gauge was up to date, so the person stopped as soon as the line was reached.'},
};
