// The same yearly returns in two orders, with money taken out at the end of each year. Pure rules, then the rows.
import {C} from '../../../../cards/stage.js';
import {shown} from '../../../../cards/steps.js';
import {pick,money,run} from '../../kit.js';
const START=100,YEARS=4;
export const returns=(loss,early)=>early?[-loss,15,15,15]:[15,15,15,-loss];
// take: money removed each year. reserve: one year of spending kept aside as cash and spent first. trim: after a losing year, take half.
export function path({loss,early,take,reserve=false,trim=false}){
 let cash=reserve?take:0,invested=START-cash,spent=0;
 const values=[START];
 returns(loss,early).forEach(r=>{
  invested*=1+r/100;
  const want=trim&&r<0?take/2:take;
  const fromCash=Math.min(cash,want);cash-=fromCash;
  const fromInvested=Math.min(invested,want-fromCash);invested-=fromInvested;
  spent+=fromCash+fromInvested;
  values.push(invested+cash);
 });
 return {values,end:values[YEARS],spent};
}
export function sim(c){
 const a=path({...c,early:true}),b=path({...c,early:false});
 return {early:a,late:b,gap:b.end-a.end};
}
const gapAt=(loss,take)=>sim({loss,take}).gap;
// Each survive round asks for a different balance of money left and money spent, so a different change answers it.
const GOALS=[{left:60,spend:40,reserve:true,trim:false},{left:62,spend:35,reserve:false,trim:true},{left:66,spend:35,reserve:true,trim:true}];
export const tasks={
 same:{
  make:r=>{const loss=pick(r,[30,40]),target=pick(r,[0,5,10]);return {task:'same',loss,gap:Math.round(gapAt(loss,target)),take:target===10?0:10,show:['take']}},
  q:s=>'Two savers get the same four returns, one with a '+s.loss+'% loss first and one with it last. '+(s.gap?'Find the yearly spending that leaves loss first about $'+s.gap+' behind.':'Make them finish equal.'),
  solved:(s,c)=>Math.abs(gapAt(c.loss,c.take)-c.gap)<1,
  answer:s=>({take:[0,5,10].find(take=>Math.abs(gapAt(s.loss,take)-s.gap)<1)}),
  why:()=>'Without withdrawals the same factors give the same result in any order. The more money leaves between returns, the wider the gap.',
  real:'The same holds for money paid in: cash flows make the order of returns matter.'},
 survive:{
  make:r=>({task:'survive',loss:30,goal:pick(r,[0,1,2]),early:true,take:10,reserve:false,trim:false,show:['reserve','trim']}),
  q:s=>'A 30% loss comes in the first year and the saver takes $10 a year. Finish with at least $'+GOALS[s.goal].left+' and still spend at least $'+GOALS[s.goal].spend+' over four years. The cash reserve here earns nothing.',
  goals:[
   {t:'finishes with enough left',ok:c=>path(c).end>=GOALS[c.goal].left},
   {t:'spends enough over four years',ok:c=>path(c).spent>=GOALS[c.goal].spend}],
  solved:(s,c)=>tasks.survive.goals.every(g=>g.ok(c)),
  answer:s=>({reserve:GOALS[s.goal].reserve,trim:GOALS[s.goal].trim}),
  why:()=>'Both avoid selling as much after the loss. A reserve keeps spending whole, while spending less leaves more money but buys less.',
  real:'A reserve is finite, and what it earns matters. It helps only for a while and belongs inside the whole spending plan.'},
};
export const figures={
 order:{loss:30,take:10,show:['take']},
};
export const button='Run both orders';
export const settings=s=>shown([
 ['take','Yearly spending',[[0,'$0'],[5,'$5'],[10,'$10']]],
 ['reserve','Cash reserve',[[false,'None'],[true,'One year']]],
 ['trim','After a loss',[[false,'Spend same'],[true,'Spend half']]],
],s);
export function timeline(g,c){
 const two=c.task!=='survive',task=tasks[c.task];
 const a=path({...c,early:true}),b=two?path({...c,early:false}):path({...c,early:true,reserve:false,trim:false});
 const cols=(p,colour)=>p.values.map(v=>({parts:[[v,colour]],text:money(v)}));
 const panels=two
  ?[{title:'Loss first',cols:cols(a,C.blue)},{title:'Loss last',cols:cols(b,C.purple)}]
  :[{title:'Your plan',cols:cols(a,C.blue)},{title:'Plain spending',cols:cols(b,C.mute)}];
 const max=Math.max(...a.values,...b.values,100);
 const r=returns(c.loss,true);
 const captions=r.map((x,i)=>two
  ?'Year '+(i+1)+': left '+(x<0?'−':'+')+Math.abs(x)+'%, right '+(returns(c.loss,false)[i]<0?'−':'+')+Math.abs(returns(c.loss,false)[i])+'%. Then $'+c.take+' leaves.'
  :'Year '+(i+1)+': '+(x<0?'a loss of ':'a gain of ')+Math.abs(x)+'%, then the saver spends.');
 const ok=task?task.solved(c,c):Math.abs(b.end-a.end)<.5;
 const verdict=two
  ?(Math.abs(b.end-a.end)<.5?'Both end at '+money(a.end)+'. With nothing taken out, order did not matter.':'Loss first ends at '+money(a.end)+', loss last at '+money(b.end)+'. Early losses left less to recover.')
  :'You end with '+money(a.end)+' after spending '+money(a.spent)+'. Plain spending ends with '+money(b.end)+'.';
 return run(g,{panels,max,first:two?'The same returns, in opposite order. Guess if both rows end alike.':'The loss comes first. Watch what your choices leave.',captions,verdict,ok,result:{a,b}});
}
