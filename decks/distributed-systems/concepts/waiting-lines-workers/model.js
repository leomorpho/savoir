import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {network} from "../../network.js";
export function simulate(c){const flood=c.a===2||c.b===2,faster=c.b===1,full=c.a===1;
 const note=flood?'More work, fewer useful answers':!full?'Workers are the bottleneck':c.mode===1?(faster?'Shared capacity used':'Capacity was not increased')
  :c.b===(c.v?1:0)?'Shared capacity used':c.v?'The upgrade is left unused':'This database cannot be upgraded';
 return {flood,faster,full,note}}
const spec={controls:[["Workers", ["too few", "at capacity", "too many"]], ["Shared dependency", ["unchanged", "faster", "retry flood"]]],sim:simulate,rounds:[{q:s=>`The shared database ${s.v?'has been upgraded; use its larger capacity':'is full and cannot be upgraded; stay at its current capacity'}. Choose enough workers without a retry flood.`,ok:(c,r)=>r.full&&!r.flood&&c.b===(c.v?1:0),why:"Stop at the useful concurrency limit. More workers cannot increase the fixed dependency's capacity and can amplify timeouts."},{q:s=>`The workload must grow for ${s.v?'exports':'imports'}. Increase the shared dependency's capacity and avoid excessive concurrency.`,ok:(c,r)=>r.full&&r.faster&&!r.flood,why:"Raise the actual bottleneck's capacity. Worker count helps only while workers, rather than the shared service, are missing."}],real:"Useful throughput depends on the limiting resource, not the number of busy processes."};
export const {tasks,figures,button,result,controls,judge}=network(spec);
// A shared service with a fixed number of doors, the workers in front of it, and the pile of useful answers at the exit.
const BZ=-3,WZ=1.3,EX=4.2,GREY=C.mute;
function draw(k,c){
 const doors=c.b===1?6:3,n=c.a===0?1:c.a===1?doors:doors+3;
 const dx=[...Array(doors)].map((_,i)=>-.6+(i-(doors-1)/2)*(doors>3?1.05:1.7));
 const wall=k.group(-.6,0,BZ-.5);k.box(wall,6.6,1.9,.5,.12,k.mat(GREY),0,.95,0);
 const holes=[],frames=dx.map(x=>{const d=k.group(x,0,BZ-.2);k.box(d,.85,1.3,.12,.04,k.mat(C.white),0,.65,0);const m=k.mat(C.dark);holes.push(m);k.box(d,.65,1.15,.14,.03,m,0,.58,.02);return d});
 const xs=[...Array(n)].map((_,i)=>n===1?-.6:-.6+(i-(n-1)/2)*Math.min(1.5,6.6/(n-1)));
 const people=xs.map(x=>k.person(x,WZ,GREY));
 const jobs=xs.map(x=>k.ball(x,2.35,WZ,C.white,.25));
 k.slab(EX,WZ-.6,1,1.3,C.pale);
 k.label('shared service',-.6,2.45,BZ-.5,'');k.label('workers',-.6,0,WZ+1.15,'');k.label('useful',EX,0,WZ+.6,'');
 return {dx,frames,holes,people,jobs};
}
async function act(k,c,{dx,frames,holes,people,jobs}){
 const r=simulate(c),doors=dx.length,useful=r.flood?(c.a?1:0):r.full?doors:1;
 if(c.b===2){                                   // retries pour in and take the doors
  await Promise.all(dx.flatMap((x,i)=>[0,1].map(async j=>{
   const b=k.ball(x+(j?.3:-.2),3.4,-.8+j*.5,C.red,.25);await k.wait(i*60+j*90);await k.move(b,[x+(j?.2:-.2),.3+j*.5,BZ+.35],420);
  })));
 }
 let out=0;
 await Promise.all(jobs.map(async(b,i)=>{
  await k.wait(i*90);
  const good=i<useful,door=i%doors;
  if(i>=doors){                                 // no door left for this one
   await k.move(b,[dx[door]+.25,1.6,BZ+1.1],600,.6);await Promise.all([k.tint(b.m,C.gold),k.tint(people[i].m,C.gold)]);await k.shake(b);return}
  await k.move(b,[dx[door],.6,BZ+.3],500,1);await k.wait(150);
  if(!good){await k.tint(b.m,C.red,150);await k.move(b,[dx[door],.3,BZ+1.4+(i%2)*.4],300,.4);k.tint(people[i].m,C.red);return}
  const h=out++;await k.tint(b.m,C.green,120);await k.move(b,[EX,.45+h*.45,WZ-.6],500,1.4);await k.tint(people[i].m,C.green);
 }));
 if(c.a===0)await Promise.all(frames.slice(1).flatMap((d,i)=>[k.tint(holes[i+1],C.gold),k.shake(d)]));   // doors nobody uses
 await k.wait(350);
 return judge(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 repair:(s,c)=>{const good=c.b===(c.v?1:0);
  if(c.b===2)return 'Retries filled the database with repeat calls, so '+(c.a===0?'no job got a useful answer.':'only one job got a useful answer.')+' The task asks for no retry flood.';
  if(c.a===2)return 'Too many workers crowded the database, calls timed out and only one job got a useful answer.'+(good?' The database choice was right.':'');
  if(c.a===0)return 'One worker did one job while the other places in the database sat empty.'+(good?' The database choice was right, the workers are too few.':'');
  return c.v?'The workers matched the old limit, so only 3 jobs finished at once. The upgraded database can take 6, and that room is unused.'
   :'This counts on a faster database with 6 places. The task says it cannot be upgraded, so you must work within its 3.';},
 adapt:(s,c)=>c.b===2?'Retries filled the database with repeat calls, so '+(c.a===0?'no job got':'only one job got')+' a useful answer. The extra load did not add any capacity.'
  :c.a===2?(c.b===1?'The database grew to 6 places, but 9 workers still crowded it. Calls timed out and only one job got a useful answer.'
    :'More workers did not make the database any bigger. They crowded its 3 places, calls timed out and only one job got a useful answer.')
  :c.a===0?(c.b===1?'The database can now take 6 jobs, but one worker sends only one. The new room sits empty.'
    :'One worker sends one job, and the database did not grow. No more work gets through than before.')
  :'The workers fill the database, but it still has only 3 places. A growing workload needs the database itself to be bigger.',
};
