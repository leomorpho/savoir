// Which hour gets a sale whose receipt arrives after the hour is over.
// rule: 'arrive' counts a receipt in the hour it reaches the report. 'drop' and 'fix' count it by the time printed on it:
// for an hour that is already published, 'drop' throws it away and 'fix' publishes a new total in place of the old one.
// The 10 o'clock hour truly has 3 sales and the 11 o'clock hour 1.
import {C} from '../../../../cards/stage.js';
export function count(c){
 const ten=c.rule==='fix'?3:2,eleven=c.rule==='arrive'?2:1;
 return {ten,eleven,fine:ten===3&&eleven===1};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const SALES={coat:{thing:'coat',sold:'10:58',back:'11:04'},boots:{thing:'pair of boots',sold:'10:55',back:'11:20'},lamp:{thing:'lamp',sold:'10:40',back:'11:10'}};
const told=s=>'A '+SALES[s.sale].thing+' is sold at '+SALES[s.sale].sold+'. The shop’s line is down, so the receipt arrives at '+SALES[s.sale].back+'.';
export const tasks={
 fix:{
  make(r){return {task:'fix',sale:pick(r,Object.keys(SALES)),rule:pick(r,['arrive','drop']),show:['rule']}},
  q:s=>told(s)+' The 10 o’clock total was published at 11:00. Choose the rule, so that both hours end up true.',
  solved:(s,c)=>count(c).fine,
  answer:()=>({rule:'fix'}),
  why:()=>'With <kbd>Rule</kbd> at <kbd>Replace</kbd>, the sale counts in the hour it happened, and a new total of 3 takes the place of the old 2.',
  real:'Stream jobs group by event time and either update results for late records or set them aside on purpose.'},
 break:{
  make(r){const aim=pick(r,['inflate','short']);return {task:'break',aim,sale:pick(r,Object.keys(SALES)),rule:'fix',show:['rule']}},
  q:s=>told(s)+(s.aim==='inflate'?' Choose a rule that shows a sale at 11 o’clock that did not happen then.'
   :' Choose a rule that keeps 11 o’clock true and still loses a sale.'),
  solved:(s,c)=>s.aim==='inflate'?count(c).eleven>1:count(c).eleven===1&&count(c).ten<3,
  answer:s=>({rule:s.aim==='inflate'?'arrive':'drop'}),
  why:s=>s.aim==='inflate'?'With <kbd>Rule</kbd> at <kbd>Arrival</kbd>, the receipt counts in the hour it turned up, so 11 o’clock gains a sale from 10.'
   :'With <kbd>Rule</kbd> at <kbd>Drop</kbd>, the receipt belongs to 10 o’clock, which is out, so it is thrown away.',
  real:'A late record needs a rule: correct the published result, or set it aside knowingly.'},
};
export const figures={clocks:{sale:'coat',rule:'arrive',show:['rule']}};
export const button='Close the hour';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {page,clock,cross} from '../../../../cards/parts.js';
export const settings=s=>shown([choices('rule','Rule',{arrive:'Arrival',drop:'Drop',fix:'Replace'})],s);

// Back: one tray for each hour. Front: the shop whose line is down. A runner brings its receipt later.
export function timeline(g,c){
 const r=count(c),s=SALES[c.sale||'coat'],L=-2.3,R=2.3,TRAY=-4,SHOP=3.6;
 const slip=(x,y,z,col)=>page(g,x,y,z,col,{w:.7,h:.95,ink:C.dark});
 for(const x of [L,R])g.slab(x,TRAY,3,1.5,C.pale,.34);
 const ten=g.label('10 o’clock: ?',L,2.6,TRAY),eleven=g.label('11 o’clock: ?',R,2.6,TRAY);
 const spot=(x,i)=>[x-.85+i*.85,.82,TRAY];
 [0,1].forEach(i=>slip(...spot(L,i),C.white));
 g.slab(L,SHOP,2.8,1.2,C.wood,.6);
 g.person(L-.3,SHOP+1.7,C.purple);
 g.label('Shop, line down',L,0,SHOP+3.6);
 const time=clock(g,2.6,SHOP,{r:.85}),now=g.label('10:50',2.6,0,SHOP+1.7);
 let receipt;
 const task=tasks[c.task];
 return steps(r,task?task.solved(c,c):r.fine,'A shop’s line is down during a sale. Watch which hour gets it.',[
  a=>{
   if(a)time.turn(700);now.set('11:00');
   receipt=slip(L,1.08,SHOP,C.gold);if(a)g.hop(receipt);
   const s2=slip(R,1.08,SHOP,C.white);place(g,s2,...spot(R,0),a);
   ten.set('10 o’clock: 2');
   return 'Sold at '+s.sold+', but stuck in the shop. At 11:00, 10 o’clock is published.';
  },
  a=>{
   if(a)time.turn(600);now.set(s.back);
   const late=c.rule==='arrive';
   const runner=g.person(L+1.5,SHOP+.4,C.blue);
   place(g,runner,late?R+1.9:L-1.9,0,TRAY+.5,a);
   place(g,receipt,...spot(late?R:L,late?1:2),a);
   return late?'It arrives at '+s.back+', so it goes to 11 o’clock.':'It arrives at '+s.back+', marked '+s.sold+', so it belongs to 10 o’clock.';
  },
  a=>{
   eleven.set('11 o’clock: '+r.eleven);ten.set('10 o’clock: '+r.ten);
   if(c.rule==='arrive'){receipt.m.color.set(C.red);if(a)g.shake(receipt);return 'Both hours are wrong: arrival is not the time of sale.'}
   if(c.rule==='drop'){place(g,receipt,L+.3,.5,-.6,a);receipt.m.color.set(C.red);cross(g,L+.3,1.6,-.6,1.1);return '10 o’clock is already out, so it is dropped. One sale is missing.'}
   receipt.m.color.set(C.green);
   return 'A new total replaces the old one. Both hours are true.';
  },
 ],1600);
}
export const miss={
 fix:(s,c)=>({arrive:'Counting by arrival files the receipt under the hour it turned up. The sale happened in the 10 o’clock hour, which stays one short.',
  drop:'The receipt was counted by sale time and then thrown away as late, so the 10 o’clock total stayed one sale short.'})[c.rule]||'',
 break:(s,c)=>s.aim==='inflate'
  ?'The receipt was counted by the time printed on it, so it stayed out of the 11 o’clock hour.'
  :c.rule==='arrive'?'11 o’clock is not true with this rule, because it gains the late sale. The question asks to keep it true.':'No sale was lost: the new total replaced the old one with all 3 sales.',
};
