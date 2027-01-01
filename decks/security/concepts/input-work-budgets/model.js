import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {brick,cross} from '../../../../cards/parts.js';

export const MEMORY=16,QUOTA=6;
// the cells each job takes while it runs, and the most that are taken at one moment
export function cost({task,limit,running,count,size,used=0,big=1}){
 if(task==='break'){
  const jobs=Array(count==='five'?5:2).fill(size==='full'?QUOTA:2);
  const peak=jobs.reduce((a,b)=>a+b,0);return {jobs,peak,over:used+peak>MEMORY,stopped:false};
 }
 const large=20,all=task==='fix'?[0,1,2,3,4].map(i=>i===big?large:5):[large];
 const stopped=limit==='output',jobs=all.filter(n=>!(stopped&&n>QUOTA));
 // two at a time still runs every job, so the worst pair counts
 const together=running==='two'?[...jobs].sort((a,b)=>b-a).slice(0,2):jobs;
 const peak=together.reduce((a,b)=>a+b,0);
 return {jobs:together,waiting:jobs.length-together.length,peak,over:peak>MEMORY,stopped};
}
export const tasks={
 fix:{
  make:r=>({task:'fix',big:r()<.5?1:3,limit:'upload',running:'all',preset:{},show:['limit','running']}),
  q:()=>'Five small uploads arrive; one unpacks far larger than the rest. Keep memory from overflowing.',
  solved:(s,c)=>!cost(c).over,
  answer:()=>({limit:'output',running:'two'}),
  why:()=>'The output limit stops the one huge job. The limit on running jobs bounds the sum of the honest ones.',
  real:'Bound each job while it works, and bound how many work together.'},
 break:{
  make:r=>({task:'break',used:r()<.5?0:4,count:'two',size:'small',preset:{},show:['count','size']}),
  q:s=>'Each job may unpack at most six cells. '+(s.used?'A cache already holds four of the sixteen cells. ':'')+'Still overflow the sixteen cells of memory.',
  solved:(s,c)=>cost(c).over,
  answer:()=>({count:'five',size:'full'}),
  why:()=>'Every job stays within its own limit, and together they need more than the memory holds.',
  real:'A per-request limit needs a companion limit on concurrency.'},
};
export const figures={example:{limit:'upload',running:'all',show:['limit']}};
export const button='Unpack';
export const settings=s=>shown([
 choices('limit','Each job limits',{upload:'Upload bytes',output:'Unpacked output'}),
 choices('running','Jobs at once',{all:'All',two:'Two'}),
 choices('count','Uploads together',{two:'Two',five:'Five'}),
 choices('size','Each unpacks to',{small:'Two cells',full:'Six cells'})
],s);
export function timeline(g,c){
 c={...c,...c.preset};
 const r=cost(c),n=c.task==='fix'?5:c.task==='break'?(c.count==='five'?5:2):1;
 const X=i=>(i-(n-1)/2)*1.4,COL=[C.cyan,C.purple,C.gold,C.lilac,C.sky];
 const uploads=Array.from({length:n},(_,i)=>brick(g,X(i),.3,-5,.55,.5,.55,COL[i]));
 g.label(n>1?'Small uploads':'Small upload',0,0,-6.4);
 // the memory: sixteen cells inside a wall
 const cell=i=>[(i%4-1.5)*1.3,-2+Math.floor(i/4)*1.35];
 for(let i=0;i<MEMORY;i++){const [x,z]=cell(i);g.slab(x,z,1.15,1.15,C.mist,.12)}
 for(const [x,z,w,d] of [[0,-2.85,5.5,.18],[-2.75,0,.18,5.85],[2.75,0,.18,5.85],[0,2.9,5.5,.18]])brick(g,x,.14,z,w,.2,d,C.dark);
 g.label('Memory',-3.8,0,0);
 const run=c.task==='fix'&&c.running==='two';
 const part=[];
 for(let i=0;i<(c.used||0);i++){const [x,z]=cell(i);brick(g,x,.3,z,.9,.3,.9,C.steel)}
 const source=c.task==='break'?r.jobs.map((v,i)=>[i,v]):c.task==='fix'?[0,1,2,3,4].filter(i=>!(c.limit==='output'&&i===c.big)).sort((a,b)=>Number(b===c.big)-Number(a===c.big)).slice(0,run?2:5).map(i=>[i,i===c.big?20:5]):(c.limit==='output'?[]:[[0,20]]);
 return steps(r,c.task?tasks[c.task].solved(c,c):!r.over,n>1?'Each upload is small. Watch how much memory the jobs need once unpacked.':'A tiny upload passes the byte limit. Watch what it unpacks into.',[
  a=>{
   if(r.stopped){
    const bad=c.task==='fix'?c.big:0;
    for(let i=0;i<QUOTA;i++){const [x,z]=cell(i),o=brick(g,x,.3,z,.9,.3,.9,COL[bad]);part.push(o);if(a){o.position.set(X(bad),.3,-5);g.move(o,[x,.3,z],500,.6)}}
    place(g,uploads[bad],X(bad),.3,-3.9,a);cross(g,X(bad),.8,-3.9,1.2);
    return 'The huge job reaches its output limit of six cells and is stopped there.';
   }
   return n>1?'Every upload passes the byte check, so the jobs start.':'The upload is well under the byte limit, so unpacking starts.';
  },
  a=>{
   let i=c.used||0;
   part.forEach(o=>g.remove(o));
   for(const [job,size] of source)for(let k=0;k<size;k++,i++){
    const inside=i<MEMORY,[x,z]=inside?cell(i):[((i-MEMORY)%6-2.5)*1.2,4+Math.floor((i-MEMORY)/6)*1.1];
    const o=brick(g,x,.3,z,.9,.3,.9,inside?COL[job]:C.red);if(a){o.position.set(X(job),.3,-5);g.move(o,[x,.3,z],500,.6)}
   }
   if(r.over)return 'The unpacked blocks no longer fit. They spill past the memory every job shares.';
   return run?'Only two jobs run at once; the rest wait. Even the largest pair fits.':r.stopped&&c.task!=='fix'?'The partial output is freed; the rest is never unpacked.':'The unpacked blocks fit inside memory.';
  },
  ()=>r.over?'Memory overflows and the service fails, although every upload was small.':run?'Each job is bounded and so is their number, so memory always has room.':'Memory holds.',
 ],1200);
}
const reason=(s,c)=>{
 const k={...c,...s.preset},r=cost(k);
 if(k.task==='break')return 'Together these jobs still fit in sixteen cells. More jobs and larger ones are needed at the same time.';
 return k.limit==='upload'?'The byte check cannot see that one small upload unpacks into far more than memory holds.':'Each job is bounded, but five of them running together still need more than memory holds.';
};
export const miss={fix:reason,break:reason};
