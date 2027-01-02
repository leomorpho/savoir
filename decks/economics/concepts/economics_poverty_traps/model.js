// With a threshold, only a push that clears it changes where a family ends up.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,numbers,place} from '../../../../cards/steps.js';
import {flag} from '../../../../cards/parts.js';

export const height=c=>c.form==='lump'?c.size:1;
export const crosses=(c,ledge)=>height(c)>=ledge;
const WHO={winners:'Winning shops',borrowers:'Borrowers, others',offer:'Offer, no offer'};
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 push:{
  make:r=>({task:'push',ledge:pick(r,[4,5]),form:'monthly',size:3,show:['form','size']}),
  q:s=>'A family falls back unless it reaches step '+s.ledge+'. Monthly sums are used up at once. Send a gift that gets the family across.',
  solved:(s,c)=>crosses(c,s.ledge),
  answer:()=>({form:'lump',size:6}),
  why:()=>'Only one large gift lifts the family past the threshold, where it can keep building.',
  real:'This works only where such a threshold exists, which has to be shown.'},
 offer:{
  make:r=>({task:'offer',town:pick(r,['A lender','A charity']),who:'winners',show:['who']}),
  q:s=>s.town+' wants to know what offering small loans does. Pick the comparison that tests it.',
  solved:(s,c)=>c.who==='offer',
  answer:()=>({who:'offer'}),
  why:()=>'Compare similar people who did and did not get an offer, keeping everyone offered, winners or not.',
  real:'A mild average can still hide some people badly hurt and others helped.'},
};
export const miss={
 push:(s,c)=>c.form==='monthly'?'The small sums are used up as they arrive, so the family never gets past the threshold.':'One gift of this size stops below the threshold, so the family slides back.',
 offer:(s,c)=>c.who==='winners'?'Hand-picked winners leave out everyone who struggled, and may have succeeded without a loan.':'People who choose to borrow may differ from those who do not, even before any loan.',
};
export const figures={stairs:{form:'monthly',size:6,ledge:4,show:['form']}};
export const button='Give the help';
export const settings=s=>shown([
 choices('form','Gift form',{monthly:'Monthly bits',lump:'All at once'}),
 numbers('size','Total value',[3,6]),
 choices('who','Compare',WHO),
],s);
export function timeline(g,c){
 if(c.task==='offer')return offer(g,c);
 const ok=crosses(c,c.ledge),X=i=>-4.6+i*1.5,H=i=>.2+i*.45;
 for(let i=0;i<7;i++)g.box(g.group(X(i),0,0),1.45,H(i),2.4,.06,g.mat(i>=c.ledge?C.mint:C.grey),0,H(i)/2,0);
 flag(g,X(c.ledge),-1,C.gold,H(c.ledge));g.label('Threshold',X(c.ledge),0,-3.5);
 const p=g.person(X(1),.6,C.purple);p.position.y=H(1);g.label('Family',X(1),0,3);
 const move=(i,a)=>place(g,p,X(i),H(i),.6,a);
 const coins=g.label('Gift',3,0,4.6);
 const events=c.form==='monthly'?[1,2,3].map(k=>a=>{
  if(k<3){move(2,a);coins.set('Small sum '+k);return 'A small sum arrives and lifts the family a step.'}
  move(1,a);coins.set('Used up');return 'The sums are used up, and the family is back where it started.';
 }):[a=>{move(Math.min(6,c.size),a);coins.set('Gift of '+c.size);return 'The whole gift arrives at once.'},
  a=>{if(!ok)move(1,a);else move(6,a);return ok?'Past the threshold, the family keeps building on its own.':'Below the threshold, the family slides back down.'}];
 return steps({},ok,'The family stands low on the stairs. Watch the gold threshold.',events,1200);
}
function offer(g,c){
 const ok=c.who==='offer';
 g.slab(-2.8,.4,4.8,5,C.pale);g.slab(2.8,.4,4.8,5,C.mist);
 const names={winners:['Shown','Left out'],borrowers:['Chose a loan','Did not'],offer:['Got an offer','No offer']}[c.who];
 g.label(names[0],-2.8,0,-3.2);g.label(names[1],2.8,0,-3.2);
 // Colour is how each person fared: green thrived, grey much the same, red deep in debt.
 const cols=[C.green,C.green,C.mute,C.mute,C.mute,C.mute,C.red,C.green];
 const ps=cols.map((col,i)=>g.person(-3.6+(i%4)*2.4,5.2-0*i+Math.floor(i/4)*1.3,col));
 const left=c.who==='winners'?[0,1,7]:c.who==='borrowers'?[0,1,7,6]:[0,2,4,6];
 return steps({},ok,'Green thrived, grey changed little, red is deep in debt. Watch who is counted.',[
  a=>{let l=0,r=0;ps.forEach((p,i)=>{const L=left.includes(i),k=L?l++:r++;const other=c.who==='offer';
   if(!L&&other)p.m.color.set(k<1?C.green:C.mute);
   place(g,p,(L?-2.8:2.8)-1.3+(k%3)*1.3,.22,-1+Math.floor(k/3)*1.8,a)});
   return ok?'Similar people are split by who received an offer.':c.who==='winners'?'Only the thriving shops are put on show.':'Keen and able people step forward to borrow.'},
  a=>ok?'Everyone offered counts, including those who did badly. The two groups can be compared.':'The groups differ in who they are, so their gap does not show what the offer did.',
 ],1500);
}
