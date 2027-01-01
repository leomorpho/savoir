import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
const places={australia:{ask:'Capital of Australia?',myth:'Sydney',fact:'Canberra'},canada:{ask:'Capital of Canada?',myth:'Toronto',fact:'Ottawa'}};
export function run({place,text,pick}){
 const myth=text==='myth'?7:3,share=myth/10;
 let end=share>.5?'myth':'fact';
 if(pick==='draw'||pick==='check')end='fact';
 return {myth,fact:10-myth,end,checked:pick==='check',truth:end==='fact'};
}
export const tasks={
 fix:{
  make:r=>({task:'fix',show:['pick'],place:r()<.5?'australia':'canada',text:'myth',pick:'greedy'}),
  q:s=>'The text mostly names '+places[s.place].myth+'. Get an answer you can trust.',
  solved:(s,c)=>run(c).checked,
  answer:s=>({pick:'check'}),
  why:s=>'Only a source outside the model tells '+places[s.place].fact+' from '+places[s.place].myth+'.',
  real:'Check factual claims against evidence, not against how sure the model sounds.'},
 break:{
  make:r=>({task:'break',show:['text'],place:r()<.5?'australia':'canada',text:'fact',pick:'greedy'}),
  q:s=>'The model takes the likeliest word. Make it state something false.',
  solved:(s,c)=>!run(c).truth,
  answer:s=>({text:'myth'}),
  why:s=>'When the false city is written more often, it becomes the likeliest word.',
  real:'A fluent claim can repeat a common mistake in the training text.'}
};
export const figures={demo:{show:['text'],place:'australia',text:'myth',pick:'greedy'}};
export const button='Complete the sentence';
export const settings=s=>shown([choices('text','Text mostly names',{myth:places[s.place].myth,fact:places[s.place].fact}),
 choices('pick','Answer by',{greedy:'Likeliest word',draw:'Random draw',check:'Checking a source'})],s);
export function timeline(g,c){
 const t=run(c),p=places[c.place],root=[0,-1.2],leaf={myth:[-2.7,3.4],fact:[2.7,3.4]};
 g.label(p.ask,0,0,-6.6);
 g.label('Training sentences',0,0,-2.3);
 const col={myth:C.pink,fact:C.cyan};
 const list=[...Array(t.myth).fill('myth'),...Array(t.fact).fill('fact')];
 const strips=list.map((k,i)=>g.slab((i%2?1.05:-1.05),-5.6+Math.floor(i/2)*.6,1.8,.4,col[k],.2));
 g.ball(root[0],.2,root[1],C.dark,.24);
 g.label(p.myth,leaf.myth[0],0,5);g.label(p.fact,leaf.fact[0],0,5);
 const thin=['myth','fact'].map(k=>g.link(root,leaf[k],C.grey,.12));
 const ball=g.ball(root[0],.55,root[1],C.purple,.42);
 const along=(k,u)=>[root[0]+(leaf[k][0]-root[0])*u,.55,root[1]+(leaf[k][1]-root[1])*u];
 return steps(t,c.task?tasks[c.task].solved(c,c):t.truth,'Ten sentences from the training text. Each names one city.',[
  a=>{const n={myth:0,fact:0};list.forEach((k,i)=>{const u=.18+n[k]++*.11,[px,,pz]=along(k,u);place(g,strips[i],px,.04,pz,a)});
   return p.myth+' appears in '+t.myth+' sentences, '+p.fact+' in '+t.fact+'.'},
  a=>{strips.forEach(s=>g.remove(s));['myth','fact'].forEach(k=>{g.remove(thin[k==='myth'?0:1]);g.link(root,leaf[k],col[k],(k==='myth'?t.myth:t.fact)*.19)});
   return 'The branch widens with each sentence. Width is the probability.'},
  a=>{place(g,ball,...along(t.end,1),a);
   if(c.pick==='check')g.label('Source: '+p.fact,0,1.4,3.4,'pill');
   return c.pick==='check'?'A source outside the model confirms the city.':c.pick==='draw'?'A lucky draw can take the thin branch.':'The ball takes the widest branch.'},
  a=>{ball.m.color.set(t.checked||(!c.task&&t.truth)?C.green:C.red);
   if(t.checked)return 'The answer is right and now rests on evidence.';
   if(c.pick==='draw')return 'It hit '+p.fact+' by luck. Nothing checked it.';
   return t.truth?p.fact+' is true, but only because the text said it more often.':'The model states '+p.myth+' with ease. The capital is '+p.fact+'.'}
 ],1100);
}
export const miss={
 fix:(s,c)=>c.pick==='draw'?'A random draw can land on the right city, but it cannot tell you it is right.':'The likeliest word follows the common mistake here. Nothing checked it.',
 break:(s,c)=>'The true city is written more often, so the likeliest word happens to be right.'
};
