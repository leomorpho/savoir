// Many rules on old prices, a reserved box of data, and the date a fact became known.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,numbers,toggle,place} from '../../../../cards/steps.js';
import {padlock,flag,page} from '../../../../cards/parts.js';
import {rng} from '../../../../cards/rng.js';
import {pick} from '../../kit.js';
const scores=(n,seed)=>{const r=rng(seed);return Array.from({length:n},()=>r()-.5+r()-.5)};   // pure noise around zero
export function search({tried=1}){
 const old=scores(tried,11),best=tried===1?.05:Math.max(...old);
 return {old,best,fresh:.02};
}
export function honest({touch=true,report=false}){return {independent:!touch,counted:report,ok:!touch&&report}}
export function trade({late=false,costs=false,gain=8,fee=3}){
 const seen=late?gain-4:gain,net=seen-(costs?fee:0);
 return {knowable:late,net,ok:late&&costs};
}
export const tasks={
 honest:{
  make:r=>({task:'honest',...pick(r,[{touch:true,report:false},{touch:false,report:false},{touch:true,report:true}]),show:['touch','report']}),
  q:()=>'You have one winning rule and a box of reserved data. Make its test worth believing.',
  solved:(s,c)=>honest(c).ok,
  answer:()=>({touch:false,report:true}),
  why:()=>'Leave the reserved data out of all tuning, and say how many rules were tried so the winner can be judged against them.',
  real:'Even a careful test cannot promise what comes next.'},
 known:{
  make:r=>({task:'known',gain:pick(r,[8,9]),fee:pick(r,[2,3]),late:false,costs:false,show:['late','costs']}),
  q:()=>'A rule buys on a year’s profit. Make the simulation something a real buyer could have done.',
  solved:(s,c)=>trade(c).ok,
  answer:()=>({late:true,costs:true}),
  why:()=>'A buyer can only act once the profit is published, and pays to trade. Both shrink the record.',
  real:'Data need the date they became known, not only the period they describe.'},
};
export const miss={
 honest:(s,c)=>c.touch?'The rule was changed after each look at the reserved data, so that data helped build it and can no longer judge it.'
  :'The reserved data stayed clean, but only the winner is shown. Nobody can tell how many failures it was picked from.',
 known:(s,c)=>!c.late?'The rule bought before the profit was published, using a fact no buyer had at that date.'
  :'The date is right, but trading costs were left out, so the record is still better than a buyer could have had.',
};
export const figures={search:{tried:1,show:['tried']}};
export const button='Run the test';
export const settings=s=>shown([
 numbers('tried','Rules tried',[1,20,200]),
 choices('touch','Reserved data',{true:'Used to tune',false:'Left sealed'}).map((v,i)=>i===2?v.map(([k,t])=>[k==='true',t]):v),
 toggle('report','Report','Winner only','All tries'),
 toggle('late','Buy date','Year end','After published'),
 toggle('costs','Trading costs','Ignored','Charged'),
],s);
function cloud(g,c){
 const {old,best}=search(c),r=rng(3),n=Math.min(c.tried,60);
 g.slab(-2.4,0,4.2,3,C.mist,.08);g.slab(2.9,0,3.2,3,C.mint,.08);
 g.label('Old prices',-2.4,0,2.4);g.label('Fresh prices',2.9,0,2.4);
 const Y=v=>1.6+v*2.2;
 const dots=old.slice(0,n).map((v,i)=>g.ball(-4+r()*3.2,Y(i?v:c.tried===1?best:best),-.8+r()*1.6,C.steel,.17));
 const tag=g.label('',0,0,4.1,'num none');
 const zero=g.group(0,Y(0),.2);g.box(zero,9.6,.05,.05,.01,g.mat(C.mute),.2,0,0);
 let top;
 const events=[
  a=>{if(a)dots.forEach(d=>g.hop(d));return c.tried+(c.tried>1?' rules are tried on old prices. All of them are luck.':' rule is tried. It is luck.')},
  a=>{dots[0].visible=false;top=g.ball(-2.4,Y(best),.2,C.gold,.34);if(a)g.hop(top);tag.set(best>.5?'Looks superb':'Looks ordinary','num');return c.tried>1?'The luckiest one is picked and shown.':'There is nothing to choose from.'},
  a=>{if(a)g.move(top,[2.9,Y(.02),.2],800,1);else top.position.set(2.9,Y(.02),.2);return 'On fresh prices it falls back to where luck averages.'},
 ];
 return steps({best},true,'Height is how well a rule did. The line means no edge.',events,1100);
}
function box(g,c){
 const r=honest(c);
 g.slab(2.6,0,3.6,3,C.wood,.6);g.label('Reserved data',2.6,0,2.4);
 const lock=padlock(g,2.6,.6,0,C.lilac),rule=page(g,-2.8,.8,0);g.label('Your rule',-2.8,0,2.4);
 const many=g.label('',-2.8,2.9,0,'pill none');
 const events=[
  a=>{if(!c.touch)return 'The rule is fixed before the box is opened.';
   lock.visible=false;for(let i=0;i<3;i++){const p=page(g,-1.2+i*.65,.7,-.4,C.gold);if(a)g.hop(p)}return 'The rule is tried, fails, and is changed again and again.'},
  a=>{if(a)g.move(rule,[c.touch?2.6:.4,.8,.7],700,1);else rule.position.set(c.touch?2.6:.4,.8,.7);lock.visible=false;
   return c.touch?'By now it fits the quirks of that very data.':'One clean test on data that never shaped it.'},
  ()=>{many.set(c.report?'1 of 200':'1 winner','pill '+(c.report?'blue':''));return r.ok?'The result is judged against every try, on untouched data.':c.touch?'The data shaped the rule, so passing proves little.':'Nobody knows how many rules failed before this one.'},
 ];
 return steps(r,c.task?tasks.honest.solved(c,c):r.ok,'A winner on old prices now meets a box of newer data.',events,1100);
}
function dates(g,c){
 const r=trade(c);
 g.link([-4.6,-1],[4.6,-1],C.steel,.3);
 flag(g,-2,-1.6,C.steel);g.label('Year ends',-2,0,-.2);flag(g,2,-1.6,C.blue);g.label('Published',2,0,-.2);
 const coin=g.disc(-4.4,.1,-1,.4,.2,C.gold);
 const base=g.slab(0,2.6,2.4,1.6,C.floor,.08);
 const h=v=>Math.max(.05,v*.28),gainBar=g.group(0,.08,2.6);g.box(gainBar,1.1,h(c.gain),.9,.04,g.mat(C.green),0,h(c.gain)/2,0);gainBar.visible=false;
 const tag=g.label('',0,0,4.6,'num none');
 const events=[
  a=>{const x=c.late?2:-2;if(a)g.move(coin,[x,.1,-1],700,1);else coin.position.set(x,.1,-1);return c.late?'It buys after the profit is published.':'It buys at year end, using a profit nobody had yet.'},
  a=>{gainBar.visible=true;gainBar.scale.y=h(c.late?c.gain-4:c.gain)/h(c.gain);if(a)g.hop(gainBar);return c.late?'Part of the jump has already happened, so the gain is smaller.':'The simulation collects the whole jump.'},
  a=>{if(c.costs){gainBar.scale.y=h(r.net)/h(c.gain);const o=g.disc(1.9,.1,2.6,.35,.18,C.red);if(a)g.hop(o)}return c.costs?'Each trade costs money, which comes off the gain.':'Trading is treated as free.'},
  ()=>{tag.set(r.ok?'Could happen':'Too good','num');return r.ok?'A smaller record, but one a real buyer could have had.':'No real buyer could have earned this record.'},
 ];
 return steps(r,c.task?tasks.known.solved(c,c):r.ok,'A rule buys on profit. Watch when it buys and what it keeps.',events,1100);
}
export const timeline=(g,c)=>c.task==='honest'?box(g,c):c.task==='known'?dates(g,c):cloud(g,c);
