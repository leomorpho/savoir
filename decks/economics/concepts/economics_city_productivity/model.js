// A town whose studios join up with engineers, and the pay of people who move. Pure rules, then the map and the bars.
import {C} from '../../../../cards/stage.js';
import {steps,shown,place} from '../../../../cards/steps.js';
import {pick,money} from '../../kit.js';
// the skill each new studio wants, in the order the town grows
const STUDIOS=['Film','Film','Music','Film','Games','Music'];
export function match({size=1,need=['Film','Music']}){
 const open=STUDIOS.slice(0,size),fit=need.map(k=>open.indexOf(k));
 return {open,fit,matched:fit.filter(i=>i>=0).length,all:fit.every(i=>i>=0)};
}
const smallest=need=>[1,3,5,6].find(size=>match({size,need}).all);
// compare: which people. when: which pay gap is read. Illustrative: city residents earn 40 more, movers gain 10 on arrival and 20 after some years.
export function gap({compare='all',when='arrive'}){
 return {raw:40,read:compare==='all'?40:when==='arrive'?10:20};
}
export const tasks={
 match:{
  make:r=>{const need=pick(r,[['Film','Music'],['Film','Games'],['Music','Games']]);return {task:'match',need,size:1,show:['size']}},
  q:s=>'Two sound engineers specialise in '+s.need.join(' and ').toLowerCase()+' work. Grow the town only as far as needed to give each a studio that fits.',
  solved:(s,c)=>c.size===smallest(c.need),
  answer:s=>({size:smallest(s.need)}),
  why:()=>'A bigger town holds more kinds of employer, so a specialist is more likely to find a fit.',
  real:'More employers in reach also make it easier to leave a poor match.'},
 gap:{
  make:r=>{const want=pick(r,['arrive','years']);return {task:'gap',want,compare:'all',when:want==='arrive'?'years':'arrive',show:['compare','when']}},
  q:s=>'City residents earn $40 more than rural ones. Read off what the city itself adds '+(s.want==='arrive'?'at the moment a worker arrives.':'after a worker has spent some years there.'),
  solved:(s,c)=>c.compare==='movers'&&c.when===c.want,
  answer:s=>({compare:'movers',when:s.want}),
  why:s=>'Following the same workers removes differences between people. '+(s.want==='arrive'?'Only part of the gain is there on arrival.':'More of the gain builds with time.'),
  real:'Some of that gain can stay with a worker after they leave.'},
};
export const figures={
 match:{size:1,need:['Film','Music'],show:['size']},
 movers:{compare:'all',when:'years',show:['compare']},
};
export const button='Open the town';
export const settings=s=>shown([
 ['size','Studios in town',[[1,'1'],[3,'3'],[5,'5'],[6,'6']]],
 ['compare','Compare',[['all','All residents'],['movers','Same movers']]],
 ['when','Read pay',[['arrive','On arrival'],['years','Years later']]],
],s);
const HUE={Film:C.cyan,Music:C.purple,Games:C.pink};
function movers(g,c){
 const r=gap(c),task=tasks[c.task],H=v=>v/14,follow=c.compare==='movers';
 g.slab(-2.6,0,4,3,C.mist,.1);g.slab(2.6,0,4,3,C.pale,.1);
 g.label('Rural',-2.6,0,2.8);g.label('City',2.6,0,2.8);
 const rural=[0,1,2].map(i=>g.person(-3.6+i,-.5,C.grey)),city=[0,1,2].map(i=>g.person(1.6+i,-.5,i?C.gold:C.grey));
 g.label('<span style="color:'+C.gold+'">●</span> more skilled or driven',0,0,-3);
 const tag=g.label('',0,0,4.4,'num none');
 const bar=(v,col)=>{const o=g.group(0,0,1.4);g.box(o,.9,H(v),.7,.03,g.mat(col),0,H(v)/2,0);return o};
 const events=follow?[
  a=>{const p=rural[2];p.m.color.set(C.cyan);place(g,p,.9,0,1,a);return 'One rural worker is followed into the city.'},
  a=>{place(g,rural[2],1.9,0,1,a);tag.set('Same worker: +$'+r.read,'num');bar(r.read,C.green).position.x=0;return c.when==='arrive'?'On arrival, that worker earns $10 more than before.':'Some years on, that worker earns $20 more than before.'},
 ]:[
  a=>{if(a)city.forEach(p=>g.hop(p));tag.set('Residents: +$'+r.read,'num');bar(r.read,C.gold).position.x=0;return 'All city residents earn $40 more than all rural residents.'},
  ()=>'Many city residents differ from rural ones, not only in where they live.',
 ];
 events.push(()=>follow?'Same person, so the gain of $'+r.read+' comes with the place.':'This $40 mixes what the city adds with who lives there.');
 return steps(r,task?task.solved(c,c):follow,'Two places and the pay gap between them.',events,1000);
}
export function timeline(g,c){
 if('compare' in c)return movers(g,c);
 const r=match(c),task=tasks[c.task];
 g.slab(0,-.4,9.6,5.8,C.mist,.08);
 const spot=[[-3.4,-2.2],[-1,-2.2],[1.4,-2.2],[3.6,-2.2],[-2.2,-.5],[2.4,-.5]];
 const people=c.need.map((k,i)=>g.person(i?2:-2,2.4,HUE[k]));
 c.need.forEach((k,i)=>g.label(k+' engineer',i?2:-2,0,3.7,'pill'));
 g.label('Coloured roofs: kind of work wanted',0,0,-4.2);
 const events=[
  a=>{r.open.forEach((k,i)=>{const [x,z]=spot[i],o=g.group(x,0,z);g.box(o,1.1,.6,.8,.05,g.mat(C.white),0,.3,0);g.box(o,1.25,.28,.95,.06,g.mat(HUE[k]),0,.72,0);if(a)g.hop(o)});return c.size===1?'A town with one studio, doing film work.':'The town has '+c.size+' studios, of several kinds.'},
  ...c.need.map((k,i)=>a=>{const n=r.fit[i];if(n<0){return 'No studio wants the '+k.toLowerCase()+' engineer.'}const [x,z]=spot[n];g.link([i?2:-2,2.4],[x,z+.6],HUE[k],.14);place(g,people[i],x+(i?.6:-.6),0,z+1,a);return 'The '+k.toLowerCase()+' engineer joins a studio that fits.'}),
 ];
 events.push(()=>r.all?'Both specialists find a fitting employer.':'A specialist without a fit must take other work or leave.');
 return steps(r,task?task.solved(c,c):r.all,'Two engineers with different specialities. Watch who finds a fit.',events,900);
}
export const miss={
 match:(s,c)=>tasks.match.solved(s,c)?'':!match(c).all?'A town of '+c.size+' studios has no employer for one of these specialities, so that engineer is left without a fit.':'Both engineers fit, but a smaller town than this would already have given each of them a studio.',
 gap:(s,c)=>tasks.gap.solved(s,c)?'':c.compare==='all'?'Comparing all residents gives the raw $40, which mixes what the city adds with who chooses to live there.':c.want==='arrive'?'This reads the movers years later, when gains have built up. The question asks about the moment of arrival.':'This reads the movers on arrival, before the gains that build over time have appeared.',
};
