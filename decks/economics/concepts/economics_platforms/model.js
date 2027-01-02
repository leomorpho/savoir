// A party app between two crowds. Who pays decides who stays; a second app gives a way out.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,toggle,place} from '../../../../cards/steps.js';
import {badge} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
// shy: the side that leaves if asked to pay. payer: who is charged.
export function sim({payer='guests',shy='guests'}){
 const leaves=payer===shy||payer==='both',other=shy==='guests'?'organisers':'guests';
 return {leaves,other,stay:leaves?1:4};
}
export function move({second=false,reward=false}){return {switch:second&&!reward}}
const NAME={guests:'Guests',organisers:'Organisers'};
export const tasks={
 price:{
  make(r){const shy=pick(r,['guests','organisers']);return {task:'price',shy,payer:'both',show:['payer']}},
  q:s=>NAME[s.shy]+' leave if asked to pay. The other group will pay to reach them. Keep both groups on the app.',
  solved:(s,c)=>!sim(c).leaves,
  answer:s=>({payer:s.shy==='guests'?'organisers':'guests'}),
  why:s=>'Let '+s.shy+' in free. Their presence is what makes the app worth paying for to the other side.',
  real:'A free side can still bear costs in data, ads or quality.'},
 leave:{
  make:r=>({task:'leave',...pick(r,[{second:false,reward:false},{second:false,reward:true},{second:true,reward:true}]),show:['second','reward']}),
  q:()=>'App A raises its fee. Give people a way out that keeps them in touch with the other side.',
  solved:(s,c)=>move(c).switch,
  answer:()=>({second:true,reward:false}),
  why:()=>'With a second app in use, people can go and still find the other side. A loyalty reward can tie them back.',
  real:'Both sides using two apps weakens market power, but does not remove it.'},
};
export const miss={
 price:(s,c)=>c.payer===s.shy?'The group that cannot be charged was charged. It left, and the paying group then had nobody to reach.'
  :'Charging both also charges the group that leaves. Once they go, the other group has little reason to stay.',
 leave:(s,c)=>!c.second?'Without a second app, leaving means losing contact with the other side. People stay and pay the higher fee.'
  :'A second app exists, but the loyalty reward keeps people on App A despite the higher fee.',
};
export const figures={fee:{payer:'guests',shy:'guests',show:['payer']},two:{second:false,reward:false,way:true,show:['second']}};
export const button='Set the price';
export const settings=s=>shown([
 choices('payer','Who pays',{guests:'Guests',organisers:'Organisers',both:'Both'}),
 toggle('second','Apps people use','Only A','A and B'),
 toggle('reward','Loyalty reward','None','On A'),
],s);
const crowd=(g,x,z,col)=>[0,1,2,3].map(i=>g.person(x+(i%2)*1,z+Math.floor(i/2)*1.2,col));
const app=(g,x,z,col)=>{const o=g.disc(x,0,z,.9,.3,col);return o};
function price(g,c){
 const r=sim(c);
 const guests=crowd(g,-4.4,-.6,C.cyan),hosts=crowd(g,3.4,-.6,C.purple);
 app(g,0,0,C.blue);g.label('App',0,0,1.7);
 g.label('Guests',-3.9,0,2.9);g.label('Organisers',3.9,0,2.9);
 const links=[[-2.7,-1],[1,2.7]].map(([a,b])=>g.link([a,0],[b,0],C.sky,.18));
 const tag=g.label('',0,2.4,0,'pill none');
 const groups={guests,organisers:hosts},exit={guests:-1,organisers:1};
 const go=(side,a)=>groups[side].slice(1).forEach((p,i)=>place(g,p,exit[side]*(4.9-i*.2),0,-3.4+i*.5,a));
 const events=[
  ()=>{tag.set(c.payer==='both'?'Both pay':NAME[c.payer]+' pay','pill blue');return 'The app charges '+(c.payer==='both'?'both groups.':'the '+c.payer+'.')},
  a=>{if(r.leaves){go(c.shy,a);return 'The '+c.shy+' were asked to pay. Most of them leave.'}return 'The '+c.shy+' come in free and stay.'},
  a=>{if(r.leaves){go(r.other,a);links.forEach(l=>l.visible=false);return 'With few '+c.shy+' to meet, the '+r.other+' leave too.'}
   if(a)groups[r.other].forEach(p=>g.hop(p));return 'The '+r.other+' pay, because everyone they want is here.'},
 ];
 return steps(r,c.task?tasks.price.solved(c,c):!r.leaves,'Each group is here for the other. Watch who stays after pricing.',events,1100);
}
function leave(g,c){
 const r=move(c);
 const guests=crowd(g,-4.4,0,C.cyan),hosts=crowd(g,3.4,0,C.purple);
 const a1=app(g,0,1.4,C.blue);g.label('App A',0,0,3.2);
 if(c.second){app(g,0,-2.2,C.green);g.label('App B',0,0,-3.9)}
 const fee=g.label('',0,2.2,1.4,'pill none');
 const events=[
  a=>{fee.set('Fee up','pill bad');if(a)g.hop(a1);return 'App A raises its fee sharply.'},
  a=>{if(c.reward){badge(g,'tag',-3.9,2.6,.6,'gold');badge(g,'tag',3.9,2.6,.6,'gold');return 'A loyalty reward ties people to App A.'}
   return c.second?'People already have App B open too.':'Only App A connects the two groups.'},
  a=>{if(r.switch){guests.forEach((p,i)=>place(g,p,-2.6+(i%2)*.8,0,-3+Math.floor(i/2)*.9,a));hosts.forEach((p,i)=>place(g,p,1.8+(i%2)*.8,0,-3+Math.floor(i/2)*.9,a));
    return 'Both groups move to App B and still find each other.'}
   if(a)[...guests,...hosts].forEach(p=>g.shake(p));return 'Leaving would cost too much. Both groups stay and pay.'},
 ];
 return steps(r,c.task?tasks.leave.solved(c,c):r.switch,'App A links two groups. Watch what they can do when its fee rises.',events,1100);
}
export const timeline=(g,c)=>c.task==='leave'||c.way?leave(g,c):price(g,c);
