import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {} from '../../../../cards/parts.js';

export function run(mode){
 const copied=mode==='copy',capped=mode!=='view';
 const result=copied?'The cache points at its own two cells. The collector reclaims the unreferenced buffer.'
  :capped?'The capacity is now two, but the pointer still lands in the buffer. All of it stays.'
  :'The length is two, but the pointer keeps the whole buffer reachable.';
 return {copied,capped,result,ok:copied};
}
const modes={"view": "Subslice", "capped": "Capped subslice", "copy": "Copy"};
const fixCases=[
 {q:"Free the large buffer while the cache keeps the field.",ok:r=>r.copied,why:"The copy is independent, so the buffer loses its last pointer."},
 {q:"The request is over. Get the buffer memory back without losing the field.",ok:r=>r.copied,why:"Copying the field gives it storage of its own."},
];
const breakCases=[
 {q:"Keep the large buffer alive with a tiny view that could still be extended into it.",ok:r=>!r.capped,why:"A plain subslice keeps the pointer and the spare capacity."},
 {q:"Limit what the view can reach, but still keep the large buffer alive.",ok:r=>r.capped&&!r.copied,why:"The capacity is shortened while the pointer stays inside the buffer."},
];
function task(name,cases,real){
 const match=(s,mode)=>cases[s.variant].ok(run(mode));
 const modesFor=(s,ok)=>Object.keys(modes).filter(mode=>match(s,mode)===ok);
 return {
  make(random){
   const variant=random()<.5?0:1,starts=modesFor({variant},false);
   return {task:name,variant,mode:starts[Math.floor(random()*starts.length)],show:['mode']};
  },
  q:s=>cases[s.variant].q,
  solved:(s,c)=>match(s,c.mode),
  answer:s=>({mode:modesFor(s,true)[0]}),
  why:s=>cases[s.variant].why,
  real
 };
}
export const tasks={
 fix:task('fix',fixCases,"Only a copy removes the last pointer into the large buffer."),
 break:task('break',breakCases,"Capacity limits what the slice may extend into, not what the collector keeps.")
};
export const figures={run:{mode:"view",show:['mode']}};
export const button="End request";
export const settings=s=>shown([choices('mode',"Cached field",modes)],s);
export function timeline(g,c){
 const r=run(c.mode),ok=c.task?tasks[c.task].solved(c,c):r.ok;
 // The input is one allocation of sixteen cells. The slice header below holds a pointer, a length and a capacity.
 const pos=i=>[-3.3+(i%8)*.94,-4.6+Math.floor(i/8)*1.6];
 const bases=[];
 const cells=[...Array(16).keys()].map(i=>{const [x,z]=pos(i);bases.push(g.slab(x,z,.86,1.3,C.mist,.06));return g.slab(x,z,.8,1.2,i===2||i===3?C.sky:C.steel,.35)});
 g.label('Input buffer',0,0,-6.2);
 const head=['ptr','len 2','cap 14'].map((s,i)=>{g.slab(-2.6+i*1.55,3.2,1.45,1.3,C.pale,.25);return g.label(s,-2.6+i*1.55,.3,3.2,'pill')});
 g.label('Cache slice',-1,0,5);
 // what the capacity lets the slice reach, drawn as a line under the cells
 const reach=n=>{const bars=[];for(let k=0;k<n;){const i=2+k,row=Math.floor(i/8),len=Math.min(n-k,8-i%8),[x,z]=pos(i);bars.push(g.slab(x+(len-1)*.47,z+.85,len*.94-.1,.18,C.gold,.2));k+=len}return bars};
 let ptr=g.link([-2.6,2.5],[pos(2)[0],-3.7],C.purple,.18),bars=reach(14);
 const request=g.link([3.8,1.4],[pos(6)[0],pos(6)[1]+.65],C.cyan,.18),reqTag=g.label('Request',3.4,0,2.3);
 return steps(r,ok,'The cache keeps the two blue cells. The request also points into the buffer.',[
  a=>{
   if(r.capped){head[2].set('cap 2');bars.forEach(b=>g.remove(b));bars=r.copied?[]:reach(2)}
   if(r.copied){
    g.remove(ptr);
    const own=[0,1].map(i=>{const o=g.slab(pos(2+i)[0],pos(2+i)[1],.8,1.2,C.sky,.5);place(g,o,-.1+i*.94,0,.5,a);return o});
    ptr=g.link([-2.6,2.5],[-.1,1],C.purple,.18);
    return 'The two cells are copied to a new allocation. The pointer moves to the copy.';
   }
   return r.capped?'The capacity is cut to two cells. The pointer does not move.':'The slice is just a pointer, a length and a capacity into the buffer.';
  },
  a=>{
   g.remove(request);reqTag.set('','none');
   return 'The request ends. Its pointer to the buffer is gone.';
  },
  a=>{
   if(r.copied){[...cells,...bases].forEach(c=>{c.visible=false})}
   else{cells.forEach((c,i)=>{if(i!==2&&i!==3){c.m.color.set(C.red);if(a)g.hop(c)}})}
   return r.result;
  }
 ],1250);

}
const reason=(s,c)=>run(c.mode).result;
export const miss={fix:reason,break:reason};
