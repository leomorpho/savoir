// The workplace multiplies a skill, and a route abroad can change how many train.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,place} from '../../../../cards/steps.js';

export const parts=c=>(c.shop==='good'?6:2)+(c.train==='more'?1:0);
export const home=c=>(c.trainees==='more'?20:10)*(c.leave==='most'?.2:.8);
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 welder:{
  make:r=>({task:'welder',job:pick(r,['welder','carpenter']),shop:'poor',train:'more',show:['shop','train']}),
  q:s=>'A '+s.job+' makes 2 pieces a day. Raise that sharply without any new training.',
  solved:(s,c)=>c.shop==='good'&&c.train==='same',
  answer:()=>({shop:'good',train:'same'}),
  why:()=>'Better tools, organisation and reliable rules let the same skill produce far more.',
  real:'Pay comparisons also need local prices and similar workers.'},
 nurses:{
  make:r=>({task:'nurses',country:pick(r,['An island state','A small country']),trainees:'same',leave:'most',show:['trainees','leave']}),
  q:s=>s.country+' trains 10 nurses a year, and all stay. A route abroad opens. Show how more than 10 could still stay each year.',
  solved:(s,c)=>home(c)>10,
  answer:()=>({trainees:'more',leave:'few'}),
  why:()=>'The prospect abroad can draw many more people to train. If only some leave, more nurses stay than before.',
  real:'This can offset some losses but does not happen everywhere.'},
};
export const miss={
 welder:(s,c)=>c.train==='more'?'The question allows no new training. The aim is to see what the place alone can do.':'In the same weak workshop the same skill still makes few pieces. The person was not the only limit.',
 nurses:(s,c)=>c.trainees==='same'?'No more people train, so every nurse who leaves is one fewer at home than before.':'Many more people train, but most of them leave, so fewer than 10 stay.',
};
export const figures={shops:{shop:'poor',train:'same',show:['shop']}};
export const button='Start the shift';
export const settings=s=>shown([
 choices('shop','Workshop',{poor:'Worn and muddled',good:'Well run'}),
 choices('train','Training',{same:'Same',more:'More'}),
 choices('trainees','Who trains',{same:'As before',more:'Twice as many'}),
 choices('leave','Who leaves',{few:'A few',most:'Most'}),
],s);
export function timeline(g,c){
 if(c.task==='nurses'){
  const n=c.trainees==='more'?20:10,h=home(c),ok=h>10;
  g.slab(-2.4,.8,6,5,C.mint);g.label('At home',-2.4,0,4.4);
  g.slab(3.8,.8,3.4,5,C.pale);g.label('Abroad',3.8,0,4.4);
  const ps=Array.from({length:n},(_,i)=>{const o=g.disc(-4.5+(i%5)*1.05,.22,-1+Math.floor(i/5)*1.1,.38,.7,C.cyan);return o});
  const tally=g.label(n+' trained',0,0,-3);
  return steps({},ok,'Each disc is one newly trained nurse. Count who stays.',[
   a=>{if(a)ps.forEach(p=>g.hop(p));return c.trainees==='more'?'Higher pay abroad draws twice as many people into training.':'The same ten people train as before.'},
   a=>{const out=n-h;ps.slice(n-out).forEach((p,i)=>{p.m.color.set(C.purple);place(g,p,2.9+(i%3)*.9,.22,-1+Math.floor(i/3)*.9,a)});
    tally.set(h+' stay at home');
    return ok?h+' nurses stay, more than the 10 before the route opened.':'Only '+h+' stay, which is fewer than the 10 before.'},
  ],1400);
 }
 const good=c.shop==='good',n=parts(c),ok=c.task?good&&c.train==='same':good;
 g.slab(-2.9,-1,4.4,4,C.wood);g.label('Old shop',-2.9,0,-4.2);
 g.slab(2.9,-1,4.4,4,C.steel);g.label('Well-run shop',2.9,0,-4.2);
 for(let i=0;i<3;i++)g.box(g.group(1.5+i*1.4,.22,-2.4),1,.9,.8,.08,g.mat(C.blue),0,.45,0);
 g.box(g.group(-3.6,.22,-2.4),1.2,.5,.8,.08,g.mat(C.off),0,.25,0);
 const who=g.person(0,3.4,C.purple);g.label(c.job==='carpenter'?'Same carpenter':'Same welder',0,0,5.2);
 const count=g.label('Pieces',good?2.9:-2.9,0,2.4);
 return steps({},ok,'One worker, one skill, two workplaces. Watch the finished pieces.',[
  a=>{place(g,who,good?2.9:-2.9,.22,-1,a);return 'The worker goes to the '+(good?'well-run':'old')+' shop'+(c.train==='more'?' after extra training.':' with the same training.')},
  a=>{const x=good?2.9:-2.9;for(let i=0;i<n;i++){const d=g.disc(x-1.2+(i%4)*.8,.22,.1+Math.floor(i/4)*.65,.28,.25,C.gold);if(a)g.hop(d)}
   count.set(n+' pieces');
   if(c.task&&c.train==='more')return 'Extra training was used, which this case rules out.';
   return good?'The same skill makes far more with better tools and organisation.':'The skill is there, but the workplace lets little come of it.'},
 ],1400);
}
