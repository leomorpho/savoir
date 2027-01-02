// Workers hand coins to a retiree each month, then the goods that savings can actually buy.
import {C} from '../../../../cards/stage.js';
import {steps,shown,toggle} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
// workers per retiree fall from 4 to 2. pay: each worker's coins. pension: coins each retiree is promised.
export function relay({small,higher,workers}){
 const pay=higher?2:1,pension=small?2:4,raised=workers*pay;
 return {pay,pension,raised,gap:Math.max(0,pension-raised),over:Math.max(0,raised-pension)};
}
// Goods made when they are used. Claims only divide them.
export function goods({double,more,prod}){
 const made=(more?4:2)*(prod?2:1);
 return {claims:double?8:4,made};
}
export const tasks={
 lever:{
  make(r){const fixed=pick(r,['pension','pay']);return {task:'lever',fixed,small:false,higher:false,workers:2,show:['small','higher']}},
  q:s=>'Workers per retiree fall from 4 to 2. '+(s.fixed==='pension'?'Pensions must stay the same.':'Contributions must stay the same.')+' Balance the payments without borrowing.',
  solved:(s,c)=>c.fixed==='pension'?c.higher&&!c.small:c.small&&!c.higher,
  answer:s=>({higher:s.fixed==='pension',small:s.fixed==='pay'}),
  why:s=>s.fixed==='pension'?'With half as many workers, each must pay twice as much for the same pension.':'With half as many workers paying the same, the pension has to halve.',
  real:'Pension age and the number in work are other levers, and borrowing only delays.'},
 goods:{
  make(r){const extra=pick(r,['more','prod']);return {task:'goods',extra,double:false,more:false,prod:false,show:['double',extra]}},
  q:s=>'Fewer workers now make half as many goods for retirees. Their savings are claims on those goods. Bring the goods back to 4.',
  solved:(s,c)=>goods(c).made>=4,
  answer:s=>({[s.extra]:true}),
  why:s=>s.extra==='more'?'More people in work make more goods. Bigger savings alone only claim the same smaller pile.':'Higher output per worker makes more goods. Bigger savings alone only claim the same smaller pile.',
  real:'Productivity may ease the strain but cannot be ordered.'},
};
export const figures={
 relay:{small:false,higher:false,workers:4,show:['workers']},
 claim:{double:false,more:false,prod:false,show:['double']},
};
export const button='Pay this month';
export const settings=s=>shown([
 ['workers','Workers',[[4,'4'],[2,'2']]],
 toggle('small','Pension','Same','Halved'),
 toggle('higher','Each pays','Same','Double'),
 toggle('double','Savings','Same','Doubled'),
 toggle('more','In work','Fewer','More'),
 toggle('prod','Output each','Same','Higher'),
],s);
export function timeline(g,c){return c.workers?line(g,c):pile(g,c)}
function line(g,c){
 const r=relay(c);
 const xs=c.workers===4?[-4.5,-3.2,-1.9,-.6]:[-3.2,-1.9];
 const workers=xs.map((x,i)=>g.person(x,0,C.cyan));
 g.slab(3.8,0,2.6,2.6,C.blush,.1);g.person(3.8,0,C.purple);
 const slots=Array.from({length:r.pension},(_,i)=>g.disc(2.6+(i%2)*2.4,.05,1.9+Math.floor(i/2)*.9,.34,.05,C.grey));
 const coins=xs.flatMap((x,w)=>Array.from({length:r.pay},(_,k)=>g.disc(x,2.2+k*.3,0,.34,.18,C.gold)));
 g.label(c.workers+' workers',-2.6,0,-2.6);g.label('Retiree',3.8,0,-2.6);
 const tag=g.label('Promised '+r.pension,1,0,4.6);
 return steps(r,c.task?tasks[c.task].solved(c,c):!r.gap,'Each worker pays now. The grey places show what the retiree is promised.',[
  a=>{coins.slice(0,r.pension).forEach((o,i)=>{const s=slots[i].position,to=[s.x,.15,s.z];if(a)g.move(o,to,650,1.8);else o.position.set(...to)});return 'The money goes straight to today’s retiree.'},
  a=>{if(r.gap){tag.set('Short by '+r.gap,'bad');if(a)slots.slice(r.raised).forEach(o=>g.hop(o))}else tag.set('Paid in full','green');
   return r.gap?'Some places stay empty. Something has to change.':r.over?'More comes in than is promised.':'What workers pay covers the promise.'},
  ()=>r.gap?'Nothing here waits in a personal pot to fill the gap.':'The relay balances this month.',
 ],950);
}
function pile(g,c){
 const r=goods(c);
 g.slab(0,1.6,7,2,C.floor,.1);
 const makers=Array.from({length:c.more?4:2},(_,i)=>g.person(-3.9+i*.9,-2,C.cyan));
 const made=Array.from({length:r.made},(_,i)=>{const o=g.group(-2.6+(i%8)*.75,.4,1.6);g.box(o,.6,.6,.6,.08,g.mat(C.wood),0,0,0);o.visible=false;return o});
 const tickets=Array.from({length:r.claims},(_,i)=>{const o=g.group(1.2+(i%4)*.8,.3+Math.floor(i/4)*.65,-2);g.box(o,.65,.45,.15,.03,g.mat(C.purple),0,0,0);return o});
 g.label('Workers',-2.8,0,-4.2);g.label('Savers’ claims',2.6,0,-4.2);
 const tag=g.label('',0,0,3.9);
 return steps(r,c.task?tasks[c.task].solved(c,c):r.made>=r.claims,'Purple tickets are savings. Goods still have to be made when used.',[
  a=>{made.forEach(o=>{o.visible=true;if(a)g.hop(o)});return (c.more?'More':'Fewer')+' workers'+(c.prod?', each making more,':'')+' make '+r.made+' goods.'},
  a=>{if(a)tickets.forEach(o=>g.hop(o));tag.set(r.claims+' claims on '+r.made+' goods',r.made<4?'bad':'green');return c.double?'Twice the savings now bid for the same goods.':'Savers turn up with their claims.'},
  ()=>r.made<4?'Claims cannot create the missing goods.':'More was produced, so there is more to share.',
 ],950);
}
export const miss={
 lever:(s,c)=>{const r=relay(c);return r.gap?'Workers raise '+r.raised+' against '+r.pension+' promised, leaving a gap of '+r.gap+'.':c.fixed==='pension'?(c.small?'It balances, but the pension was cut. The case says it must stay.':'More is raised than promised, so workers pay more than needed.'):(c.higher?'Contributions rose, but the case says they must stay the same.':'The case asks for a balance without raising what each pays.')},
 goods:(s,c)=>c.double?'Doubled savings make twice the claims, but the goods are still only 2.':'Nothing changed in what gets made, so only 2 goods exist.',
};
