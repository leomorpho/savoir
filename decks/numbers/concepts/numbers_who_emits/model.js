// Two countries on a podium that changes with the question asked, and a factory that moves abroad. Pure rules, then the ledger.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
const LENS=['Yearly total','Per person','Built up over time'];
// Illustrative: A is large and recent, B is small and industrialised early.
export const VALUES=[[10,5],[2,6],[12,30]];
export const leader=lens=>VALUES[lens][0]>VALUES[lens][1]?0:1;
export function books({used=0,abroad=false,plant=3}){
 const made=abroad?6-plant:6;
 return {made,used:6,shown:used?6:made};
}
const QUESTIONS=['who has added more to the warming so far','where present reductions are largest in scale','who emits more for each resident'];
const NEEDS=[2,0,1];
export const tasks={
 question:{
  make:r=>({task:'question',question:pick(r,[0,1,2]),lens:0,show:['lens']}),
  q:s=>'Two countries are compared. You want to know '+QUESTIONS[s.question]+'. Which figure answers that?',
  solved:(s,c)=>c.lens===NEEDS[c.question]+1,
  answer:s=>({lens:NEEDS[s.question]+1}),
  why:s=>s.question===0?'Warming follows emissions added over time, so the built-up total answers it.':s.question===1?'Yearly totals show the scale of what is being emitted now.':'Per person shares a total among residents, which changes the order.',
  real:'There is no single ranking. Ask the question first.'},
 books:{
  make:r=>({task:'books',plant:pick(r,[2,3]),used:0,abroad:false,show:['abroad','used']}),
  q:()=>'A rich country wants to report a fall but an auditor wants to see what its purchases cause. Where must the factory be, and how must emissions be counted, for the figure to hide no moved factory?',
  goals:[
   {t:'the factory has moved abroad',ok:c=>c.abroad},
   {t:'the figure still includes what its goods cause',ok:c=>c.used===1}],
  solved:(s,c)=>c.abroad&&c.used===1,
  answer:()=>({abroad:true,used:1}),
  why:()=>'Counted where goods are used, the imports still carry their emissions. The territorial figure falls although the atmosphere may gain nothing.',
  real:'To judge an industrial cut, check imports too.'},
};
export const figures={rank:{question:0,lens:1,show:['lens']}};
export const button='Rank them';
export const settings=s=>shown([
 options('lens','Figure',['Choose',...LENS]),
 ['abroad','Factory',[[false,'At home'],[true,'Abroad']]],
 options('used','Counted where',['Goods are made','Goods are used']),
],s);
const grow=(g,o,h,a)=>{const to=Math.max(h,.01);if(!a){o.scale.y=to;return}const from=o.scale.y;g.tween(700,q=>o.scale.y=from+(to-from)*q)};
const column=(g,x,z,col,w=1.6)=>{const o=g.group(x,.1,z);g.box(o,w,1,1.2,.05,g.mat(col),0,.5,0);o.scale.y=.01;return o};
export function timeline(g,c){
 if(c.task==='books')return ledger(g,c);
 const lens=c.lens-1;
 const cols=[[-2.3,'A: large',C.cyan],[2.3,'B: early',C.purple]].map(([x,name,col])=>{
  g.slab(x,0,2.6,2,C.floor,.1);g.label(name,x,0,2.4);
  return column(g,x,0,col);
 });
 const title=g.label('',0,0,4.2,'num none');
 const events=[
  a=>{
   if(lens<0)return 'No figure chosen yet, so there is no ranking.';
   const v=VALUES[lens],max=Math.max(...v);
   cols.forEach((o,i)=>grow(g,o,v[i]/max*4,a));
   title.set(LENS[lens],'num');
   return ['This year’s total: the large country leads.','Shared per resident, the smaller country leads.','Added up since industry began, the early one leads.'][lens];
  },
 ];
 const ok=c.task?tasks.question.solved(c,c):true;
 events.push(()=>lens<0?'Pick a figure first.':c.task&&!ok?'A true ranking, but not for this question.':(leader(lens)?'B':'A')+' leads on this figure. Another figure may differ.');
 return steps(c,ok,'Who emits most? It depends on the figure.',events,1200);
}
function ledger(g,c){
 const r=books(c);
 g.slab(-2.8,-2,3.4,2.4,C.mint,.12);g.slab(2.8,-2,3.4,2.4,C.mist,.12);
 g.label('Home',-2.8,0,-4.2);g.label('Abroad',2.8,0,-4.2);
 const plant=g.group(-2.8,.12,-2);g.box(plant,1.8,.8,1.2,.06,g.mat(C.wood),0,.4,0);g.box(plant,.3,.8,.3,.05,g.mat(C.dark),.5,1.1,0);
 const bar=column(g,0,2,C.gold,1.4);
 bar.scale.y=6*.5;
 g.label('Home figure',0,0,4);
 const tag=g.label('6',2.4,0,2,'num');
 const events=[
  a=>{
   if(!c.abroad)return 'The factory stays and its smoke is counted at home.';
   if(a)g.move(plant,[2.8,.12,-2],800,1.5);else plant.position.x=2.8;
   return 'The factory moves abroad, and the goods are imported.';
  },
  a=>{grow(g,bar,r.shown*.5,a);tag.set(String(r.shown),'num');
   return c.used?'Counting goods used here keeps the imports in.':'Counting goods made here sees only home smoke.'},
 ];
 const ok=tasks.books.solved(c,c);
 events.push(()=>ok?'The figure holds steady: the move is not hidden.':!c.abroad?'No factory moved, so there is nothing to catch.':'The figure fell although the goods are still bought.');
 return steps(r,ok,'One country, its factory and its yearly figure.',events,1200);
}
export const miss={
 question:(s,c)=>!c.lens?'No figure was chosen. Match the figure to what the question is really asking.'
  :LENS[c.lens-1]+' answers a different question from knowing '+QUESTIONS[s.question]+'.',
 books:(s,c)=>!c.abroad?'With the factory at home there is no moved production for the count to reveal or hide.'
  :'Counting only goods made at home drops the imports, so the moved factory is hidden by the figure.',
};
