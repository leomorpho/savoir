import {C} from '../../../../cards/stage.js';
import {steps,options,shown} from '../../../../cards/steps.js';

// Two turns of work arrive between output tokens. Observe only the first two turns.
export function run(plan){
 const turns=[['token','token'],['read','read'],['read','token']][plan];
 const parts=turns.filter(t=>t==='read').length;
 return {turns,parts,result:parts===0?0:parts===2?1:2};
}
const plans=["Wait for batch", "Whole prompt", "Split prompt"];
const results=["Slot sits idle", "No token in two turns", "Half read after two turns"];
const goals=[
 "Leave a ready request waiting in line while one slot is empty.",
 "Finish the new prompt first, even if the current reader gets a long pause.",
 "Use the free slot now and send the current reader a token before the prompt is finished."
];
const reasons=[
 "The scheduler keeps a finished slot empty until the longest answer ends. The new prompt cannot start.",
 "Processing the whole prompt first uses both turns. The current reader waits for the next token.",
 "Processing one part at a time leaves a turn for the current reader. The new prompt finishes later."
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
  real:"Refilling an empty slot and deciding how much prompt work to run at once are separate decisions."
 },
 predict:{
  make:r=>({task:'predict',plan:pick(r),guess:0,show:['guess']}),
  q:s=>"One slot just freed up. One user is still reading and a long prompt is waiting. Policy is "+plans[s.plan]+'. '+"What cost does this impose?",
  solved:(s,c)=>c.guess===run(s.plan).result+1,
  answer:s=>({guess:run(s.plan).result+1}),
  why:s=>reasons[run(s.plan).result],
  real:"Refilling an empty slot and deciding how much prompt work to run at once are separate decisions."
 }
};
export const miss={
 arrange:(s,c)=>reasons[run(c.plan).result],
 predict:s=>reasons[run(s.plan).result]
};
export const figures={compare:{plan:0,show:['plan']}};
export const button='Play the example';
export const settings=s=>shown([
 options('plan',"Admission",plans),
 options('guess','Your prediction',['Choose',...results])
],s);
export function timeline(g,c){
 const r=run(c.plan);
 const ok=!c.task||tasks[c.task].solved(c,c);
 // Each tick is one turn. A peak means a token reached the reader.
 const tick=i=>-3.6+3.6*i;
 g.label('Output tokens',0,0,-5.3);
 g.label('New prompt',-1.82,0,1);
 for(let i=0;i<=2;i++){
  g.link([tick(i),-2],[tick(i),-1.55],C.steel,.1);
  g.link([tick(i),3.4],[tick(i),3.9],C.steel,.1);
 }
 g.link([-4.5,-2],[4.6,-2],C.steel,.08);
 g.link([-3.6,3.4],[3.6,3.4],C.steel,.08);
 function pulse(x,a){
  const top=g.ball(x,.14,-3.95,C.purple,.24);
  for(const sign of [-1,1])g.link([x+.56*sign,-2],[x,-3.95],C.purple,.15);
  if(a)g.hop(top);
 }
 pulse(tick(0),false);
 const cursor=g.link([tick(0),-.82],[tick(0),.2],C.mute,.08);
 const progress=g.label('Waiting',0,0,5.3);
 let read=0;
 return steps(r,ok,'Each purple peak is a token. The new prompt needs two turns to read.',[
  ...r.turns.map((turn,i)=>a=>{
   const x=tick(i+1);
   if(a)g.move(cursor,[x,.04,-.3],400);else cursor.position.x=x;
   if(turn==='read'){
    const work=g.slab(x-1.8,3,3.45,.85,C.cyan,.18);
    if(a)g.tween(420,q=>{work.scale.x=Math.max(.01,q);work.position.x=x-3.6+q*1.8});
    progress.set(++read===1?'Half read':'Ready to generate');
    return i?'The prompt finishes. No new peak yet.':'The first half takes a whole turn. No token arrives.';
   }
   pulse(x,a);
   return 'A new token arrives. The prompt makes no progress this turn.';
  }),
  ()=>{
   if(r.parts)g.link([tick(0)+.55,-1.2],[tick(2)-.55,-1.2],C.gold,.15);
   return ['Regular output, but the empty slot stays unused.','The whole prompt is ready. The reader missed two turns.','The reader got a token after a gap. Half the prompt still waits.'][r.result];
  }
 ],1250);
}
