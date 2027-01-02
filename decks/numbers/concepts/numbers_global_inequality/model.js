// Households from three places as balls on one income ruler, then two incomes as columns.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options} from '../../../../cards/steps.js';
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const REST=[1,2,2],RICH=[7,8,9],GROW=[[1,2,3],[3,6,12],[8,16,32]];
// Average distance between all pairs, relative to the average income.
export function spread(v){let s=0;for(const a of v)for(const b of v)s+=Math.abs(a-b);return s/v.length/v.reduce((a,b)=>a+b)}
export function world({stage}){
 const own=GROW[stage];
 return {own,all:spread([...REST,...own,...RICH]),within:own[2]/own[0]};
}
export function pair({change}){
 const [a,b]=[[5,50],[10,100],[15,60]][change];
 return {a,b,ratio:b/a,gap:b-a};
}
export const tasks={
 grow:{
  make(r){const want=pick(r,['fall','rise']);return {task:'grow',want,stage:0,show:['stage']}},
  q:s=>s.want==='fall'?'Widen the gaps inside the growing country while inequality among all these people falls.':'A country has caught up. Find the growth that pushes inequality among all these people back up.',
  solved:(s,c)=>c.stage===(c.want==='fall'?1:2),
  answer:s=>({stage:s.want==='fall'?1:2}),
  why:s=>s.want==='fall'?'Its households move toward richer ones even while they spread apart from each other.':'Once above the middle, its further gains carry it away from the poorer households.',
  real:'Within-country gaps and between-country gaps can move in opposite directions.'},
 ratio:{
  make(r){const want=pick(r,['ratio','gap']);return {task:'ratio',want,change:0,show:['change']}},
  q:s=>'Two people have 5 and 50. '+(s.want==='ratio'?'Keep their ratio the same while the money gap grows.':'Keep the money gap the same while the ratio shrinks.'),
  solved:(s,c)=>c.change===(c.want==='ratio'?1:2),
  answer:s=>({change:s.want==='ratio'?1:2}),
  why:s=>s.want==='ratio'?'Doubling both keeps the richer at ten times as much, and the gap doubles.':'Adding 10 to both keeps a gap of 45, and that gap counts for less at higher incomes.',
  real:'Say whether you mean ratios or money gaps.'},
};
export const figures={
 ruler:{stage:0,show:['stage']},
 pair:{change:1,show:['change']},
};
export const button='Let incomes grow';
export const settings=s=>shown([
 options('stage','Growth',['Not yet','Catches up','Far ahead']),
 options('change','Change',['Nothing','Both double','Both gain 10']),
],s);
export function timeline(g,c){return c.stage!=null?ruler(g,c):two(g,c)}
function ruler(g,c){
 const r=world(c),X=v=>-4.8+v*.3,rows=[[REST,-2.6,C.gold,'Other poor'],[GROW[0],0,C.blue,'Growing'],[RICH,2.6,C.purple,'Rich']];
 const balls=rows.map(([v,z,col,name])=>{g.slab(0,z,10.6,.5,C.floor,.08);g.label(name,-3.9,0,z-1);
  return v.map((x,i)=>g.ball(X(x),.4,z+(v[i-1]===x?.55:0),col,.3))});
 g.label('Poorer ← income → richer',0,0,4.6);
 const note=g.label('',2.4,0,-4.5);
 const start=world({stage:0}).all;
 return steps(r,c.task?tasks[c.task].solved(c,c):true,'Balls are households. The blue country is the one that grows.',[
  a=>{r.own.forEach((v,i)=>{const o=balls[1][i],to=[X(v),.4,0];if(a)g.move(o,to,700);else o.position.set(...to)});return ['The blue households stay where they began.','They move right, and also apart from each other.','They move far beyond the rich households.'][c.stage]},
  ()=>'Now compare everyone with everyone.',
  ()=>{const less=r.all<start-.001,more=r.all>world({stage:1}).all+.001&&c.stage===2;note.set(more?'World gaps back up':less?'World gaps smaller':'Where it began',more?'bad':less?'green':'');
   return more?'Their further gains widen the distance from the poorest.':less?'Across all people, inequality fell although blue gaps grew.':'Nothing has changed yet.'},
 ],950);
}
function two(g,c){
 const r=pair(c),H=v=>v*.04;
 const col=(x,v,colour)=>{g.slab(x,0,2.6,2,C.mist,.1);const o=g.group(x,.1,0);g.box(o,1.3,1,1.2,.05,g.mat(colour),0,.5,0);o.scale.y=H(v);return o};
 const a0=col(-2.8,5,C.cyan),b0=col(2.8,50,C.purple);
 const tags=[g.label('Has 5',-2.8,0,2.6),g.label('Has 50',2.8,0,2.6)];
 const ratio=g.label('Ratio 10',-2.6,0,4.6),gapTag=g.label('Gap 45',2.6,0,4.6);
 const grow=(o,from,to,a)=>{if(a)g.tween(550,q=>o.scale.y=H(from+(to-from)*q));else o.scale.y=H(to)};
 return steps(r,c.task?tasks[c.task].solved(c,c):true,'Two incomes. Watch both the ratio and the gap.',[
  a=>{grow(a0,5,r.a,a);grow(b0,50,r.b,a);tags[0].set('Has '+r.a);tags[1].set('Has '+r.b);return ['Nothing changes.','Both incomes double.','Both gain the same 10.'][c.change]},
  ()=>{ratio.set('Ratio '+r.ratio,'blue');return 'The richer has '+r.ratio+' times as much.'},
  ()=>{gapTag.set('Gap '+r.gap,'blue');return 'The money gap is '+r.gap+'.'},
 ],950);
}
export const miss={
 grow:(s,c)=>c.stage===0?'Nothing has grown yet, so neither the gaps inside nor the world measure has moved.':c.want==='fall'?'This growth carries the country far past the rich, and inequality among all people rises.':'Here the country is catching up, which lowers inequality among all these people.',
 ratio:(s,c)=>c.change===0?'Nothing changed, so neither the ratio nor the gap moved as asked.':c.want==='ratio'?'Adding the same amount keeps the gap and shrinks the ratio, the opposite of what was asked.':'Doubling keeps the ratio and widens the gap, the opposite of what was asked.',
};
