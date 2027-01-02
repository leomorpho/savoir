// Pay as dots along one line, one colour per firm, and two countries side by side. Pure rules, then the dots.
import {C} from '../../../../cards/stage.js';
import {steps,shown,place} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
// between: how far firms’ average pay sits apart. within: how far pay differs inside a firm.
export function sim({between=1,within=0,firms=3}){
 const pay=Array.from({length:firms},(_,f)=>[-1,0,1].map(k=>(f-(firms-1)/2)*between+k*within*.35));
 const all=pay.flat();
 return {pay,spread:Math.max(...all)-Math.min(...all),inside:Math.max(...pay.map(p=>p[2]-p[0]))};
}
// tech, rules: whether the two countries share them. Pay spread starts at 2 in both.
export function pair({tech='different',rules='same'}){
 const a=2+2,b=2+(tech==='same'?2:0)+(rules==='different'?-1.4:0);
 return {a,b,differ:Math.abs(a-b)>.1};
}
export const tasks={
 widen:{
  make:r=>({task:'widen',firms:pick(r,[3,4]),between:1,within:0,show:['between','within']}),
  q:s=>s.firms+' firms pay their own staff exactly alike. Keep it that way, and still make pay across the country much more unequal.',
  solved:(s,c)=>c.between===2&&!c.within,
  answer:()=>({between:2,within:0}),
  why:()=>'Gaps between firms can widen the whole spread even when every firm is perfectly equal inside.',
  real:'In the actual rise, gaps inside firms also grew, but were the smaller part.'},
 test:{
  make:r=>({task:'test',force:pick(r,['computers','trade','online markets']),tech:'different',rules:'same',show:['tech','rules']}),
  q:s=>'Someone says '+s.force+' alone explain rising inequality. Choose two countries that could show the claim is not enough.',
  solved:(s,c)=>c.tech==='same'&&c.rules==='different',
  answer:()=>({tech:'same',rules:'different'}),
  why:s=>'If both meet the same '+s.force+' yet pay spreads differently, something else must also matter.',
  real:'A real comparison has many things differing at once, so the causes stay disputed.'},
};
export const figures={
 firms:{between:1,within:0,firms:3,show:['between']},
 lands:{tech:'same',rules:'same',force:'computers',show:['rules']},
};
export const button='Let pay change';
export const settings=s=>shown([
 ['between','Gap between firms',[[1,'Small'],[2,'Large']]],
 ['within','Gap inside firms',[[0,'None'],[1,'Some']]],
 ['tech',(s.force==='trade'?'Trade':s.force==='online markets'?'Online markets':'Computers'),[['same','Same in both'],['different','Only one']]],
 ['rules','Unions and taxes',[['same','Same'],['different','Differ']]],
],s);
function lands(g,c){
 const r=pair(c),task=tasks[c.task],force=c.force;
 const land=(z,name)=>{g.slab(0,z,9.4,1.9,z<0?C.pale:C.mist,.08);g.label(name,-3.6,0,z-1.6,'pill');
  return Array.from({length:7},(_,i)=>g.ball((i-3)/3*1.3,.3,z+(i%2)*.4-.2,C.cyan,.24))};
 const a=land(-1.8,'Country A'),b=land(2.2,'Country B');
 const spread=(dots,width,animate)=>dots.forEach((d,i)=>place(g,d,(i-3)/3*width,.3,d.position.z,animate));
 const tag=g.label('Same pay spread today',0,0,4.6,'num');
 const events=[
  a2=>{spread(a,1.3*r.a/2,a2);if(c.tech==='same')spread(b,1.3*(2+2)/2,a2);return c.tech==='same'?'Both countries get the same new '+force+'. Pay starts to spread in each.':'Only country A gets the new '+force+'. Its pay spreads.'},
  a2=>{spread(b,1.3*r.b/2,a2);return c.rules==='same'?'Unions and taxes are alike, so the new force reaches pay the same way.':'Country B’s unions and taxes differ, so its pay spreads less.'},
  ()=>{tag.set(r.differ?'Spreads differ':'Spreads match');return r.differ?'Country A’s pay is more spread out than B’s.':'The two countries end with the same spread.'},
 ];
 events.push(()=>c.tech!=='same'?'They differ in '+force+' too, so this cannot rule it out as the whole story.':r.differ?'A force they share cannot explain the difference between them.':'Nothing here tells the one cause from any other.');
 return steps(r,task?task.solved(c,c):c.tech==='same'&&r.differ,'Each dot is a worker. Further apart means more unequal pay.',events,1000);
}
export function timeline(g,c){
 if('tech' in c)return lands(g,c);
 const {firms,between,within}=c,r=sim(c),base=sim({firms,between:1,within:0}),task=tasks[c.task];
 const cols=[C.cyan,C.purple,C.pink,C.brown],X=v=>v*1.45,Z=f=>-2.4+f*1.35;
 g.slab(0,Z((firms-1)/2),9.6,firms*1.35+.5,C.mist,.08);
 const dots=base.pay.map((p,f)=>p.map((v,k)=>g.ball(X(v)+(k-1)*.34,.3,Z(f),cols[f],.17)));
 g.label('Low pay',-3.7,0,Z(firms-1)+1.6);g.label('High pay →',3.5,0,Z(firms-1)+1.6);
 g.label('One row per firm',0,0,-4);
 const move=(pay,animate,only)=>pay.forEach((p,f)=>p.forEach((v,k)=>place(g,dots[f][k],X(v)+(only?0:(1-within)*(k-1)*.34),.3,Z(f),animate)));
 const events=[
  a=>{move(sim({firms,between,within:0}).pay,a);return between===1?'Firms stay about as far apart as before.':'High-paying firms pull further ahead of low-paying ones.'},
  a=>{move(r.pay,a);return within?'Pay also spreads inside each firm.':'Inside each firm, everyone is still paid alike.'},
 ];
 const wide=r.spread>base.spread+.1;
 events.push(()=>wide?(within?'The country is more unequal, from gaps both between and inside firms.':'The country is much more unequal, though no firm is unequal inside.'):within?'Pay spread a little inside firms.':'The spread is as it was.');
 return steps(r,task?task.solved(c,c):wide,'Each dot is a worker, placed by pay. Each colour is one firm.',events,1000);
}
export const miss={
 widen:(s,c)=>tasks.widen.solved(s,c)?'':c.within?'Pay now differs inside each firm, but the question keeps every firm equal inside. Widen only the gap between firms.':'The firms are no further apart than before, so pay across the country has not become much more unequal.',
 test:(s,c)=>tasks.test.solved(s,c)?'':c.tech!=='same'?'The countries differ in the suspected cause itself, so a difference in pay would not rule it out as the only cause.':'The countries share everything that matters here, so their pay moves alike and the claim is never put to the test.',
};
