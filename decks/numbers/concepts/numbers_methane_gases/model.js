// Two equal puffs, methane and CO2, whose clouds are sized by their warming. Pure rules, then the field.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
// The weights quoted in the lesson. share: illustrative parts of human methane.
export const weight=window=>window===20?80:30;
export const SHARE={1:35,2:45,3:20};
export const covered=({first=0,second=0})=>[...new Set([first,second])].reduce((n,k)=>n+(SHARE[k]||0),0);
export const tasks={
 cut:{
  make:r=>({task:'cut',want:pick(r,[0,1]),cut:0,show:['cut']}),
  q:s=>s.want?'Which gas must fall toward no more releases to stop warming from piling up over centuries?':'Which gas, if releases fall, sees its level in the air drop within years to decades?',
  solved:(s,c)=>c.cut===s.want+1,
  answer:s=>({cut:s.want+1}),
  why:s=>s.want?'CO2 lasts for centuries and builds up, so it has to stop being added. Methane cuts do not replace that.':'Methane breaks down in about a decade, so when less is added its level soon falls.',
  real:'Near-term warming and the long build-up are different questions, and both cuts matter.'},
 sources:{
  make:r=>({task:'sources',need:pick(r,[60,70]),first:0,second:0,show:['first','second']}),
  q:s=>'In an illustration, farming gives 45% of human methane, fossil fuel leaks 35% and waste 20%. Which two sources would together cover at least '+s.need+'%?',
  solved:(s,c)=>covered(c)>=c.need,
  answer:()=>({first:1,second:2}),
  why:s=>s.need>65?'Only farming with fossil leaks reaches '+s.need+'%. Sealing leaks alone leaves most methane.':'Farming is the largest source, so any pair reaching '+s.need+'% includes it. Sealing leaks alone leaves most methane.',
  real:'Fossil fuels give about a third. Livestock and rice make farming the largest human source.'},
};
export const figures={puffs:{window:20,show:['window']}};
export const button='Release the gas';
export const settings=s=>shown([
 ['window','Compare over',[[20,'20 years'],[100,'100 years']]],
 options('cut','Releases fall',['Neither','Methane','CO2']),
 options('first','Address first',['Nothing','Fossil leaks','Farming','Waste']),
 options('second','Address second',['Nothing','Fossil leaks','Farming','Waste']),
],s);
const size=(g,o,s,a)=>{const to=Math.max(s,.02);if(!a){o.scale.setScalar(to);return}const from=o.scale.x;g.tween(700,q=>o.scale.setScalar(from+(to-from)*q))};
export function timeline(g,c){
 if(c.task==='sources')return sources(g,c);
 g.slab(0,1.6,10,2,C.mint,.15);
 const m=g.ball(-2.4,2,0,C.gold,1.5),d=g.ball(2.4,2,0,C.steel,1.5);
 m.scale.setScalar(.25);d.scale.setScalar(.25);
 g.label('Methane',-2.4,0,2.2);g.label('CO2',2.4,0,2.2);
 const tag=g.label('',0,0,4.2,'num none');
 let events,ok,result;
 if(c.task==='cut'){
  events=[
   a=>{size(g,m,1.1,a);size(g,d,1,a);return 'Both gases have been released for years.'},
   a=>{return c.cut===1?'Methane releases now fall.':c.cut===2?'CO2 releases now fall.':'Both are released as before.'},
   a=>{size(g,m,c.cut===1?.35:1.1,a);size(g,d,c.cut===2?1:1.35,a);tag.set('Decades later','num');
    return c.cut===1?'Methane breaks down, so its cloud shrinks.':c.cut===2?'The CO2 already there stays. It only stops growing.':'Both clouds stay large, and CO2 builds up.'},
  ];
  ok=tasks.cut.solved(c,c);result=c;
  events.push(()=>ok?'That is the gas that does what was asked.':c.cut?'That gas does not answer this question.':'Nothing was cut, so nothing changed.');
 }else{
  const w=weight(c.window);
  events=[
   a=>{size(g,m,1.3,a);size(g,d,.35,a);return 'One tonne each. Methane starts far stronger.'},
   a=>{size(g,m,c.window===20?1.1:.65,a);tag.set(c.window+' years: '+w+'×','num');return 'Averaged over '+c.window+' years, methane counts about '+w+' times CO2.'},
  ];
  ok=true;result={w};
  events.push(()=>c.window===20?'A short window makes the short-lived gas look stronger.':'A long window includes years when methane has gone.');
 }
 return steps(result,ok,'Two equal puffs. Cloud size shows warming.',events,1300);
}
// Three sources as stacks of cubes, one cube per five percent.
function sources(g,c){
 const X=[-3.4,0,3.4],names=['Fossil leaks','Farming','Waste'];
 const stacks=X.map((x,i)=>{
  g.slab(x,0,2.4,2,C.floor,.1);g.label(names[i],x,0,2.2);
  return Array.from({length:SHARE[i+1]/5},(_,k)=>{const o=g.group(x,.1,0);g.box(o,1,.36,1,.04,g.mat(C.gold),0,.2+k*.4,0);return o});
 });
 const tag=g.label('Covered 0%',0,0,4.1,'num');
 const events=[c.first,c.second].map((k,i)=>a=>{
  if(!k)return 'No '+(i?'second':'first')+' source is addressed.';
  stacks[k-1].forEach(o=>{o.children[0].material.color.set(C.green);if(a)g.hop(o)});
  tag.set('Covered '+covered(i?c:{first:c.first})+'%','num');
  return names[k-1]+' is addressed.';
 });
 const ok=tasks.sources.solved(c,c);
 events.push(()=>ok?'Together these cover enough of human methane.':'Too much methane is left untouched.');
 return steps(c,ok,'Each block is a part of human-caused methane.',events,1100);
}
export const miss={
 cut:(s,c)=>!c.cut?'Neither gas was cut, so neither level changes. Think about how long each gas lasts.'
  :c.want?'Methane fades within about a decade, so it does not pile up over centuries the way CO2 does.':'CO2 stays for centuries, so cutting its releases does not make its level drop soon.',
 sources:(s,c)=>'These choices cover '+covered(c)+'% of human methane, short of '+s.need+'%. Farming is the largest source.',
};
