// A classroom where every seat is counted, and then every child is asked to read. Pure rules, then the room.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options} from '../../../../cards/steps.js';
import {page} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
// Illustrative class of ten-year-olds: twelve children, `out` of them not in school, `can` of those in school read.
export function counts({out=2,can=5}){
 return {enrolled:12-out,poor:12-can,inClass:12-out-can,all:12};
}
export const tasks={
 claim:{
  make:r=>({task:'claim',out:pick(r,[1,2,3]),can:pick(r,[4,5]),evidence:0,show:['evidence']}),
  q:()=>'A ministry says children learn more because enrolment rose. Of which group, and with what test, would you ask for a result?',
  solved:(s,c)=>c.evidence===3,
  answer:()=>({evidence:3}),
  why:()=>'Learning poverty counts all ten-year-olds who cannot read a short text, including those out of school. A seat shows who is present.',
  real:'A larger classroom count is useful but cannot by itself show better learning.'},
 change:{
  make:r=>({task:'change',want:pick(r,[1,2]),change:0,show:['change']}),
  q:s=>s.want===1?'Children attend but many cannot read. Which change reaches the problem?':'Children who attend read well, but some are not in school. Which change brings learning to them?',
  solved:(s,c)=>c.change===c.want+1,
  answer:s=>({change:s.want+1}),
  why:s=>s.want===1?'Better teaching turns time already spent into learning. A longer stay in the same lessons need not.':'Children outside cannot be taught by the class they are not in, so they first have to enrol.',
  real:'Enrolment is an input, and learning is a separate outcome.'},
};
export const figures={room:{out:2,can:5,measure:0,show:['measure']}};
export const button='Open the classroom';
export const settings=s=>shown([
 options('measure','Measure',['Count seats','Ask to read']),
 options('evidence','Evidence',['Enrolment','Desks built','Readers in class','Readers, all ten']),
 options('change','Change',['Choose','A year more','Teach reading better','Enrol the absent']),
],s);
export function timeline(g,c){
 const task=c.task,want=c.want;
 const out=task==='change'?(want===2?3:1):c.out??2,can=task==='change'?(want===2?12-out:4):c.can??5;
 const inside=12-out;
 const spot=i=>i<inside?[-3.6+(i%4)*1.5,0,-2+Math.floor(i/4)*1.6]:[3.9,0,-2+(i-inside)*1.6];
 g.slab(-1.35,-.4,6.6,5.2,C.mist,.1);
 const kids=Array.from({length:12},(_,i)=>{const p=g.person(spot(i)[0],spot(i)[2],C.sky);p.scale.setScalar(.65);return p});
 g.label('In school',-1.4,0,-4.2);g.label('Not in school',3.6,0,-4.2);
 page(g,-1.4,.6,3.4,C.white,{w:1.6,h:1,lines:3});g.label('A short story',-1.4,0,4.8);
 const tag=g.label('',3.3,0,4,'num none');
 const readers=(a,list,n)=>list.forEach((p,i)=>{p.m.color.set(i<n?C.green:C.grey);if(a&&i<n)g.hop(p)});
 let events,ok,verdict;
 if(task==='claim'){
  const r=counts({out,can});
  events=[
   ()=>'Every seat counted: enrolment looks strong.',
   a=>{
    if(c.evidence<2){tag.set(c.evidence?'New desks':'Enrolled '+r.enrolled,'num');return c.evidence?'Desks show furniture, not what children can do.':'Enrolment shows who is present, not who reads.'}
    readers(a,kids.slice(0,inside),can);
    if(c.evidence===3)kids.slice(inside).forEach(p=>p.m.color.set(C.grey));
    tag.set(c.evidence===3?can+' of 12 read':can+' of '+inside+' read','num');
    return c.evidence===3?'All ten-year-olds are asked, in school or not.':'Only those in class are asked. Others are missed.';
   },
  ];
  ok=tasks.claim.solved(c,c);verdict=ok?'This tests whether children can read.':'This cannot show whether learning improved.';
 }else if(task==='change'){
  const fits=tasks.change.solved(c,c);
  events=[
   a=>{readers(a,kids.slice(0,inside),can);return want===1?'Most in class cannot yet read the story.':'Those in class read. Some children are absent.'},
   a=>{
    if(fits&&want===1){readers(a,kids.slice(0,inside),inside);return 'Better teaching reaches the children already there.'}
    if(fits){kids.slice(inside).forEach((p,i)=>{const to=spot(inside-out+i);const end=[to[0]+.6,0,to[2]+.7];if(a)g.move(p,end,800,.8);else p.position.set(...end);p.m.color.set(C.green)});return 'The absent children join and learn with the rest.'}
    return c.change===1?'Another year in the same lessons changes little.':c.change===2?'Better lessons never reach children outside.':c.change===3?'More children enrol, but lessons are unchanged.':'Nothing changes yet.';
   },
  ];
  ok=fits;verdict=ok?'The change matches the gap.':'Children who could not read still cannot.';
 }else{
  events=[
   a=>{if(!c.measure){if(a)kids.slice(0,inside).forEach(p=>g.hop(p));tag.set(inside+' seated','num');return 'Counting seats: almost every child is present.'}
    readers(a,kids.slice(0,inside),can);kids.slice(inside).forEach(p=>p.m.color.set(C.grey));tag.set(can+' of 12 read','num');return 'Asking each child: only some understand the story.'},
  ];
  ok=true;verdict=c.measure?'Being in school is not the same as learning.':'A seat count cannot say who can read.';
 }
 events.push(()=>verdict);
 return steps(c,ok,'Twelve ten-year-olds and one short story.',events,1300);
}
export const miss={
 claim:(s,c)=>c.evidence===2?'Testing only those in class leaves out children not in school, whom learning poverty includes.'
  :'That shows who or what is in school, not whether ten-year-olds can read and understand a text.',
 change:(s,c)=>!c.change?'No change was chosen. Ask whether the gap is about teaching or about who is in school.'
  :c.change===1?'More time in the same lessons does not mean more learning, which is the mistake to avoid.'
  :c.change===2?'Better lessons in class do not reach the children who are not in school.':'Enrolling more does not fix lessons that fail those already attending.',
};
