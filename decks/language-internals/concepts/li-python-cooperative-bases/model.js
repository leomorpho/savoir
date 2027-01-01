// The method order drawn as a chain of method bodies. A call jumps from body to body; a skipped body stays unlit.
// first: which mixin comes first. call: how that method passes the call on: super(), or Root.save(self).
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';

export function run({first,call}){
 const second=first==='A'?'B':'A';
 return {second,route:call==='super'?[first,second,'Root']:[first,'Root']};
}
export const tasks={
 fix:{
  make:r=>({task:'fix',first:r()<.5?'A':'B',call:'root',show:['call']}),
  q:s=>'Order: '+s.first+', '+run(s).second+', Root. All define save. How should '+s.first+' pass the call so all three run once?',
  solved:(s,c)=>run(c).route.length===3,
  answer:()=>({call:'super'}),
  why:s=>'Lookup continues after '+s.first+'. That reaches '+run(s).second+', which then continues to Root.',
  real:'Use compatible arguments at each link in a cooperative chain.'},
 break:{
  make(r){const skip=r()<.5?'A':'B';return {task:'break',skip,first:skip,call:'super',show:['first','call']}},
  q:s=>'A and B both inherit from Root. Run Root but skip '+s.skip+' entirely. Pick which mixin runs first and how it passes the call.',
  solved:(s,c)=>!run(c).route.includes(s.skip),
  answer:s=>({first:s.skip==='A'?'B':'A',call:'root'}),
  why:s=>'A direct call to Root from the other mixin jumps over '+s.skip+'.',
  real:'Look for direct calls to a shared base if a mixin never runs.'},
};
export const figures={demo:{first:'A',call:'super',show:['call']}};
export const button='Call save()';
export const settings=s=>shown([
 choices('first','First mixin',{A:'A',B:'B'}),
 choices('call','First call onward',{super:'super()',root:'Root directly'})
],s);
export function timeline(g,c){
 const r=run(c),passes=r.route.length===3,order=[c.first,r.second,'Root'],Z=[-2.8,.9,4.6],X=.7;
 const body=order.map((name,i)=>{
  const z=Z[i],plate=g.slab(X,z,5.4,2.2,C.pale,.3);
  g.label('class '+name+': def save()',X,.4,z-.55,'pill');
  const line=name==='Root'?'writes the page':name===c.first&&c.call==='root'?'Root.save(self)':'super().save()';
  const code=g.label(line,X,.4,z+.55,'pill off');
  return {plate,code,line};
 });
 g.label('order: '+order.join(' → '),X,0,-5.5);
 // the call runs down the left side: a short hop to the neighbour, or a long way round
 const wire=(pts,col)=>pts.slice(1).forEach((p,i)=>g.link(pts[i],p,col,.22));
 const at=name=>order.indexOf(name);
 const token=g.ball(-2.6,.5,-5,C.gold,.42);
 const run1=(i,a)=>{
  const name=r.route[i],k=at(name);
  body[k].plate.m.color.set(C.green);body[k].code.set(body[k].line,'pill green');
  place(g,token,-2.6,.5,Z[k],a);
 };
 const hop=i=>{
  const from=at(r.route[i-1]),to=at(r.route[i]),far=to-from>1,x=far?-3.95:-2.6;
  wire([[-2,Z[from]+.4],[x,Z[from]+.4],[x,Z[to]-.4],[-2,Z[to]-.4]],far?C.red:C.blue);
 };
 const events=r.route.map((name,i)=>a=>{
  if(i)hop(i);
  run1(i,a);
  if(!i)return name+'.save runs first. Its last line decides who is next.';
  if(name!=='Root')return 'super() goes to the next class in the order: '+name+'.';
  if(passes)return r.second+'.save calls super() too, which reaches Root. All three ran.';
  const k=at(r.second);
  body[k].plate.m.color.set(C.red);body[k].code.set('never runs','pill bad');
  if(a)g.shake(body[k].plate);
  return 'Root.save(self) jumps straight to Root. '+r.second+'.save never runs.';
 });
 return steps(r,c.task?tasks[c.task].solved(c,c):passes,
  'A call of save() starts at the top of this order. Watch which bodies light up.',events,1300);
}
export const miss={
 fix:(s,c)=>'Calling Root directly bypasses '+run(c).second+', even though it comes next in the order.',
 break:(s,c)=>c.first===s.skip?s.skip+' already ran first. No later call can undo that work.':'The first method continued along the full order, so '+s.skip+' ran before Root.',
};
