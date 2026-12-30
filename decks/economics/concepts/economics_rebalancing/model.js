// Shares and bonds drifting apart, and ways to bring the mix back. Pure rules, then the columns.
import {C} from '../../../../cards/stage.js';
import {shown} from '../../../../cards/steps.js';
import {pick,money,run} from '../../kit.js';
const BOND=.03;
export const path=next=>[.3,.3,next];
// mix: the share held in shares at the start. yearly: sell and buy back to the mix after every year. add: new money each year. into: where it goes.
export function sim({mix=60,yearly=false,next=-.35,add=0,into='both'}){
 let shares=mix,bonds=100-mix;
 const rows=[{shares,bonds}];
 path(next).forEach(r=>{
  shares*=1+r;bonds*=1+BOND;
  if(add){const toShares=into==='lag'?0:add*mix/100;shares+=toShares;bonds+=add-toShares}
  if(yearly){const total=shares+bonds;shares=total*mix/100;bonds=total-shares}
  rows.push({shares,bonds});
 });
 const before=rows[2],last=rows[3];
 return {rows,weight:before.shares/(before.shares+before.bonds),end:last.shares+last.bonds,fall:before.shares+before.bonds-last.shares-last.bonds};
}
// Four plans to ask for. trade: whether selling is allowed. min: the least shares to start with.
const PLANS=[
 {limit:65,min:60,trade:true,mix:60,yearly:true},
 {limit:55,min:0,trade:false,mix:40,yearly:false},
 {limit:75,min:60,trade:false,mix:60,yearly:false},
 {limit:80,min:80,trade:true,mix:80,yearly:true},
];
const SAVINGS=[[65,10],[58,20]];
export const tasks={
 risk:{
  make:r=>({task:'risk',mix:80,yearly:false,next:-.35,plan:pick(r,[0,1,2,3]),show:['mix','yearly']}),
  q:s=>{const p=PLANS[s.plan];return 'Two strong years, then a crash. Hold at most '+p.limit+'% shares when the crash arrives'+(p.min?', starting with at least '+p.min+'%.':'.')+(p.trade?'':' You may not sell along the way.')},
  goals:[
   {t:'starts with enough shares',ok:c=>c.mix>=PLANS[c.plan].min},
   {t:'is within the limit before the crash',ok:c=>Math.round(sim(c).weight*100)<=PLANS[c.plan].limit},
   {t:'trades only if allowed',ok:c=>PLANS[c.plan].trade||!c.yearly}],
  solved:(s,c)=>tasks.risk.goals.every(g=>g.ok(c)),
  answer:s=>({mix:PLANS[s.plan].mix,yearly:PLANS[s.plan].yearly}),
  why:s=>PLANS[s.plan].trade?'Winners grow into a bigger slice. Trading back each year keeps the risk you chose, without predicting the crash.':'Without trades the winners keep growing their slice, so the starting share must leave room for that drift.',
  real:'If the rise had continued, rebalancing would have earned less than leaving it alone.'},
 contribute:{
  make:r=>({task:'contribute',mix:60,yearly:false,next:pick(r,[-.35,.3]),limit:pick(r,[65,58]),add:0,into:'both',show:['add','into']}),
  q:s=>'Selling would trigger tax. Using new savings only, find the smallest yearly saving that keeps shares at '+s.limit+'% or less after two strong years.',
  solved:(s,c)=>c.add===SAVINGS.find(([limit])=>limit===c.limit)[1]&&Math.round(sim(c).weight*100)<=c.limit,
  answer:s=>({add:SAVINGS.find(([limit])=>limit===s.limit)[1],into:'lag'}),
  why:()=>'New money sent to the smaller part pulls the mix back without a sale. A tighter limit needs more of it.',
  real:'Charges and taxes decide how often and how to rebalance.'},
};
export const figures={
 drift:{mix:60,yearly:false,next:-.35,show:['next']},
 reset:{mix:60,yearly:false,next:-.35,show:['yearly']},
};
export const button='Run three years';
export const settings=s=>shown([
 ['mix','Shares at start',[[40,'40%'],[60,'60%'],[80,'80%']]],
 ['yearly','Rebalance',[[false,'Never'],[true,'Each year']]],
 ['next','Third year',[[-.35,'Crash'],[.3,'Boom']]],
 ['add','New savings',[[0,'$0'],[10,'$10'],[20,'$20']]],
 ['into','Savings go',[['both','In the mix'],['lag','To bonds']]],
],s);
export function timeline(g,c){
 const r=sim(c),task=tasks[c.task];
 const other=c.task==='contribute'?sim({...c,add:0}):sim({...c,yearly:false});
 const share=x=>Math.round(x.shares/(x.shares+x.bonds)*100);
 const cols=s=>s.rows.map(x=>({parts:[[x.shares,C.blue],[x.bonds,C.gold]],text:share(x)+'%'}));
 const name=c.task==='contribute'?'With savings':c.yearly?'Rebalanced':'Your plan';
 const captions=path(c.next).map((v,i)=>'Year '+(i+1)+': shares '+(v<0?'fall ':'rise ')+Math.abs(v*100)+'%, bonds 3%. '+share(r.rows[i+1])+'% shares now.');
 const ok=task?task.solved(c,c):c.next>0||r.end>=other.end-.5;
 return run(g,{
  panels:[{title:'Left alone',cols:cols(other)},{title:name,cols:cols(r)}],
  max:Math.max(...[...r.rows,...other.rows].map(x=>x.shares+x.bonds)),
  first:'Blue is shares, gold is bonds. Labels show the percent held in shares.',
  captions,
  verdict:c.task==='contribute'?'After two strong years: '+Math.round(r.weight*100)+'% shares, against '+Math.round(other.weight*100)+'% with no new savings.'
   :'Year three began with '+Math.round(r.weight*100)+'% shares. This ends with '+money(r.end)+', left alone '+money(other.end)+'.',
  ok,result:r,
 });
}
