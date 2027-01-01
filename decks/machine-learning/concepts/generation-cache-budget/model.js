import {C} from '../../../../cards/stage.js';
import {steps,options,shown} from '../../../../cards/steps.js';

// Whole histories must fit before a chat starts. No shared prefixes or eviction.
export function run(plan){
 const need=plan+1,admitted=Math.min(2,Math.floor(4/need)),free=4-admitted*need;
 return {need,admitted,free,result:admitted<2?2:free===0?1:0};
}
const plans=["Short · 1 block", "Medium · 2 blocks", "Long · 3 blocks"];
const results=["Room left", "Exactly full", "One waits"];
const goals=[
 "Admit both chats and keep room for another block.",
 "Fill all four cache spaces with two chats, leaving none free.",
 "Make the second chat wait even though the shared weights fit."
];
const reasons=[
 "The two short histories need one block each. Two of the four cache spaces stay free.",
 "The first chat uses two blocks and the second takes the last two. Neither has to wait.",
 "The first history uses three blocks. The single remaining space cannot hold another three."
];
const pick=r=>Math.floor(r()*plans.length);
export const tasks={
 arrange:{
  make(r){
   const want=pick(r);
   return {task:'arrange',want,plan:(want+1+Math.floor(r()*2))%3,show:['plan']};
  },
  q:s=>goals[s.want],
  solved:(s,c)=>run(c.plan).result===s.want,
  answer:s=>({plan:s.want}),
  why:s=>reasons[s.want],
  real:"Sharing weights saves space once. Each unrelated chat still brings its own history."
 },
 predict:{
  make:r=>({task:'predict',plan:pick(r),guess:0,show:['guess']}),
  q:s=>"Two chats share weights. Four cache spaces remain. Each history is "+plans[s.plan]+'. '+"Can both start, and what space remains?",
  solved:(s,c)=>c.guess===run(s.plan).result+1,
  answer:s=>({guess:run(s.plan).result+1}),
  why:s=>reasons[run(s.plan).result],
  real:"Sharing weights saves space once. Each unrelated chat still brings its own history."
 }
};
export const miss={
 arrange:(s,c)=>reasons[run(c.plan).result],
 predict:s=>reasons[run(s.plan).result]
};
export const figures={compare:{plan:2,show:['plan']}};
export const button='Play the example';
export const settings=s=>shown([
 options('plan',"History per chat",plans),
 options('guess','Your prediction',['Choose',...results])
],s);
export function timeline(g,c){
 const r=run(c.plan);
 const ok=!c.task||tasks[c.task].solved(c,c);
 // The contacts and notch identify the memory module. Each cell is one cache block.
 const x=i=>-1.25+i*1.55;
 g.slab(0,0,10,3.2,C.night,.19);
 for(let i=0;i<25;i++)if(i!==10)g.slab(-4.65+i*.39,1.56,.21,.51,C.wood,.21);
 g.slab(-3.48,0,2.1,2.28,C.dark,.49);
 for(let i=0;i<4;i++)g.slab(x(i),0,1.32,2.15,C.mist,.28);
 g.label('Weights',-3.5,0,3.15);
 g.label('Cache slots',1.2,0,3.15);
 const chat=(col,z)=>Array.from({length:r.need},(_,i)=>{
  const o=g.group(x(i),.35,z);
  g.box(o,1.24,.29,1.93,.09,g.mat(col),0,0,0);
  for(let j=0;j<3;j++)g.box(o,.67,.06,.11,.02,g.mat(C.white),0,.18,-.36+j*.36);
  return o;
 });
 const first=chat(C.purple,-4.4),second=chat(C.cyan,5.7);
 const status=g.label('Chat A',-3.5,0,-4.4);
 const next=g.label('Chat B',-3.5,0,5.7);
 function load(blocks,start,a){
  blocks.forEach((o,i)=>{
   if(a)g.move(o,[x(start+i),.48,0],520,.3);
   else o.position.set(x(start+i),.48,0);
  });
 }
 return steps(r,ok,'The dark chip holds shared weights. Each chat needs the whole of its own history.',[
  a=>{load(first,0,a);status.set('');return 'Chat A takes '+r.need+(r.need===1?' block.':' blocks.')},
  a=>{
   if(r.admitted===2){load(second,r.need,a);next.set('');return 'The second history fits in the remaining slots.'}
   if(a)second.forEach(o=>g.shake(o));
   next.set('Waiting');
   return 'Only one space remains. Chat B needs three.';
  },
  ()=>{status.at(0,0,-3.8);status.set(r.free+' free');return ['Both chats start with two spaces to spare.','Both start. There is no room for another token block.','The weights fit, but the second chat has to wait for cache space.'][r.result]}
 ],1150);
}
