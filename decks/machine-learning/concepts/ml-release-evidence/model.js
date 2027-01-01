// The offline score is better, yet the new model pleases most users and hurts a small group.
// Only answers that reach a user cause a reaction. A shadow run stops them before that.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';

const reached={shadow:[],canary:[1,6,10],all:[0,1,2,3,4,5,6,7,8,9,10,11]};
export function run(c){
 const {release,read='groups'}={...c,...c.preset},ids=reached[release];
 const hurt=ids.filter(i=>i>=9).length,happy=ids.length-hurt;
 return {ids,hurt,happy,seen:ids.length>0,hidden:hurt>0&&read==='average'};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 find:{
  make(r){const want=pick(r,['react','safe']),preset={want};
   return {task:'find',want,preset,read:'average',release:want==='safe'?'all':pick(r,['all','shadow']),show:['release','read']}},
  q:s=>s.want==='react'?'Find out how users react, and see any harm to the small group while few users meet the new model.'
   :'Run the new model on real requests, without any user seeing its answers.',
  solved:(s,c)=>s.want==='safe'?c.release==='shadow':c.release==='canary'&&c.read==='groups',
  answer:s=>s.want==='safe'?{release:'shadow'}:{release:'canary',read:'groups'},
  why:s=>s.want==='safe'?'A shadow run uses real requests and hides the answers. It can show failures and speed, not how people respond.'
   :'A small live share gets real reactions from a few people, and a report by group keeps the small group visible.',
  real:'Set stop conditions and a way back before the first user meets the new model.'},
 miss:{
  make(r){const release=pick(r,['shadow','canary']),preset={};
   return {task:'miss',preset,release,read:'groups',show:['release','read']}},
  q:()=>'Set up a release where the new model hurts users but the report does not show it.',
  solved:(s,c)=>run(c).hidden,
  answer:()=>({release:'canary',read:'average'}),
  why:()=>'One average mixes the small group into the happy majority, so the harm does not show.',
  real:'Decide before the release which groups and costly failures you will report on their own.'},
};
export const miss={
 find:(s,c)=>s.want==='safe'?'Answers reached real users. A shadow run keeps every answer away from them.'
  :c.release==='shadow'?'No answer reached a user, so there is no reaction to learn from.'
  :c.release==='all'?'Every user met the new model at once, so the whole small group was hurt before anyone could stop.'
  :'The single average still smiles, so the report hides that a user in the small group was hurt.',
 miss:(s,c)=>c.release==='shadow'?'No answer reached a user, so nobody was hurt at all.'
  :'The report showed each group, so the frowning small group was plain to see.',
};
export const figures={release:{release:'all',read:'groups',show:['release']}};
export const button='Release the model';
export const settings=s=>shown([
 choices('release','Release',{shadow:'Shadow',canary:'Few users',all:'Everyone'}),
 choices('read','Report',{average:'Average',groups:'By group'}),
],s);

export function timeline(g,c){
 c={...c,...c.preset};
 const r=run(c),shadow=c.release==='shadow';
 const bar=(p,x,y,z,w,d,col,h=.08)=>{const o=g.group(x,y,z,p);o.m=g.mat(col);g.box(o,w,h,d,.03,o.m,0,0,0);return o};
 // a face seen from above. mood: flat, smile or frown
 const face=(x,z,s=1)=>{
  const o=g.disc(x,0,z,.52*s,.2,C.white),y=.25;
  for(const d of [-1,1])bar(o,d*.18*s,y,-.15*s,.11*s,.13*s,C.dark);
  const mouth=g.group(0,y,.2*s,o);
  o.mood=m=>{
   [...mouth.children].forEach(g.remove);
   const k=m==='smile'?-1:m==='frown'?1:0;
   bar(mouth,0,0,0,.26*s,.09*s,C.dark);
   for(const d of [-1,1])bar(mouth,d*.2*s,0,k*.09*s,.17*s,.11*s,C.dark);
   o.children[0].material.color.set(m==='smile'?C.green:m==='frown'?C.red:C.white);
  };
  o.mood('flat');return o;
 };
 const home=i=>i<9?[-3.5+i%3*1.45,-1.7+Math.floor(i/3)*1.45]:[2.9,-1.7+(i-9)*1.45];
 bar(g.root,-2.05,.02,-.25,4.6,4.6,C.pale,.04);
 bar(g.root,2.9,.02,-.25,1.7,4.6,C.pale,.04);
 g.label('Most users',-2.05,0,2.7);
 g.label('Small group',2.9,0,2.7);
 g.label('New model’s answers',0,0,-6.9);
 const faces=Array.from({length:12},(_,i)=>face(...home(i)));
 const to=shadow?reached.all:r.ids;
 const answers=to.map(i=>g.ball(home(i)[0],.3,-4.3,C.purple,.24));
 const ok=c.task?tasks[c.task].solved(c,c):c.release!=='all';
 return steps(r,ok,'The offline score went up. Now watch which answers reach a face, and how it changes.',[
  a=>{
   if(shadow){bar(g.root,0,.45,-3.1,8.6,.25,C.steel,.9);answers.forEach((b,i)=>place(g,b,home(to[i])[0],.5,-3.55-(Math.floor(i/3)%2)*.1,a));
    return 'Shadow: the new model answers real requests, but a wall keeps every answer from users.';}
   answers.forEach((b,i)=>place(g,b,home(to[i])[0]+.42,.5,home(to[i])[1]-.42,a));
   return c.release==='all'?'Everyone gets the new model’s answers at once.':'Only a few live users get the new model’s answers.';
  },
  a=>{
   r.ids.forEach(i=>{faces[i].mood(i<9?'smile':'frown');if(a)g.hop(faces[i])});
   return shadow?'No face changes. Failures and speed can be measured, but not how people respond.'
    :'Most users like the new answers. In the small group they do harm.';
  },
  a=>{
   if(shadow){g.label('Report: no reactions',0,0,5.9);face(0,4.4,1.5);return 'Nobody was hurt, and the report says nothing about how users respond.';}
   const show=(x,m)=>{const f=face(x,4.4,1.5);f.mood(m);if(a)g.hop(f)};
   if(c.read==='average'){show(0,'smile');g.label('Report: one average',0,0,5.9);
    return 'The one average smiles. The people who were hurt have disappeared into it.';}
   show(-2.05,'smile');show(2.9,'frown');g.label('Report by group',0,0,5.9);
   return c.release==='all'?'The report shows the harm, but the whole small group has already met it.'
    :'The small group’s frown shows while few are affected. Stop here and go back.';
  },
 ],1400);
}
