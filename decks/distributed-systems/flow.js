// Questions and result line shared by the cards with yes-or-no levers. Each concept holds its own rules and scene.
export function traceModel(spec){
 const settings=()=>spec.controls.reduce((all,c,i)=>all.flatMap(a=>c.values.map((_,v)=>({...a,['v'+i]:v}))),[{}]);
 const states=settings();
 const base=(variant=0)=>({variant,...Object.fromEntries(spec.controls.map((_,i)=>['v'+i,0]))});
 const run=c=>spec.run(c);
 const solved=(s,c)=>s.target==='break'?spec.breaks(run(c),c):run(c).ok;
 const answer=s=>states.find(c=>solved(s,{...s,...c}));
 const makeTask=target=>({
  make(r){const variant=r()<.5?0:1;const s={...base(variant),target};const starts=states.filter(c=>!solved(s,{...s,...c}));return {...s,...starts[Math.floor(r()*starts.length)]}},
  q:s=>target==='break'?spec.breakQ[s.variant]:spec.fixQ[s.variant],
  solved,answer,
  why:s=>target==='break'?spec.breakWhy:spec.fixWhy,
  real:spec.real,
 });
 const tasks={fix:makeTask('fix'),break:makeTask('break')};
 const figures={trace:base()};
 const button=spec.button||'Run';
 function result(r,s,opts,span){
  if(!r)return span('dim',spec.context[s.variant||0]);
  if(s.target==='break')return span(r.achieved?'good':'bad',r.achieved?'✓ Failure reproduced':'✗ Not the failure asked for')+span('',r.summary);
  // fine: nothing went wrong in this run. In the lesson that is enough; in a task the goal can still be missed.
  if(r.fine&&!r.ok&&s.target)return span('bad','✗ Not the goal yet')+span('',r.summary);
  const good=r.ok||(r.fine&&!s.target);return span(good?'good':'bad',(good?'✓ ':'✗ ')+r.summary);
 }
 const controls=spec.controls.map((c,i)=>({key:'v'+i,name:c.name,values:c.values}));
 const judge=c=>{const r=run(c);return {...r,achieved:c.target?solved(c,c):r.ok}};
 return {tasks,figures,button,result,settings,controls,judge};
}
