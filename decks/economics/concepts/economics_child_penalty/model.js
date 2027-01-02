// Two partners’ earnings from a first child on. Pure rules, then two paths that stay together or split.
import {C} from '../../../../cards/stage.js';
import {steps,shown} from '../../../../cards/steps.js';
import {pick,money} from '../../kit.js';
const YEARS=5;
// cover: colleagues can hand work over, so no extra pay for being on call. split: who takes the on-call job.
// change: a workplace change. One on-call job pays 200, a flexible one 80. With cover, both kinds pay 100.
export function sim({cover=false,split='one',change='none'}){
 const covered=cover||change==='cover';
 const on=covered?100:200,flex=covered?100:80;
 const pay=covered?[100,100]:split==='one'?[on,flex]:split==='both'?[flex,flex]:[110,110];
 const years=Array.from({length:YEARS+1},(_,y)=>pay.map(p=>y?100+(p-100)*y/YEARS:100));
 return {pay,years,household:pay[0]+pay[1],gap:pay[0]-pay[1]};
}
export const tasks={
 change:{
  make:r=>({task:'change',cover:false,split:'one',change:'leave',job:pick(r,['law','consulting','finance']),show:['change']}),
  q:s=>'In a '+s.job+' firm, one parent takes the on-call job and the other the flexible one. Pick the change that keeps their earnings from drifting apart.',
  solved:(s,c)=>c.change==='cover',
  answer:()=>({change:'cover'}),
  why:()=>'When colleagues can stand in, being unavailable costs little. Leave and equal rates for equal work leave the premium in place.',
  real:'Pharmacy is the standard example of work that colleagues can hand over.'},
 split:{
  make:r=>{const want=pick(r,['most','level']);return {task:'split',want,cover:false,split:want==='most'?'half':'one',change:'none',show:['split']}},
  q:s=>'An on-call job pays far more than double a half-time one. '+(s.want==='most'?'Which split earns this family the most?':'Keep the two careers level, while earning the family as much as that allows.'),
  solved:(s,c)=>c.split===(c.want==='most'?'one':'half'),
  answer:s=>({split:s.want==='most'?'one':'half'}),
  why:s=>s.want==='most'?'One partner takes the whole premium, so the household earns most while the two careers split.':'Sharing keeps both careers level and keeps part of the premium, at the cost of some family income.',
  real:'Norms often shape which partner steps back. The sums alone do not choose the mother.'},
};
export const figures={premium:{cover:false,split:'one',change:'none',show:['cover']}};
export const button='A child arrives';
export const settings=s=>shown([
 ['cover','Colleagues cover',[[false,'Cannot'],[true,'Can']]],
 ['change','Workplace change',[['leave','More leave'],['equal','Equal rates'],['cover','Colleagues cover']]],
 ['split','Who takes on call',[['half','Share it'],['one','One does'],['both','Neither']]],
],s);
export function timeline(g,c){
 const r=sim(c),task=tasks[c.task],X=i=>-3.7+i*1.4,Z=v=>2.2-(v-100)*.031;
 g.slab(0,0,9.6,6.6,C.mist,.08);
 g.label('Before',X(0),0,4.2);g.label('Years after a first child →',1,0,4.2);
 g.label('Earnings ↑',-3.6,0,-4.3);
 g.label('<span style="color:'+C.cyan+'">■</span> parent A',-.6,0,-4.3);g.label('<span style="color:'+C.purple+'">■</span> parent B',2.9,0,-4.3);
 const cols=[C.cyan,C.purple];
 const dot=(i,k,v)=>g.disc(X(i),.1+k*.05,Z(v)+(k?.16:-.16),.17,.14,cols[k]);
 for(const k of [0,1])dot(0,k,100);
 g.disc(X(0),.08,Z(100),.34,.06,C.gold);
 const note=g.label('',0,0,-2.9,'num none');
 const events=r.years.slice(1).map((pay,i)=>a=>{
  pay.forEach((v,k)=>{const o=dot(i+1,k,v);g.link([X(i),Z(r.years[i][k])+(k?.16:-.16)],[X(i+1),Z(v)+(k?.16:-.16)],cols[k],.16);if(a)g.hop(o)});
  note.set('A '+money(pay[0])+' · B '+money(pay[1]),'num');
  return 'Year '+(i+1)+': A earns '+money(pay[0])+', B earns '+money(pay[1])+'.';
 });
 events.push(()=>'Family total '+money(r.household)+', gap between partners '+money(r.gap)+'.');
 if(c.task==='split'&&c.cover)events.push(()=>c.split==='half'?'Both parents take shifts, and the two earnings stay equal.':c.split==='one'?'One parent takes every shift. Their pay is equal, but their duties differ.':'Neither parent takes a shift, so someone else must cover them.');
 const ok=task?task.solved(c,c):r.gap===0;
 return steps(r,ok,'Both start on equal pay. Each line follows one parent’s yearly earnings.',events,700);
}
export const miss={
 change:(s,c)=>c.change==='cover'?'':c.change==='leave'?'More leave gives time off, but the job still pays a large premium for being available after it. The lines still split.':'Each employer already pays equal rates for equal work. The two jobs differ, so the gap between partners stays.',
 split:(s,c)=>tasks.split.solved(s,c)?'':c.cover?(c.split==='one'?'One parent takes all the shifts even though sharing would leave family pay unchanged.':'Neither parent takes a shift, so the family leaves its on-call duties uncovered.'):c.split==='half'?'Sharing the on-call job loses most of its extra pay, so this family earns less than if one partner held it whole.':'With neither on call, the family gives up the large premium and earns the least.',
};
