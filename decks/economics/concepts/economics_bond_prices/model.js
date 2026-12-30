// A bond's payments, each worth less today the further off it is and the higher the going rate. Pure rules, then the columns.
import {C} from '../../../../cards/stage.js';
import {shown} from '../../../../cards/steps.js';
import {pick,money,run} from '../../kit.js';
const FACE=100;
// coupon: paid every year, on $100 repaid at the end. rate: what new bonds pay, in percent.
export function sim({coupon=4,rate,years}){
 const pays=Array.from({length:years},(_,i)=>{
  const paid=coupon+(i===years-1?FACE:0);
  return {paid,now:paid/(1+rate/100)**(i+1)};
 });
 const price=pays.reduce((s,p)=>s+p.now,0);
 return {pays,price,loss:FACE-price};
}
const YEARS=[2,5,10];
const longest=(rate,limit)=>YEARS.filter(years=>sim({rate,years}).loss<limit).at(-1);
const TARGETS={118:[2,10],109:[2,5],92:[6,5],73:[8,10]};
export const tasks={
 loss:{
  make:r=>{const limit=pick(r,[8,18,30]);return {task:'loss',coupon:4,rate:8,limit,years:limit===30?2:10,show:['years']}},
  q:s=>'A 4% bond meets a new rate of 8%. Find the longest bond that would lose less than $'+s.limit+' if sold now.',
  solved:(s,c)=>c.years===longest(c.rate,c.limit),
  answer:s=>({years:longest(s.rate,s.limit)}),
  why:()=>'Every extra year adds another below-market payment and pushes repayment further off, so the loss grows with length.',
  real:'A sound borrower does not protect a seller from this price loss.'},
 gain:{
  make:r=>({task:'gain',coupon:4,rate:4,years:2,target:pick(r,[118,109,92,73]),show:['rate','years']}),
  q:s=>'A 4% bond is worth $100 at a 4% rate. Make it worth about $'+s.target+'.',
  solved:(s,c)=>Math.abs(sim(c).price-c.target)<1,
  answer:s=>({rate:TARGETS[s.target][0],years:TARGETS[s.target][1]}),
  why:()=>'Rates below the coupon raise the price and rates above it lower it. More years make either move larger.',
  real:'The same fixed payments gain or lose value as the going rate moves.'},
};
export const figures={
 rates:{coupon:4,rate:4,years:10,show:['rate']},
 length:{coupon:4,rate:8,years:2,show:['years']},
};
export const button='Value the payments';
export const settings=s=>shown([
 ['rate','New bonds pay',[[2,'2%'],[4,'4%'],[6,'6%'],[8,'8%']]],
 ['years','Years left',[[2,'2'],[5,'5'],[10,'10']]],
],s);
export function timeline(g,c){
 const r=sim(c),task=tasks[c.task];
 // One column per year. Its grey top is what waiting takes away; the blue part is what it is worth today.
 const empty={parts:[],text:''};
 const cols=[...r.pays.map((p,i)=>({parts:[[p.now,C.blue],[p.paid-p.now,C.grey]],text:i===r.pays.length-1?money(p.paid):'$'+c.coupon}))];
 let sum=0;
 const total=r.pays.map((p,i)=>{sum+=p.now;return {parts:[[sum,C.green]],text:money(sum)}});
 const captions=r.pays.map((p,i)=>'Year '+(i+1)+': '+money(p.paid)+' is worth '+money(p.now)+' today.');
 const ok=task?task.solved(c,c):r.price>=FACE-.5;
 return run(g,{
  panels:[{title:'Each payment',cols:[empty,...cols]},{title:'Worth today',cols:[{parts:[],text:'$0'},...total]}],max:135,
  first:'$'+c.coupon+' a year and $100 at the end. New bonds pay '+c.rate+'%. Guess this one’s price.',
  captions,delay:c.years>5?500:800,
  verdict:'Price '+money(r.price)+(r.loss>.5?', a loss of '+money(r.loss)+' against $100.':r.loss<-.5?', a gain of '+money(-r.loss)+' on $100.':', the same as $100.'),
  ok,result:r,
 });
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 loss:(s,c)=>{
  const {loss}=sim(c);
  return loss<c.limit?'This bond loses only '+money(loss)+', but a longer one also loses less than $'+c.limit+'. The question asks for the longest one.'
   :'This bond loses '+money(loss)+' if sold now, not less than $'+c.limit+'. Each extra year adds one more payment at the old, low rate.';
 },
 gain:(s,c)=>{
  const {price}=sim(c);
  if(c.rate===4)return 'New bonds pay 4%, the same as this one, so it stays worth $100 however many years are left. You need about $'+c.target+'.';
  if((c.target>100)!==(c.rate<4))return 'A rate '+(c.rate<4?'below':'above')+' 4% '+(c.rate<4?'lifts':'cuts')+' the price, here to '+money(price)+'. The goal of $'+c.target+' is '+(c.target>100?'above':'below')+' $100.';
  return 'The price moved the right way but '+(Math.abs(price-FACE)>Math.abs(c.target-FACE)?'too far':'not far enough')+': the bond is worth '+money(price)+', not about $'+c.target+'.';
 },
};
