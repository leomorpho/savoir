// Four people visit a page. What the page keeps decides which questions it can answer later.
// 'list' keeps one card per person. 'sketch' keeps six lamps: each person always lights the same one. 'tally' adds one coin per visit.
// again: the first person comes back. ask: 'people' (how many different), 'who', 'visits' (how many visits), or 'both' in the lesson.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {page,cross} from '../../../../cards/parts.js';
export const LAMPS=6,LAMP_OF=[0,3,1,3];   // the second and the fourth person happen to share a lamp
export function summary({keeps,again}){
 const visits=again?5:4;
 if(keeps==='list')return {visits,size:4,people:4,who:true,grows:true};
 if(keeps==='tally')return {visits,size:1,people:visits,who:false,grows:false};
 const lit=new Set(LAMP_OF).size;
 return {visits,lit,size:LAMPS,people:Math.round(-LAMPS*Math.log(1-lit/LAMPS)),who:false,grows:false};
}
export function good(c){
 const r=summary(c);
 if(c.ask==='who')return r.who;
 if(c.ask==='visits')return c.keeps==='tally';
 return r.people===4&&!r.grows;
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const NEED={
 people:'The page shows roughly how many different people came. Millions may come, and memory is limited.',
 who:'Later, somebody must be able to see which visitors came to the page.',
 visits:'The page shows how many visits it had, counting repeat visits. Millions may come, and memory is limited.'};
export const tasks={
 fix:{
  make(r){const ask=pick(r,['people','who','visits']),right={people:'sketch',who:'list',visits:'tally'}[ask];
   return {task:'fix',ask,again:true,keeps:pick(r,['list','sketch','tally'].filter(k=>k!==right)),show:['keeps']}},
  q:s=>NEED[s.ask]+' What should the page keep?',
  solved:(s,c)=>good(c),
  answer:s=>({keeps:{people:'sketch',who:'list',visits:'tally'}[s.ask]}),
  why:s=>s.ask==='people'?'<kbd>A sketch</kbd> stays six lamps however many come, and a repeat visitor lights the same lamp again. The number is an estimate.'
   :s.ask==='who'?'Only <kbd>Every ID</kbd> still knows who came. The sketch and the tally threw that away, and it cannot be rebuilt.'
   :'<kbd>A tally</kbd> adds one for each visit and never grows. The list and the sketch ignore a repeat visit.',
  real:'Choose what to keep from the questions you must answer. What was never stored cannot be recovered later.'},
 break:{
  make(r){const want=r()<.5?'high':'grow';return {task:'break',want,keeps:'sketch',again:false,ask:'people',show:['keeps','again']}},
  q:s=>s.want==='high'?'The page wants the number of different people. Make it report too many.':'The page wants the number of different people. Make its memory grow with every new person.',
  solved:(s,c)=>s.want==='high'?summary(c).people>4:summary(c).grows,
  answer:s=>s.want==='high'?{keeps:'tally',again:true}:{keeps:'list'},
  why:s=>s.want==='high'?'<kbd>A tally</kbd> counts visits, not people. When the first person comes back, it says five although four people came.'
   :'With <kbd>Every ID</kbd>, each new person adds a card. The count is exact, and the memory has no limit.',
  real:'A counter, a distinct-count sketch and a full list answer different questions, at different costs.'},
};
export const figures={kept:{keeps:'sketch',again:true,ask:'both',show:['keeps']}};
export const button='Let visitors in';
export const settings=s=>shown([
 choices('keeps','The page keeps',{list:'Every ID',sketch:'A sketch',tally:'A tally'}),
 ['again','First visitor returns',[[false,'No'],[true,'Yes']]]
],s);
export function timeline(g,c){
 const r=summary(c),X=[-3.3,-1.1,1.1,3.3],COL=[C.cyan,C.purple,C.pink,C.brown],Z=-2.4,FRONT=3.4;
 g.label('Kept by the page',0,0,-6.3);
 g.label('Visitors',0,0,6.5);
 g.slab(0,Z,8.2,3.2,C.mist,.14);
 const people=X.map((x,i)=>g.person(x,4.8,COL[i]));
 const lamps=c.keeps==='sketch'?Array.from({length:LAMPS},(_,i)=>g.disc(-3.25+i*1.3,.14,Z,.5,.3,C.steel)):[];
 const cards=[],flying=[];let coins=0;
 // the coloured ball shows who lit which lamp; the lamp keeps no colour
 const clear=()=>flying.splice(0).forEach(o=>g.remove(o));
 const visit=(i,a)=>{
  place(g,people[i],X[i],0,FRONT-1.6,a);
  if(c.keeps==='list'){
   if(cards[i]){if(a)g.hop(cards[i]);return}
   cards[i]=page(g,X[i],1.6,FRONT-1.6,COL[i],{w:1.2,h:1.4,ink:C.dark});
   place(g,cards[i],X[i],.85,Z,a);
  }else if(c.keeps==='sketch'){
   const lamp=lamps[LAMP_OF[i]],b=g.ball(X[i],2.2,FRONT-1.6,COL[i],.28);
   place(g,b,lamp.position.x,.7,Z,a);
   lamp.m.color.set(C.blue);
   flying.push(b);
  }else{
   const coin=g.disc(X[i],2.2,FRONT-1.6,.9,.3,C.blue);
   place(g,coin,0,.16+coins++*.4,Z,a);
  }
 };
 const lesson=c.ask==='both';
 const task=tasks[c.task],ok=task?task.solved(c,c):r.who;
 const first={list:'Watch what stays behind: the page keeps one card for each new visitor.',
  sketch:'Watch what stays behind: each visitor lights one of six lamps, always the same one.',
  tally:'Watch what stays behind: the page adds one coin for each visit.'}[c.keeps];
 const events=[
  a=>{visit(0,a);visit(1,a);return c.keeps==='list'?'Two visitors come, and two cards are stored.':c.keeps==='sketch'?'Two visitors come and light two lamps.':'Two visitors come: two coins.'},
  a=>{visit(2,a);visit(3,a);return c.keeps==='list'?'Two more come. The list grows to four cards.':c.keeps==='sketch'?'Two more come. The last one lands on a lamp that is already lit.':'Two more come: four coins.'},
  a=>{
   if(!c.again)return 'Nobody comes back.';
   people[0].position.set(X[0],0,4.8);visit(0,a);
   return 'The first visitor comes back. '+(c.keeps==='list'?'Their card is already there.':c.keeps==='sketch'?'The same lamp stays lit.':'A fifth coin is added.');
  },
 ];
 const count=()=>c.keeps==='list'?'The list says 4 people, which is exact. It grows with every new one.'
  :c.keeps==='sketch'?'From 3 lit lamps the sketch estimates about '+r.people+' people, in the same six lamps.'
  :'The tally says '+r.people+'. '+(r.people>4?'But only four people came.':'It is right only because nobody came back.');
 const who=()=>{
  if(r.who){people.forEach(p=>p.m.color.set(C.green));cards.forEach(o=>g.hop(o));return 'Who came? The four cards say exactly who.'}
  people.forEach(p=>p.m.color.set(C.red));cross(g,0,.9,Z+.6,3);
  return 'Who came? '+(c.keeps==='sketch'?'Lit lamps carry no names.':'Coins carry no names.')+' That was never kept.';
 };
 if(lesson)events.push(a=>{if(a)lamps.forEach(o=>g.hop(o));return count()},who);
 else events.push(c.ask==='who'?who:c.ask==='visits'?a=>{
  const right=c.keeps==='tally';people.forEach(p=>p.m.color.set(right?C.green:C.red));
  return right?'The tally says '+r.visits+' visits, which is right, and it is still one number.':'There were '+r.visits+' visits. The '+(c.keeps==='list'?'list':'sketch')+' ignored the repeat and cannot say that.';
 }:()=>{
  people.forEach(p=>p.m.color.set(good(c)?C.green:r.people===4?C.gold:C.red));
  return count();
 });
 return steps(r,ok,first,events.map(f=>a=>{clear();return f(a)}),1400);
}
export const miss={
 fix:(s,c)=>{
  if(c.ask==='who')return c.keeps==='sketch'?'The sketch only remembers which lamps are lit. Many people share a lamp, so it cannot name anybody.'
   :'The tally is one growing number. It never stored who the visits came from.';
  if(c.ask==='people')return c.keeps==='list'?'The list is exact, but it stores a card for every new person, and memory here is limited.'
   :'The tally counts visits, so the person who came back was counted twice. That is not the number of people.';
  return c.keeps==='list'?'The list keeps each person once, so the repeat visit is lost. It also grows with every new person.'
   :'A sketch ignores repeats on purpose: the same person lights the same lamp. It cannot count visits.';
 },
 break:(s,c)=>{
  if(s.want==='grow')return c.keeps==='sketch'?'The sketch always has six lamps, however many people come. Its memory did not grow.'
   :'The tally is a single number, however many people come. Its memory did not grow.';
  return c.keeps==='list'?'The list keeps each person once, so it reported exactly four people.'
   :c.keeps==='sketch'?'A repeat visitor lights the same lamp again, so the sketch estimate stayed about four.'
   :'Nobody came back, so there were four visits by four people and the tally said four.';
 },
};
