// One L2-penalized slope: petal width from petal length. The intercept is not penalized,
// so every fitted line passes through the mean of the training flowers.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown} from '../../../../cards/steps.js';
import {samples} from './data.js';
export const strength={none:0,mild:2,strong:40};
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
export function fit(rows,lambda){
 const mx=mean(rows.map(p=>p[1])),my=mean(rows.map(p=>p[2]));
 const sxx=rows.reduce((s,p)=>s+(p[1]-mx)**2,0),sxy=rows.reduce((s,p)=>s+(p[1]-mx)*(p[2]-my),0);
 return {mx,my,slope:sxy/(sxx+lambda)};
}
export const at=(line,x)=>line.my+line.slope*(x-line.mx);
export const miss2=(rows,line)=>Math.sqrt(mean(rows.map(p=>(p[2]-at(line,p[1]))**2)));
export function run({sample=0,penalty}){
 const {train,fresh}=samples[sample],line=fit(train,strength[penalty]);
 return {train,fresh,line,free:fit(train,0),trainMiss:miss2(train,line),freshMiss:miss2(fresh,line)};
}
const all=s=>Object.keys(strength).map(penalty=>run({...s,penalty}));
export const tasks={
 fix:{
  make:r=>({task:'fix',sample:r()<.5?0:1,penalty:'none',show:['penalty']}),
  q:()=> 'Six training flowers gave a steep line. Find the penalty that misses the 14 new flowers least.',
  solved:(s,c)=>run(c).freshMiss===Math.min(...all(s).map(r=>r.freshMiss)),
  answer:()=>({penalty:'mild'}),
  why:()=>'A <kbd>Mild</kbd> pull removes part of the slope that came from chance, and keeps the real trend.',
  real:'The new flowers guide the choice here, so they are validation data. A final test stays separate.'},
 break:{
  make:r=>({task:'break',sample:r()<.5?0:1,penalty:'none',show:['penalty']}),
  q:()=> 'Make the line underfit: lose the trend, so that even the training flowers are missed badly.',
  solved:(s,c)=>run(c).line.slope<.1,
  answer:()=>({penalty:'strong'}),
  why:()=>'A <kbd>Strong</kbd> pull makes slope too costly. The line lies almost flat and cannot follow petal length.',
  real:'A penalty that is too strong causes underfitting, however calm the fitted weights look.'},
};
export const figures={demo:{sample:0,penalty:'mild',show:['penalty']}};
export const button='Fit the line';
export const settings=s=>shown([choices('penalty','Penalty',{none:'None',mild:'Mild',strong:'Strong'})],s);
export function timeline(g,c){
 const r=run(c),X=v=>(v-5)*2,Z=v=>4.8-(v-.8)*3.8;
 const px=X(r.line.mx),pz=Z(r.line.my),half=2.2;
 // The line spans the flowers; its left end stops at the floor of the plot even when steepest.
 const lo=Math.max(-3.9,X(r.line.mx-(r.line.my-.8)/r.free.slope))-px,hi=X(6.9)-px;
 g.link([-4.3,4.8],[4.3,4.8],C.steel,.07);g.link([-4.3,4.8],[-4.3,-4.3],C.steel,.07);
 g.label('petal width · cm',-2.9,0,-5);g.label('petal length · cm',0,0,5.9);
 r.train.forEach(p=>g.ball(X(p[1]),.3,Z(p[2]),C.purple,.2));
 g.label('● 6 training',-2.3,0,-3);
 // The line turns about the training mean; slope is in cm per cm, drawn 1.9 times as steep.
 const bar=g.group(px,.2,pz);g.box(bar,hi-lo,.1,.14,.04,g.mat(C.blue),(hi+lo)/2,0,0);bar.visible=false;
 const set=b=>{bar.rotation.y=Math.atan(1.9*b);bar.scale.x=Math.hypot(1,1.9*b)};
 const turn=(from,to,animate)=>{bar.visible=true;if(animate){set(from);g.tween(600,q=>set(from+(to-from)*q))}else set(to)};
 function spring(){
  const x=px+half,z=pz-1.9*r.line.slope*half,n=8,pts=[[x,z]];
  for(let i=1;i<n;i++)pts.push([x+(i%2?.24:-.24),z+(pz-z)*i/n]);
  pts.push([x,pz]);
  for(let i=1;i<pts.length;i++)g.link(pts[i-1],pts[i],C.red,.1);
  g.ball(x,.2,pz,C.red,.16);
 }
 return steps(r,c.task?tasks[c.task].solved(c,c):c.penalty==='mild',
  'Six flowers to learn from. Watch the line: its slope is the rule being learned.',[
  a=>{turn(0,r.free.slope,a);return 'Chasing training error alone, the line turns to follow these six flowers.'},
  a=>{
   if(c.penalty==='none')return 'No penalty pulls on the line, so it stays as steep as the six flowers made it.';
   turn(r.free.slope,r.line.slope,a);g.link([px+lo,pz],[px+hi,pz],C.grey,.05);spring();
   g.label('penalty pull',px+half-.3,0,pz+.75,'pill');
   return c.penalty==='mild'?'A mild penalty pulls the slope toward flat, giving up a little training fit.':'A strong penalty drags the line almost flat. It barely responds to petal length.'},
  a=>{
   r.fresh.forEach(p=>{
    const x=X(p[1]),z=Z(p[2]),y=Z(at(r.line,p[1]));g.link([x,z],[x,y],C.gold,.09);
    const o=g.group(x,.34,z);g.box(o,.24,.12,.24,.01,g.mat(C.cyan),0,0,0).rotation.y=.78;if(a)g.hop(o)});
   g.label('◆ new: miss '+r.freshMiss.toFixed(2)+' cm',0,0,-6.2,'pill');
   return 'Now 14 flowers left out of fitting. Gold sticks show how far the line misses each.'},
  ()=>c.penalty==='mild'?'Giving up some training fit made the line miss new flowers less.':c.penalty==='none'?'The steep line chased a small sample, so it misses new flowers more than it could.':'Too much pull erased the real trend. New flowers are missed the most.',
 ],1350);
}
export const miss={
 fix:(s,c)=>c.penalty==='none'?'With no penalty, the steep line follows six flowers too closely and misses the new ones more.':'A strong penalty flattens away the real trend, so the new flowers are missed the most.',
 break:(s,c)=>c.penalty==='none'?'With no penalty the line has its closest training fit, so it does not underfit.':'A mild pull tilts the line less but keeps the trend. It does not miss the training flowers badly.',
};
