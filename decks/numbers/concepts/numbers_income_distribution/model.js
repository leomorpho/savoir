// A hill of households on two kinds of ruler, then the same cash added to two incomes.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,toggle} from '../../../../cards/steps.js';
const pick=(r,a)=>a[Math.floor(r()*a.length)];
// Illustrative households in six groups. Equal amounts squeeze most of them into the first group.
export const hill=({doubling})=>doubling?[2,5,8,7,4,2]:[22,4,1,0,0,1];
export function gain({who,extra,low}){
 const before=who?low*8:low,add=[1,2,8,16][extra],after=before+add;
 return {before,add,after,doubled:after===before*2};
}
export const tasks={
 ruler:{
  make(r){const want=pick(r,['hump','pile']);return {task:'ruler',want,doubling:want==='pile',show:['doubling']}},
  q:s=>s.want==='hump'?'Spread the households so that the many in the middle can be seen.':'Use the ruler on which most households are squashed into one end.',
  solved:(s,c)=>c.doubling===(c.want==='hump'),
  answer:s=>({doubling:s.want==='hump'}),
  why:s=>s.want==='hump'?'Equal steps that double the income spread low incomes apart and show one broad hump.':'Steps of equal amounts squeeze all the low and middle incomes together.',
  real:'A log scale shows proportional change and keeps low incomes visible.'},
 gain:{
  make(r){const low=pick(r,[1,2]),target=pick(r,[0,1]);return {task:'gain',low,target,who:1-target,extra:target?0:3,show:['who','extra']}},
  q:s=>'Two households earn '+s.low+' and '+s.low*8+'. Give one gain that doubles the '+(s.target?'richer':'poorer')+' household’s income.',
  solved:(s,c)=>c.who===c.target&&gain(c).doubled,
  answer:s=>({who:s.target,extra:[1,2,8,16].indexOf(s.target?s.low*8:s.low)}),
  why:s=>'A gain doubles an income only when it is as large as that income: here '+(s.target?s.low*8:s.low)+'.',
  real:'The same amount is a larger share of a lower income.'},
};
export const figures={
 ruler:{doubling:false,show:['doubling']},
 gain:{low:1,who:0,extra:0,show:['who']},
};
export const button='Place the households';
export const settings=s=>shown([
 toggle('doubling','Ruler','Equal amounts','Doublings'),
 options('who','Gain goes to',['Poorer','Richer']),
 options('extra','Extra money',['1','2','8','16']),
],s);
export function timeline(g,c){return c.doubling!=null?ruler(g,c):cash(g,c)}
function ruler(g,c){
 const h=hill(c),ok=c.task?tasks[c.task].solved(c,c):c.doubling;
 g.slab(0,0,10.4,2,C.floor,.1);
 const bars=h.map((n,i)=>{const o=g.group(-4.25+i*1.7,.1,0);g.box(o,1.4,1,1.2,.05,g.mat(C.blue),0,.5,0);o.scale.y=.01;o.visible=false;return o});
 const names=c.doubling?['1','2','4','8','16','32']:['0–6','12','18','24','30','36'];
 names.forEach((t,i)=>g.label(t,-4.25+i*1.7,0,2.2,'num'));
 g.label('Income',0,0,3.9);
 const note=g.label('',1.5,0,-4.4);
 const draw=(a,to)=>bars.forEach((o,i)=>{o.visible=h[i]>0&&i<to;const y=Math.max(.01,h[i]*(c.doubling?.5:.2));if(a&&o.visible)g.tween(500,q=>o.scale.y=Math.max(.01,y*q));else o.scale.y=y});
 return steps(h,ok,'The columns count households by income. Watch where they stand.',[
  a=>{draw(a,3);return 'The lower incomes are placed first.'},
  a=>{draw(false,6);if(a)bars.slice(3).forEach(o=>g.hop(o));return 'Then the higher incomes.'},
  ()=>{note.set(c.doubling?'One broad hump':'A squashed spike',c.doubling?'green':'bad');return c.doubling?'Many households sit in the middle of one wide hump.':'Most households crowd one column, and the middle is hidden.'},
 ],950);
}
function cash(g,c){
 const r=gain(c),H=v=>.15+v*.13;
 const col=(x,v,colour)=>{g.slab(x,0,2.6,2,C.mist,.1);const o=g.group(x,.1,0);g.box(o,1.3,1,1.2,.05,g.mat(colour),0,.5,0);o.scale.y=H(v);return o};
 const poor=col(-2.8,c.low,C.cyan),rich=col(2.8,c.low*8,C.purple);
 const tags=[g.label('Poorer '+c.low,-2.8,0,2.6),g.label('Richer '+c.low*8,2.8,0,2.6)];
 const x=c.who?2.8:-2.8,coin=g.disc(0,.1,2.4,.55,.25,C.gold);
 const note=g.label('',0,0,4.6);
 return steps(r,c.task?tasks[c.task].solved(c,c):r.doubled,'A cash gain of '+r.add+' is about to reach one household.',[
  a=>{const to=[x,3.6,0];if(a)g.move(coin,to,600,1);else coin.position.set(...to);return 'The gain goes to the '+(c.who?'richer':'poorer')+' household.'},
  a=>{coin.visible=false;const o=c.who?rich:poor,from=H(r.before),top=H(r.after);if(a)g.tween(550,q=>o.scale.y=from+(top-from)*q);else o.scale.y=top;
   tags[c.who?1:0].set((c.who?'Richer ':'Poorer ')+r.after,'blue');return 'That income goes from '+r.before+' to '+r.after+'.'},
  ()=>{note.set(r.doubled?'Doubled':r.after>r.before*2?'More than doubled':'Less than doubled',r.doubled?'green':'');return r.doubled?'The income has doubled, one full step on the ruler.':'The same gain means a different share of each income.'},
 ],950);
}
export const miss={
 ruler:(s,c)=>c.doubling?'Equal doublings spread the households into a broad hump, so they are not squashed.':'Equal amounts squeeze most households into one column, which hides the middle.',
 gain:(s,c)=>c.who!==c.target?'The gain went to the other household. The question names which income to double.':'An income of '+gain(c).before+' plus '+gain(c).add+' makes '+gain(c).after+', which is not exactly double.',
};
