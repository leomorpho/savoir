// Questions and result line shared across the deck. Each concept holds its own rules, cases and scene.
export function interactive(spec,simulate){
 function make(r,offset){
  const caseId=offset+Math.floor(r()*2),all=spec.controls[0].values.flatMap((_,x)=>spec.controls[1].values.map((_,y)=>({caseId,x,y}))).filter(c=>!simulate(c).ok);
  return all[Math.floor(r()*all.length)];
 }
 const tasks=Object.fromEntries(['repair','adapt'].map((name,i)=>[name,{
  make:r=>make(r,i*2),q:s=>spec.cases[s.caseId].q,
  solved:(s,c)=>simulate({...s,...c}).ok,
  answer:s=>({x:spec.cases[s.caseId].answer[0],y:spec.cases[s.caseId].answer[1]}),
  why:s=>spec.cases[s.caseId].why,real:spec.real
 }]));
 const figures={flow:{...make(()=>0,0)}},button='Run';
 function result(r,s,opts,span){return !r?'':span(r.ok?'good':'bad',(r.ok?'✓ ':'✗ ')+r.end)}
 const controls=spec.controls.map((c,i)=>({key:'xy'[i],name:c.label,values:c.values}));
 return {tasks,figures,button,result,controls};
}
