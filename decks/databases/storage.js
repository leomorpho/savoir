// Questions and result line of the storage cards. Each concept holds its own rules and scene.
export function experiment(spec,simulate){
 const tasks={};
 for(const [name,p] of Object.entries(spec.tasks))tasks[name]={
  make:r=>{const s={a:0,b:0,v:r()<.5?0:1};for(let a=0;a<3;a++)for(let b=0;b<3;b++){const c={...s,a,b};if(!p.ok(simulate(c),c))return c}},q:s=>p.q(s),solved:(s,c)=>p.ok(simulate(c),c),
  answer:s=>{for(let a=0;a<3;a++)for(let b=0;b<3;b++)if(p.ok(simulate({...s,a,b}),{...s,a,b}))return {a,b}},
  why:s=>p.why(s),real:spec.real};
 return {tasks,controls:spec.controls.map(([name,values],i)=>({key:'ab'[i],name,values})),figures:{trace:{a:0,b:0,v:0}},button:spec.button,
 result:(r,s,o,span)=>r?span(r.ok?'good':'bad',(r.ok?'✓ ':'✗ ')+r.text):''};
}
export const settings=s=>Array.from({length:9},(_,i)=>({a:Math.floor(i/3),b:i%3,v:s.v}));
