// A house stacked as debt under the family's own cushion, then a bet against a price that keeps climbing.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,toggle} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
// A house worth 100 falls to 70. loan 0, 1, 2 is no, a small or a large mortgage.
export function family({loan}){
 const debt=[0,30,60][loan],before=100-debt,after=70-debt;
 return {debt,before,after,cut:[0,1,3][loan]};
}
// A bet against a share loses as it climbs by rise. The trader is forced out when the loss passes the cash.
export function bet({large,deep,rise}){
 const loss=rise*(large?2:1),cash=deep?100:40;
 return {loss,cash,survives:loss<=cash};
}
export const tasks={
 cushion:{
  make(r){const want=pick(r,['steady','cut']);return {task:'cushion',want,loan:1,show:['loan']}},
  q:s=>s.want==='steady'?'House prices will fall. Set up the family whose spending is hit least.':'House prices will fall. Set up the family whose cutback spreads most to others.',
  solved:(s,c)=>c.loan===(c.want==='steady'?0:2),
  answer:s=>({loan:s.want==='steady'?0:2}),
  why:s=>s.want==='steady'?'With no debt, the family keeps a large cushion although it is poorer.':'A large debt stays put while the cushion nearly vanishes, so the family cuts spending to rebuild it.',
  real:'When many indebted families cut at once, other people lose work.'},
 short:{
  make(r){const rise=pick(r,[40,80]);return {task:'short',rise,large:false,deep:false,show:['large','deep']}},
  q:s=>'A share is far overpriced, but climbs '+s.rise+' more before crashing. '+(s.rise===40?'Keep a large bet against it alive until the crash.':'Keep a bet against it alive until the crash.'),
  solved:(s,c)=>bet(c).survives&&(c.rise===80||c.large)&&c.deep,
  answer:s=>({large:s.rise===40,deep:true}),
  why:s=>s.rise===40?'The large bet loses 80 on the way up, so it needs the deep cash.':'The climb of 80 needs deep cash, and doubles to 160 on a large bet.',
  real:'Being right about the price does not say when it will turn.'},
};
export const figures={
 house:{loan:2,show:['loan']},
 bubble:{large:true,deep:false,rise:40,show:['deep']},
};
export const button='Let prices move';
export const settings=s=>shown([
 options('loan','Mortgage',['None','Small','Large']),
 toggle('large','Bet','Small','Large'),
 toggle('deep','Cash held','Thin','Deep'),
],s);
export function timeline(g,c){return c.loan!=null?house(g,c):short(g,c)}
function house(g,c){
 const r=family(c),H=v=>v*.035;
 g.slab(-2.4,0,3.4,2.4,C.floor,.1);g.slab(3,0,4,2.4,C.mist,.1);
 const own=g.group(-2.4,0,0),debt=g.group(-2.4,.1,0);
 if(r.debt){g.box(debt,2,H(r.debt),1.5,.04,g.mat(C.purple),0,H(r.debt)/2,0)}
 const cushion=g.box(own,2,1,1.5,.04,g.mat(C.green),0,0,0);
 const size=v=>{cushion.scale.y=H(v);cushion.position.y=.1+H(r.debt)+H(v)/2;roof.position.y=.1+H(r.debt+v)+.35};
 const roof=g.group(-2.4,0,0);g.box(roof,1.5,1.5,1.4,.04,g.mat(C.brown),0,0,0).rotation.z=Math.PI/4;roof.scale.y=.5;
 size(r.before);
 const goods=Array.from({length:4},(_,i)=>g.disc(1.8+(i%2)*1.6+.4,.1,-.5+Math.floor(i/2),.35,.5,C.gold));
 const left=g.label('Cushion '+r.before,-2.4,0,2.8),right=g.label('Family spending',3,0,2.8);
 if(r.debt)g.label('Debt '+r.debt,-4.8,.8,0,'num');
 return steps(r,c.task?tasks[c.task].solved(c,c):r.cut<2,'The block is the house. Purple is owed to the lender, green is the family’s own.',[
  a=>{if(a)g.tween(600,q=>size(r.before-30*q));else size(r.after);left.set('Cushion '+r.after,r.after<20?'bad':'');
   return r.debt?'Prices fall. All of the loss comes out of the green part.':'Prices fall. The family is poorer but owes nothing.'},
  a=>{goods.slice(4-r.cut).forEach(o=>{if(a)g.tween(500,q=>o.scale.setScalar(1-q*.999));else o.visible=false});
   right.set(r.cut>1?'Spending falls hard':r.cut?'Spending dips':'Spending holds',r.cut>1?'bad':'');
   return r.cut>1?'To rebuild the lost cushion, the family cuts sharply.':r.cut?'The family trims a little.':'The family has little need to cut.'},
  ()=>r.cut>1?'Its lost purchases were other people’s income.':'Little of the loss reaches other people.',
 ],950);
}
function short(g,c){
 const r=bet(c),H=v=>.3+v*.028,path=[0,c.rise/2,c.rise,-40];
 g.slab(-1.6,0,5.6,2,C.floor,.1);
 const bars=path.map((v,i)=>{const o=g.group(-3.6+i*1.35,.1,0);g.box(o,.9,1,.9,.04,g.mat(i===3?C.mute:C.gold),0,.5,0);o.scale.y=H(100+v)*.6;o.visible=!i;return o});
 g.slab(3.7,0,2.4,2,C.mist,.1);
 const cash=g.group(3.7,.1,0);g.box(cash,1.2,1,1.2,.04,g.mat(C.green),0,.5,0);cash.scale.y=H(r.cash);
 const price=g.label('Share price',-1.6,0,2.5),left=g.label('Cash '+r.cash,3.7,0,2.5);
 const show=(i,a)=>{bars[i].visible=true;if(a){const h=bars[i].scale.y;g.tween(450,q=>bars[i].scale.y=Math.max(.01,h*q))}
  const lost=Math.max(0,path[i])*(c.large?2:1),rest=Math.max(0,r.cash-lost),y=Math.max(.01,rest?H(rest):0);
  if(a)g.tween(450,q=>cash.scale.y=cash.scale.y+(y-cash.scale.y)*q);else cash.scale.y=y;
  left.set('Cash '+rest,rest?'':'bad')};
 let out=false;
 return steps(r,c.task?tasks[c.task].solved(c,c):r.survives,'The trader bets the price will fall, and is right. Watch the cash on the way.',[
  a=>{show(1,a);return 'The price climbs first. Each step up costs the bettor.'},
  a=>{if(r.survives){show(2,a);return 'The climb peaks with the bet still open.'}
   bars[2].visible=true;out=true;cash.scale.y=.01;left.set('Cash 0','bad');if(a)g.shake(cash);
   return 'The loss passes the cash. The lender closes the bet.'},
  a=>{bars[3].visible=true;price.set(out?'Crash, too late':'Crash',out?'bad':'green');
   return out?'The crash comes after the trader is gone.':'The crash comes and the bet pays off.'},
 ],950);
}
export const miss={
 cushion:(s,c)=>c.want==='steady'?'This family has a mortgage. The debt stays while the cushion shrinks, so it has more reason to cut.':c.loan?'A small debt leaves a cushion, so the cut is mild. A larger debt makes the same fall bite harder.':'With no debt, the family keeps a large cushion and has little need to cut.',
 short:(s,c)=>{const r=bet(c);return !r.survives?'The climb costs '+r.loss+', more than the '+r.cash+' held, so the bet is closed before the crash.':!c.deep?'It survives this climb on thin cash, but the case calls for the deep reserve behind a lasting bet.':'The bet survives, but it is small. The case asks for the large bet to stay open.'},
};
