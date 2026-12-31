// A score computed in the warehouse, and the screen of the person who decides with it.
// write: 'none' the score stays in the warehouse, 'last' the job writes whatever arrives,
// 'newer' it writes only a score that was calculated later than the one already there.
// Monday's copy is delayed and arrives after Tuesday's.
import {C} from '../../../../cards/stage.js';
export function send(c){
 const shows=c.write==='none'?null:c.write==='last'?'Mon':'Tue';
 return {shows,fine:shows==='Tue'};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const told=s=>'The warehouse scores '+s.who+' on Monday and again on Tuesday. Monday’s copy is delayed and arrives last.';
export const tasks={
 fix:{
  make(r){return {task:'fix',who:pick(r,['Ada','Ben','Cleo']),write:pick(r,['none','last']),show:['write']}},
  q:s=>told(s)+' Choose what the job does, so that the support agent sees the newest score.',
  solved:(s,c)=>send(c).fine,
  answer:()=>({write:'newer'}),
  why:()=>'With <kbd>Job</kbd> at <kbd>Newer only</kbd>, the score reaches the agent’s screen, and the late Monday copy is turned away.',
  real:'A sync job matches a stable customer number and writes a score only if it is newer than the one there.'},
 break:{
  make(r){const aim=pick(r,['old','nothing']);return {task:'break',aim,who:pick(r,['Ada','Ben','Cleo']),write:'newer',show:['write']}},
  q:s=>told(s)+(s.aim==='old'?' Make the agent act on the old score.':' Make the agent have no score, although the warehouse has both.'),
  solved:(s,c)=>s.aim==='old'?send(c).shows==='Mon':send(c).shows===null,
  answer:s=>({write:s.aim==='old'?'last':'none'}),
  why:s=>s.aim==='old'?'With <kbd>Job</kbd> at <kbd>Write all</kbd>, the last copy to arrive wins, although it is the older one.'
   :'With <kbd>Job</kbd> at <kbd>Keep</kbd>, the scores stay in the warehouse, where the agent does not work.',
  real:'Arrival order is not the order of calculation, and a result nobody sees changes no decision.'},
};
export const figures={back:{write:'none',who:'Ada',show:['write']}};
export const button='Send the scores';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {page,cross} from '../../../../cards/parts.js';
export const settings=s=>shown([choices('write','Job',{none:'Keep',last:'Write all',newer:'Newer only'})],s);

// Back: the warehouse with two scores. Front: the agent's screen. Couriers carry copies down.
export function timeline(g,c){
 const r=send(c),SHELF=-5,DESK=3.2,COL={Mon:C.purple,Tue:C.cyan};
 const card=(x,y,z,day)=>page(g,x,y,z,COL[day],{w:1.2,h:1.5,ink:C.dark});
 g.slab(0,SHELF,5,1.5,C.sky,.4);
 card(-1.3,1.15,SHELF,'Mon');card(1.3,1.15,SHELF,'Tue');
 g.label('Monday',-1.3,2.8,SHELF);g.label('Tuesday',1.3,2.8,SHELF);
 g.slab(0,DESK,3.4,1.5,C.wood,.6);
 const agent=g.person(0,DESK+1.7,C.steel);
 const screen=g.label('Agent sees: nothing',0,0,DESK+3.6);
 const couriers=[g.person(-3.4,SHELF+.6,C.blue),g.person(3.4,SHELF+.6,C.blue)];
 let shownCard;
 const bring=(day,i,a)=>{
  const s=card(i?1.3:-1.3,1.15,SHELF,day);
  place(g,couriers[i],i?2.6:-2.6,0,DESK,a);place(g,s,i?.7:-.7,1.35,DESK,a);
  return s;
 };
 const task=tasks[c.task];
 return steps(r,task?task.solved(c,c):r.fine,'Two scores for '+c.who+' wait in the warehouse. Watch the agent’s desk.',[
  a=>{
   if(c.write==='none')return 'Tuesday’s score is ready, but nothing carries it out.';
   shownCard=bring('Tue',1,a);screen.set('Agent sees: Tuesday');
   return 'Tuesday’s copy arrives first.';
  },
  a=>{
   if(c.write==='none')return 'The agent works in another tool and never looks in here.';
   const late=bring('Mon',0,a);
   if(c.write==='last'){g.remove(shownCard);place(g,late,0,1.35,DESK,a);screen.set('Agent sees: Monday');return 'Monday’s late copy overwrites it.'}
   place(g,late,-3.7,.8,DESK+1.7,a);cross(g,-3.7,1.9,DESK+1.7,1.1);
   return 'Monday’s late copy is older, so it is turned away.';
  },
  a=>{
   agent.m.color.set(r.fine?C.green:C.red);if(a)g.shake(agent);
   return r.shows===null?'The agent answers '+c.who+' with no score at all.':r.fine?'The agent answers '+c.who+' with the newest score.':'The agent answers '+c.who+' with an outdated score.';
  },
 ],1500);
}
export const miss={
 fix:(s,c)=>({none:'The scores stayed in the warehouse. The agent works in the ticket tool, so nothing changed for them.',
  last:'The job wrote every copy as it came. Monday’s arrived last and replaced the newer Tuesday score.'})[c.write]||'',
 break:(s,c)=>s.aim==='old'?(c.write==='none'?'Nothing was written, so the agent saw no score at all, not an old one.':'The older copy was turned away, so the agent kept Tuesday’s score.')
  :'A score reached the agent’s screen. The question asks for a setup where none does.',
};
