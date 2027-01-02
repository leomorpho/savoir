// What a withdrawal rule does to income and savings in weak years, and what a household can really cut.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,toggle} from '../../../../cards/steps.js';
import {pick,chart} from '../../kit.js';
const SEQ=[[-.2,-.15,.05],[-.25,-.05,-.1]];
const NEED=3.5,PENSION=1.5;
// Savings start at 100. percent takes 4% of what is left; fixed takes 4 every year.
export function sim({rule='percent',pension=false,seq=0}){
 let bal=100;const rows=[];
 for(const ret of SEQ[seq]){
  const take=rule==='percent'?bal*.04:4;
  rows.push({bal,take,income:take+(pension?PENSION:0),over:take>bal*.04+.001});
  bal=(bal-take)*(1+ret);
 }
 rows.push({bal,take:rule==='percent'?bal*.04:4,income:(rule==='percent'?bal*.04:4)+(pension?PENSION:0),over:rule==='fixed'&&4>bal*.04});
 return {rows,paid:rows.every(r=>r.income>=NEED),gentle:rows.every(r=>!r.over)};
}
// A budget of essentials and travel, and an income that fell short.
export function budget({who='flex',act='keep'}){
 let need=who==='flex'?4:7,travel=who==='flex'?4:1,income=6;
 if(act==='travel')travel=0;
 if(act==='care')need-=2;
 if(act==='income')income+=2;
 const essential=who==='flex'?4:7;
 return {need,travel,income,gap:need+travel-income,ok:need+travel<=income&&need===essential&&(who==='flex'?act==='travel':act==='income')};
}
export const tasks={
 bad:{
  make:r=>({task:'bad',seq:pick(r,[0,1]),rule:'fixed',pension:false,show:['rule','pension']}),
  q:()=>'Weak years are coming. Keep essential bills paid, without ever taking more than 4% of what is left.',
  goals:[
   {t:'income covers essentials every year',ok:c=>sim(c).paid},
   {t:'never takes more than 4% of what is left',ok:c=>sim(c).gentle}],
  solved:(s,c)=>tasks.bad.goals.every(g=>g.ok(c)),
  answer:()=>({rule:'percent',pension:true}),
  why:()=>'A share of the balance protects savings but shrinks income. Dependable income fills the part that essentials cannot do without.',
  real:'A few weak years are only a test. No rule promises a lifetime.'},
 cut:{
  make:r=>({task:'cut',who:pick(r,['flex','care']),act:'keep',show:['act']}),
  q:s=>s.who==='flex'?'Income fell short. This retiree spends much on travel. Close the gap without new income or less care.':'Income fell short. This retiree spends nearly all on essential care. Close the gap without cutting that care.',
  solved:(s,c)=>budget(c).ok,
  answer:s=>({act:s.who==='flex'?'travel':'income'}),
  why:s=>s.who==='flex'?'Travel is large and can pause, so cutting it closes the gap.':'Travel is tiny here and care cannot shrink, so only more dependable income closes the gap.',
  real:'A spending rule helps only if the cut it asks for can actually be made.'},
};
export const miss={
 bad:(s,c)=>c.rule==='fixed'?'The fixed amount stays high while the savings shrink, so it takes more than 4% of what is left.'
  :'A share of what is left shrinks with the savings. With no other income, essentials go unpaid.',
 cut:(s,c)=>c.act==='keep'?'Nothing changed, so spending still runs above income and the gap comes out of savings.'
  :c.act==='care'?'Essential care was cut. That closes a gap only by giving up something that cannot be given up.'
  :c.act==='travel'?'The travel budget is far too small to close this gap, so essentials would still go short.':'New income would close it, but this round allows none. The large travel budget can pause instead.',
};
export const figures={rule:{rule:'percent',pension:false,seq:0,show:['rule']}};
export const button='Live through the years';
export const settings=s=>shown([
 choices('rule','Take each year',{percent:'4% of balance',fixed:'Same amount'}),
 toggle('pension','Dependable income','None','Pension'),
 choices('act','Respond by',{keep:'Keep spending',travel:'Cut travel',care:'Cut care',income:'Add income'}),
],s);
function years(g,c){
 const r=sim(c),f=v=>(Math.round(v*10)/10).toString();
 const draw=chart(g,[
  // Savings are drawn to a twentieth of the income scale; their numbers say the amount.
  {title:'Savings',cols:r.rows.map(x=>({parts:[[x.bal/20,C.blue]],text:Math.round(x.bal)}))},
  {title:'Income',mark:NEED,cols:r.rows.map(x=>({parts:c.pension?[[PENSION,C.steel],[x.take,C.green]]:[[x.take,x.income>=NEED?C.green:C.red]],text:f(x.income)}))},
 ],7);
 draw(0,false);
 const events=[1,2,3].map(i=>an=>{draw(i,an);return 'Year '+(i+1)+': income '+f(r.rows[i].income)+', need '+NEED+'.'});
 events.push(()=>!r.paid?'Money is left, yet income fell below what essentials cost.':!r.gentle?'Bills are paid, but a growing slice of the savings is taken each year.':'Essentials stay paid, and the draw shrinks with the savings.');
 return steps(r,c.task?tasks.bad.solved(c,c):r.paid&&r.gentle,'Savings of 100 meet weak years. The rail is what essentials cost.',events,1100);
}
function pot(g,c){
 const r=budget(c),k=.38;
 g.slab(-2,0,3,1.8,C.floor,.08);g.slab(2.4,0,3,1.8,C.floor,.08);
 g.label('Spending',-2,0,2.1);g.label('Income',2.4,0,2.1);
 const block=(x,y,h,col)=>{const o=g.group(x,.08+y*k,0);g.box(o,1.8,h*k-.05,1.1,.05,g.mat(col),0,h*k/2,0);return o};
 const essential=c.who==='flex'?4:7,trip=c.who==='flex'?4:1;
 const base=block(-2,0,essential,C.steel),top=block(-2,essential,trip,C.gold);
 block(2.4,0,6,C.green);
 const rail=g.group(0,.08+6*k,.75);g.box(rail,8,.09,.09,.02,g.mat(C.red),0,0,0);
 g.label('<span style="color:'+C.steel+'">■</span> essentials &nbsp; <span style="color:'+C.gold+'">■</span> travel',0,0,-3.4);
 const tag=g.label('',0,0,3.8,'num none');
 const events=[
  a=>{if(a)g.shake(top);return 'Spending stands above the income line.'},
  a=>{if(c.act==='travel'){top.visible=false;return 'The travel budget is paused.'}
   if(c.act==='care'){base.scale.y=(essential-2)/essential;top.position.y=.08+(essential-2)*k;if(a)g.shake(base);return 'Essential care is cut.'}
   if(c.act==='income'){const o=block(2.4,6,2,C.sky);rail.position.y=.08+8*k;if(a)g.hop(o);return 'A dependable payment is added.'}
   return 'Spending carries on as before.'},
  ()=>{tag.set(r.gap<=0?'Fits':'Short','num');return r.ok?'The gap is closed with something this retiree can really change.':r.gap>0?'Spending is still above income.':'The numbers fit, but not by the means this round allows.'},
 ];
 return steps(r,c.task?tasks.cut.solved(c,c):r.gap<=0,'Income fell short. Watch which blocks can move.',events,1100);
}
export const timeline=(g,c)=>c.task==='cut'?pot(g,c):years(g,c);
