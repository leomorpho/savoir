// Questions and result line shared by the cards with two settings. Each concept holds its own rules and scene.
export const settings=()=>[0,1,2].flatMap(a=>[0,1,2].map(b=>({a,b})));
export function network(spec){
 const sim=c=>spec.sim(c),tasks={};
 for(let mode=0;mode<2;mode++){
  const def=spec.rounds[mode];
  tasks[['repair','adapt'][mode]]={
   make(r){const s={v:Math.floor(r()*2),mode,a:0,b:0};if(def.ok(s,sim(s))){const c=settings().find(c=>!def.ok({...s,...c},sim({...s,...c})));Object.assign(s,c)}return s},
   q:s=>def.q(s),solved:(s,c)=>def.ok(c,sim(c)),
   answer:s=>settings().find(c=>def.ok({...s,...c},sim({...s,...c}))),
   why:s=>def.why,real:spec.real,
  };
 }
 const figures={flow:{a:0,b:0,v:0,mode:0}};
 const button=spec.button||'Run';
 function result(r,s,o,span){return r?span(r.ok?'good':'bad',(r.ok?'✓ ':'✗ ')+r.note):''}
 const controls=spec.controls.map(([name,values],i)=>({key:'ab'[i],name,values}));
 const judge=c=>{const r=sim(c);return {...r,ok:spec.rounds[c.mode||0].ok(c,r)}};
 return {tasks,figures,button,result,controls,judge};
}
