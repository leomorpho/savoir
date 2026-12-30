import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {network} from "../../network.js";
export function simulate(c){const safe=c.a!==0,hot=c.b===1,elastic=c.a===2,used=elastic||(!hot&&c.b!==2);
 const note=!safe?'Global limit exceeded':c.a===1&&c.b===2?'Third worker gets no share':!used?'Safe but wastes quota'
  :c.mode===1?(c.b===2?'Within shared limit':'No third worker started'):c.b!==(c.v?1:0)?'Safe, but not this traffic':c.a===2&&!c.v?'Works, but halves were enough':'Within shared limit';
 return {safe,used,elastic,hot,note}}
const spec={controls:[["Budget", ["local full limit", "fixed halves", "shared bucket"]], ["Traffic", ["balanced", "one worker hot", "add worker"]]],sim:simulate,rounds:[{q:s=>`${s.v?'One worker has all traffic; use a movable shared budget':'Two fixed workers have equal traffic; use the simpler fixed shares'}. Use the whole provider budget without exceeding it.`,ok:(c,r)=>r.safe&&r.used&&(c.v?r.hot:c.b===0)&&c.a===(c.v?2:1),why:"A shared bucket lets the busy worker use spare quota. Fixed halves stay safe but strand the idle worker's share."},{q:s=>`A third worker starts during ${s.v?'a launch':'a batch run'}. Keep the provider limit and let all workers use available quota.`,ok:(c,r)=>r.safe&&r.used&&r.elastic&&c.b===2,why:"A shared total remains valid when worker count changes. Per-worker full limits multiply; fixed allocations need redistribution."}],real:"The provider enforces the sum of calls across all workers."};
export const {tasks,figures,button,result,controls,judge}=network(spec);
// The provider takes four calls. Workers throw their calls at those four places, by the rule the budget gives them.
const SX=[-2.1,-.7,.7,2.1],BZ=-3.4,WZ=1.4,GREY=C.mute,PALE=C.pale;
const shape=c=>{const n=c.b===2?3:2,calls=c.b===1?[4,1]:c.b===2?[3,3,3]:[c.a?2:4,c.a?2:4];return {n,calls,X:n===3?[-3,0,3]:[-2,2]}};
function draw(k,c){
 const {n,calls,X}=shape(c);
 k.slab(0,BZ,6,1.6,GREY,.18);
 const places=SX.map(x=>k.slab(x,BZ,1.1,1.1,C.white,.3));
 const bar=k.mat(GREY),wall=(x,z,w,d)=>{const o=k.group(x,0,z);k.box(o,w,.5,d,.04,bar,0,.25,0)};
 if(c.a===1)wall(0,BZ,.16,1.8);                                     // two fixed halves
 if(c.a===2){for(const d of [-1,1]){wall(0,BZ+d*.9,6.2,.14);wall(d*3.05,BZ,.14,1.9)}}   // one bucket for everybody
 const people=X.map(x=>k.person(x,WZ,GREY));
 const balls=X.map((x,w)=>[...Array(calls[w])].map((_,i)=>k.ball(x+(i-(calls[w]-1)/2)*.42,2.35,WZ,C.white,.19)));
 // what each worker thinks it may send
 X.forEach((x,w)=>{const own=c.a===0?4:c.a===1&&w<2?2:0;for(let i=0;i<own;i++)k.disc(x+(i-(own-1)/2)*.36,0,WZ+.7,.14,.14,C.dark)});
 if(n===3&&c.a===1)k.label('no share',3,0,WZ+.9,'');
 k.label('provider takes 4',0,2,BZ,'');
 k.label(['own limit each','half each','one shared budget'][c.a],0,0,WZ+1.6,'');
 return {places,people,balls};
}
async function act(k,c,{places,people,balls}){
 const taken=[false,false,false,false];
 const order=[];for(let i=0;i<4;i++)balls.forEach((list,w)=>{if(list[i])order.push([list[i],w,i])});
 let refused=0;
 const marked=new Set(),mark=(w,col)=>{marked.add(w);return k.tint(people[w].m,col)};
 await Promise.all(order.map(async([b,w,i],at)=>{
  await k.wait(at*130);
  // a fixed half owns two places and a third worker owns none
  const mine=c.a===1?(w===0?[0,1]:w===1?[2,3]:[]):[0,1,2,3],p=mine.find(q=>!taken[q]);
  if(p!==undefined){taken[p]=true;await k.move(b,[SX[p],.55,BZ],450,1.2);await k.tint(b.m,C.green,100);return}
  if(c.a===0){                                  // over the provider's limit: refused
   const h=refused++;await k.move(b,[SX[h%4],.8,BZ+.8],400,1.2);await k.tint(b.m,C.red,100);await k.move(b,[-2.6+h*.75,.2,BZ+2],300,.5);mark(w,C.red);return}
  if(c.a===1){await k.tint(b.m,C.gold);mark(w,C.gold)}
 }));
 await Promise.all(people.map((p,w)=>marked.has(w)?0:k.tint(p.m,C.green)));
 const idle=places.filter((p,i)=>!taken[i]);
 await Promise.all(idle.map(p=>k.tint(p.m,C.gold)));
 if(c.a===0){k.tint(places[0].m,C.red);await Promise.all(places.map(p=>k.shake(p)))}
 await k.wait(350);
 return judge(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 repair:(s,c)=>{
  if(c.a===0)return 'Each worker thinks the whole budget is its own, so together they send more calls than the provider accepts.';
  if(s.v){
   if(c.b===1)return 'The busy worker may use only its half, 2 of the 4 calls. Its other calls wait while a place stays empty.';
   if(c.b===0)return (c.a===1?'Fixed halves work':'A shared budget works')+' when both workers are equally busy. Here one worker has all the traffic, which you did not test.';
   return c.a===1?'You added a third worker, which gets no share of the fixed halves. The question is about one busy worker.'
    :'The shared budget stays within the limit, but you added a third worker. The question is about one busy worker.';
  }
  if(c.b===1)return c.a===1?'You made one worker busy, so its half is too small while a place stays empty. Here both workers are equally busy.'
   :'The shared budget works, but you made one worker busy. Here two workers have equal traffic, so something simpler is enough.';
  if(c.b===2)return c.a===1?'You added a third worker, which gets no share of the two halves. The question has two fixed workers.'
   :'The shared budget works, but you added a third worker. The question has two fixed workers, so something simpler is enough.';
  return 'This stays within the limit and uses it all, but every call must ask one shared count. With two equal fixed workers, a simpler rule is enough.';
 },
 adapt:(s,c)=>{
  const when=s.v?'launch':'batch run';
  if(c.b!==2)return c.a===0?'No third worker started, and each worker may still use the full limit, so together they send too many calls.'
   :c.a===1?'No third worker started, so this does not test the '+when+'. Fixed shares also leave no room for a newcomer.'
   :'The shared budget would cope, but no third worker started. The '+when+' in the question was never tested.';
  return c.a===0?'With three workers each allowed the full limit, they send far more calls than the provider accepts.'
   :'The two old workers keep both halves, so the third worker gets no share and all its calls are held back.';
 },
};
