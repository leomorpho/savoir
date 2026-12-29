// A small consequence trace. Each concept owns its rules; this only draws settings and events.
import {C} from '../../cards/stage.js';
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
 const button=spec.button||'Run the scenario';
 function result(r,s,opts,span){if(!r)return span('dim',(spec.context[s.variant||0])+'. '+(spec.hint||'Tap the blue settings, then run'));if(s.target==='break')return span(r.achieved?'good':'bad',r.achieved?'✓ Failure reproduced':'✗ Counterexample not reached')+span('',r.summary);return span(r.ok?'good':'bad',(r.ok?'✓ ':'✗ ')+r.summary)}
 function board(g,ui,s,{onChange=()=>{},onSent=()=>{}}={}){
  const cfg={...s};let epoch=0,objects=[],dynamicTags=[];
  const X=[-3.7,0,3.7],tags=[],outputs=[];
  spec.controls.forEach((c,i)=>{
   g.slab(X[i],-3.7,2.65,1.4,C.floor);
   tags.push(g.label('',X[i],1,-3.7,'pill btn blue'));
  });
  const Z=[-.05,2,4.05];
  if(spec.grid==='clock')for(let t=0;t<=16;t+=2){const x=-1.5+t*.38;g.link([x,Z[0]-.6],[x,Z[1]+.6],C.grey,.045)}
  const initial=run(cfg);
  initial.steps.forEach((step,i)=>{
   g.slab(1.4,Z[i],6.5,1.35,C.floor,.1);
   const label=g.label(step.name,-3.65,.2,Z[i],'');label.el.style.width='25%';label.el.style.maxWidth='25%';label.el.style.fontSize='11px';label.el.style.lineHeight='1.12';label.el.style.whiteSpace='normal';
   outputs.push(label);
  });
  function paint(){spec.controls.forEach((c,i)=>{tags[i].set(c.name+'<i>'+c.values[cfg['v'+i]]+'</i>','pill btn blue');tags[i].el.style.width=tags[i].el.style.maxWidth='30%';tags[i].el.style.boxSizing='border-box';tags[i].el.style.padding='4px 2px';tags[i].el.style.whiteSpace='normal'})}
  function clear(){epoch++;objects.forEach(g.remove);objects=[];dynamicTags.forEach(t=>t.el.remove());dynamicTags=[];ui.out(null);initial.steps.forEach((e,i)=>outputs[i].set(e.name,''))}
  const keep=o=>(objects.push(o),o);
  function block(x,z,color,w=.55,h=.45){const o=keep(g.group(x,.25,z));g.box(o,w,h,.65,.06,g.mat(color),0,h/2,0);return o}
  function mark(text,x,z,y=.7){const t=g.label(text,x,y,z,'pill');t.el.style.padding='1px 4px';t.el.style.fontSize='10px';dynamicTags.push(t)}
  function diagram(v,i,done){
   const z=Z[i],white=C.white,color=done?(v.bad?C.red:C.green):C.grey;
   if(v.kind==='ownership'){
    // Each bin is a machine; each raised cube is one key owned by it.
    for(let k=0;k<4;k++){keep(g.slab(-1.05+k*1.5,z,1.25,.95,C.white,.13));mark('ABCD'[k],-1.05+k*1.5,z+.65,.1)}
    const counts=[0,0,0,0];
    v.items.forEach((owner,key)=>{const n=counts[owner]++;block(-1.35+owner*1.5+(n%2)*.48,z+(Math.floor(n/2)-.5)*.43,color,.35,.35)});return;
   }
   if(v.kind==='range'){
    const lo=-1.5+v.lo*.38,hi=-1.5+v.hi*.38;
    keep(g.slab((lo+hi)/2,z,Math.max(.1,hi-lo),.45,color,.2));
    if(done&&v.overlap){const [a,b]=v.overlap;if(b>a)keep(g.slab(-1.5+(a+b)/2*.38,z,(b-a)*.38,.46,C.red,.24))}
    for(const x of [lo,hi])block(x,z,C.dark,.08,.65);
    return;
   }
   if(v.kind==='path'){
    // Independent upper/lower routes. A missing segment is a real broken link.
    const wire=(x,xx,zz,col)=>{keep(g.link([x,zz],[xx,zz],col,.2)).position.y=.14};
    for(let j=0;j<2;j++){
     const zz=z+(j? .3:-.3),broken=v.cut===j||v.cut===2,col=done&&j<v.n?color:'#8a94a6';
     block(-1.4,zz,'#8a94a6',.4,.45);wire(-1.2,.7,zz,col);wire(1.4,4.1,zz,col);
     if(!broken)wire(.7,1.4,zz,col);else block(1.05,zz,C.red,.18,.6);
     block(4.1,zz,j<v.n?color:white,.45,.45);
    }
    return;
   }
   if(v.kind==='sequence'){
    const list=v.items||[1,2,3];
    list.forEach((item,j)=>{
     const x=-1.15+j*1.65;
     if(j)keep(g.link([x-1.65,z],[x,z],'#8a94a6',.12)).position.y=.14;
     if(item===0){block(x,z,white,.7,.15);mark('waiting',x,z,.5);return}
     const o=block(x,z,done?(item<0?C.red:C.green):C.grey,.7,.35+Math.abs(item)*.23);mark(item<0?'×':String(item),x,z,.5);
    });return;
   }
   if(v.kind==='timeline'){
    // Width is occupied time; separate rows represent concurrent work.
    (v.bars||[]).forEach((b,j)=>{
     const x=-1.5+b[0]*.5,w=Math.max(.12,(b[1]-b[0])*.5);
     block(x+w/2,z+(j-(v.bars.length-1)/2)*.27,done?(b[2]?C.red:C.green):C.grey,w,.22);
    });
    if(v.limit!==undefined)block(-1.5+v.limit*.5,z,C.dark,.08,.8);
    return;
   }
   // Occupancy/copies: empty slots stay white; work/copies become solid blocks.
   const count=v.slots||Math.max(3,v.n||0),cols=Math.min(6,count);
   for(let j=0;j<count;j++){
    const x=-1.1+(j%cols)*.85,zz=z+(Math.floor(j/cols)-Math.floor((count-1)/cols)/2)*.45;
    block(x,zz,j<(v.n||0)?color:white,.55,j<(v.n||0)?.55:.12);
   }
  }
  function views(c,r){return spec.views?spec.views(c,r):r.steps.map(e=>({n:e.bad?0:1,slots:1,bad:e.bad}))}
  function preview(){const r=run(cfg);views(cfg,r).forEach((v,i)=>diagram(v,i,false))}
  function set(c){Object.assign(cfg,c);clear();paint();preview()}
  spec.controls.forEach((c,i)=>g.button(X[i],1,-3.7,3.1,2.2,c.name,()=>{cfg['v'+i]=(cfg['v'+i]+1)%c.values.length;clear();paint();preview();onChange({...cfg})}));
  async function runBoard(){
   clear();const me=epoch,r=run(cfg),vv=views(cfg,r);
   for(let i=0;i<3;i++){
    diagram(vv[i],i,true);
    outputs[i].set(r.steps[i].name+'<i>'+r.steps[i].text+'</i>',r.steps[i].bad?'bad':'');
    await g.wait(450);if(me!==epoch)return;
   }
   r.achieved=solved(s,cfg);ui.out(r);onSent({...cfg},r);
  }
  set({});return {set,run:runBoard};
 }
 return {tasks,figures,button,result,board,settings,run};
}
