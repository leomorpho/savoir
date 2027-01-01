// Real Iris petal lengths, in cm. Four setosa flowers and one virginica.
// Rows are zero-based in the scikit-learn Iris copy; see lesson for provenance.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
export const samples={a:[1.4,1.4,1.3,1.5,6],b:[1.4,1.4,1.3,1.5,6.7]};
export function run({sample='a',loss}){
 const y=samples[sample],mid=[...y].sort((a,b)=>a-b)[2];
 const fit=loss==='square'?y.reduce((a,b)=>a+b,0)/y.length:mid;
 return {y,fit,median:mid,residuals:y.map(v=>v-fit)};
}
export const tasks={
 fix:{
  make:r=>({task:'fix',sample:r()<.5?'a':'b',loss:'square',show:['loss']}),
  q:()=> 'Fit one constant to five flower lengths. Keep the long flower from pulling the fit away from the four short flowers.',
  solved:(s,c)=>run(c).fit===run(c).median,
  answer:()=>({loss:'absolute'}),
  why:()=>'<kbd>Absolute</kbd> chooses the middle length. One distant flower cannot drag that middle away from the cluster.',
  real:'A constant fit isolates the loss choice. A larger model can also respond differently to extreme residuals.'},
 break:{
  make:r=>({task:'break',sample:r()<.5?'a':'b',loss:'absolute',show:['loss']}),
  q:()=> 'Use the same five lengths. Make the distant flower pull the constant fit above the whole cluster of short flowers.',
  solved:(s,c)=>run(c).fit>Math.max(...run(c).y.slice(0,4)),
  answer:()=>({loss:'square'}),
  why:()=>'<kbd>Squared</kbd> chooses the mean. The large residual pulls more strongly than each small residual.',
  real:'That sensitivity can be useful when large numerical mistakes really do deserve much higher cost.'},
};
export const figures={demo:{sample:'a',loss:'square',show:['loss']}};
export const button='Fit the constant';
export const settings=s=>shown([choices('loss','Loss',{square:'Squared',absolute:'Absolute'})],s);
export function timeline(g,c){
 const r=run(c),X=[-3.5,-1.75,0,1.75,3.5],z=v=>5-v*1.5;
 g.label('petal length · cm',0,0,-6.1);
 g.link([-4.4,-5.5],[-4.4,4.4],C.steel,.08);
 for(const v of [1,3,5,7])g.label(String(v),-4.85,0,z(v),'id');
 const dots=r.y.map((v,i)=>g.ball(X[i],.2,z(v),i===4?C.cyan:C.purple,.18));
 const line=g.link([-4,z(1.4)],[4,z(1.4)],C.blue,.12);
 const tag=g.label('constant fit',0,0,5.2);
 let residuals=[];
 return steps(r,c.task?tasks[c.task].solved(c,c):true,
  'Five measured flowers, one constant prediction. Watch how the distant flower pulls the line.',[
  a=>{
   residuals=r.y.map((v,i)=>g.link([X[i],z(1.4)],[X[i],z(v)],C.gold,c.loss==='square'?Math.max(.07,Math.abs(v-1.4)*.09):.09));
   if(a)g.hop(dots[4]);
   return c.loss==='square'?'Squared loss gives the longest residual the strongest pull.':'Absolute loss gives every nonzero residual the same pull size.'},
  a=>{
   residuals.forEach(o=>g.remove(o));
   place(g,line,0,.04,z(r.fit),a);
   r.y.forEach((v,i)=>g.link([X[i],z(r.fit)],[X[i],z(v)],C.gold,.07));
   tag.set('fit '+r.fit.toFixed(2)+' cm','pill blue');
   return c.loss==='square'?'The fit moves toward the distant flower to reduce its large squared cost.':'The fit stays at the median, inside the cluster of short flowers.'},
  ()=>c.loss==='square'?'The same measurements give a different prediction because the loss changed.':'The distant flower still has an error, but no longer dominates the fitted constant.',
 ],1250);
}
export const miss={
 fix:()=> 'Squared loss gives the distant flower a larger pull. The fitted mean sits above every flower in the short cluster.',
 break:()=> 'Absolute loss fits the median. The distant flower has a large error, but the fitted value stays inside the short cluster.',
};
