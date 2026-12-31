// Cafés on a map cut into two cells. The user stands near the line between them.
// cells: search the user's 'own' cell, or also the one next to it that the circle 'near' touches.
// check: list 'all' candidates, or measure the 'dist'ance of each. side: -1 the user is left of the line, 1 right.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {brick} from '../../../../cards/parts.js';
export const REACH=2.8,YOU=[-1,1.3];
// written for a user on the left: a near one, the near one across the line, a far one in the same cell, a far one in the other
export const CAFES=[[-2.9,.1],[1,.4],[-3.2,4.7],[3.1,-1.5]];
export function find({cells,check}){
 const cafes=CAFES.map(([x,z])=>{
  const near=Math.hypot(x-YOU[0],z-YOU[1])<=REACH,searched=cells==='near'||x<0,listed=searched&&(check==='all'||near);
  return {x,z,near,searched,listed};
 });
 return {cafes,missed:cafes.filter(c=>c.near&&!c.listed).length,extra:cafes.filter(c=>!c.near&&c.listed).length};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const WHERE=s=>'A map is cut into two cells. You stand just '+(s.side<0?'left':'right')+' of the line between them. ';
export const tasks={
 fix:{
  make(r){const [cells,check]=pick(r,[['own','all'],['own','dist'],['near','all']]);return {task:'fix',side:pick(r,[-1,1]),cells,check,show:['cells','check']}},
  q:s=>WHERE(s)+'Set up the search for cafés inside the circle so that:',
  goals:[
   {t:'every café inside the circle is listed',ok:c=>!find(c).missed},
   {t:'no café outside the circle is listed',ok:c=>!find(c).extra}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:()=>({cells:'near',check:'dist'}),
  why:()=>'The circle crosses the line, so search both cells with <kbd>Both cells</kbd>. Cells only give candidates, so <kbd>Measure each</kbd> removes the far ones.',
  real:'Location and text indexes narrow the candidates cheaply. The query’s real condition still has to be applied to each one.'},
 break:{
  make(r){const want=r()<.5?'miss':'far';
   return {task:'break',want,side:pick(r,[-1,1]),cells:want==='miss'?'near':pick(r,['own','near']),check:want==='far'?'dist':pick(r,['all','dist']),show:['cells','check']}},
  q:s=>WHERE(s)+'Make the search '+(s.want==='miss'?'miss a café that is inside the circle.':'list a café that is outside the circle.'),
  solved:(s,c)=>s.want==='miss'?find(c).missed>0:find(c).extra>0,
  answer:s=>s.want==='miss'?{cells:'own'}:{check:'all'},
  why:s=>s.want==='miss'?'With <kbd>Own cell</kbd>, the café just across the line is never a candidate, however close it is.'
   :'With <kbd>List them all</kbd>, everything in a searched cell is returned, and a cell is larger than your circle in places.',
  real:'Test searches at cell edges, not only with points well inside one cell.'},
};
export const figures={map:{side:-1,cells:'own',check:'dist',show:['cells']}};
export const button='Search for cafés';
export const settings=s=>shown([
 choices('cells','Search',{own:'Own cell',near:'Both cells'}),
 choices('check','Candidates',{all:'List them all',dist:'Measure each'})
],s);
export function timeline(g,c){
 const r=find(c),S=-c.side,X=x=>x*S,near=c.cells==='near',all=c.check==='all';
 // the cell that is searched is blue
 for(const k of [-1,1])g.slab(X(k*2.15),1.4,4.2,8.8,near||k<0?C.pale:C.mist,.14);
 g.label('Cell 1',-2.2,0,-4);
 g.label('Cell 2',2.2,0,-4);
 const [ux,uz]=YOU;
 for(let i=0;i<30;i++){
  const a=i/30*Math.PI*2,x=ux+Math.cos(a)*REACH,z=uz+Math.sin(a)*REACH;
  brick(g,X(x),.2,z,.2,.12,.2,C.purple);
 }
 g.person(X(ux),uz,C.purple);
 g.label('You',X(ux),0,uz+1.3,'pill');
 const cafes=r.cafes.map(k=>{
  const o=g.group(X(k.x),.14,k.z);
  o.m=g.mat(C.white);
  g.box(o,1.2,.9,.8,.08,o.m,0,.45,0);g.box(o,1.36,.18,.96,.06,g.mat(C.brown),0,.99,0);g.box(o,.3,.46,.1,.03,g.mat(C.dark),0,.23,.42);
  return o;
 });
 g.label('Cafés',0,0,6.8);
 const task=tasks[c.task],ok=task?task.solved(c,c):!r.missed&&!r.extra;
 const first=near?'Both cells are searched. The dotted circle shows how far you want to walk.':'Only your own cell is searched. The dotted circle shows how far you want to walk.';
 return steps(r,ok,first,[
  a=>{
   r.cafes.forEach((k,i)=>{if(!k.searched)return;cafes[i].m.color.set(C.sky);if(a)g.hop(cafes[i])});
   return 'The index hands back every café in '+(near?'both cells':'your cell')+'. These are only candidates.';
  },
  a=>{
   if(all)return 'Every candidate goes straight into the list, near or far.';
   r.cafes.forEach((k,i)=>{if(k.searched&&!k.near){cafes[i].m.color.set(C.mute);if(a)g.shake(cafes[i])}});
   return 'Each candidate is measured. The ones outside the circle are dropped.';
  },
  ()=>{
   r.cafes.forEach((k,i)=>{
    const o=cafes[i];
    if(k.listed)o.m.color.set(k.near?C.green:C.red);
    else if(k.near){o.m.color.set(C.red);g.label('Missed',X(k.x-.3),0,k.z+1.3,'pill bad')}
   });
   if(r.missed&&r.extra)return 'A close café is missed across the line, and a far one is listed.';
   if(r.missed)return 'A café just across the line is missed: its cell was never searched.';
   if(r.extra)return (r.extra>1?'Cafés':'A café')+' outside the circle '+(r.extra>1?'are':'is')+' listed. Same cell does not mean near.';
   return 'Both close cafés are listed, and nothing farther away.';
  },
 ],1400);
}
export const miss={
 fix:(s,c)=>{
  const r=find(c);
  if(r.missed&&r.extra)return 'Only your cell was searched, so the café across the line was missed. Without measuring, a far café was listed too.';
  if(r.missed)return 'The distances were right, but only your cell was searched. The close café across the line never became a candidate.';
  return 'Both cells were searched, but every candidate was listed. A cell holds places that are farther away than your circle reaches.';
 },
 break:(s,c)=>s.want==='miss'?'Both cells were searched, so every café inside the circle became a candidate and none was missed.'
  :'Each candidate was measured, so every café outside the circle was dropped before the list was shown.',
};
