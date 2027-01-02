// Two piles of cost to weigh, then two treasuries that owe the same.
import {C} from '../../../../cards/stage.js';
import {steps,shown,toggle} from '../../../../cards/steps.js';
import {database,page,cross} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
// Costs in illustrative blocks. Default loses credit and output (3), plus 3 more when home banks hold many bonds.
export function cost({many,burden,walk}){
 const fallout=many?6:3;
 return {fallout,chosen:walk?fallout:burden,least:walk?fallout<burden:burden<fallout};
}
export function danger({own,tax}){return {risk:(own?0:2)+(tax?0:1),inflation:own}}
export const tasks={
 choose:{
  make(r){const many=pick(r,[false,true]);return {task:'choose',many,burden:pick(r,many?[4,5]:[4,5]),walk:many,show:['walk']}},
  q:s=>'Paying the bill costs '+s.burden+' blocks of pain. Home banks hold '+(s.many?'many':'few')+' of the bonds: default costs '+(s.many?6:3)+'. Which hurts less?',
  solved:(s,c)=>cost(c).least,
  answer:s=>({walk:!s.many}),
  why:s=>s.many?'With many bonds at home, default also breaks the banks, so paying is the smaller loss.':'With few bonds at home, the fallout is smaller than the bill, so default can be chosen.',
  real:'Default has costs that do some of the work of a court, though imperfectly.'},
 safe:{
  make(r){const want=pick(r,['safe','risk']);return {task:'safe',want,own:true,tax:false,show:['own','tax']}},
  q:s=>'Two governments owe the same share of income. Make this one '+(s.want==='safe'?'least':'most')+' likely to run short of money.',
  solved:(s,c)=>c.want==='safe'?c.own&&c.tax:!c.own&&!c.tax,
  answer:s=>({own:s.want==='safe',tax:s.want==='safe'}),
  why:s=>s.want==='safe'?'It can collect much tax and create the money it owes, though creating it can bring inflation.':'It collects little and owes money it cannot create.',
  real:'A debt ratio alone does not say who is in danger.'},
};
export const figures={
 bill:{many:false,burden:5,walk:false,show:['many']},
 twins:{own:false,tax:false,show:['own']},
};
export const button='Bill comes due';
export const settings=s=>shown([
 toggle('walk','Government','Pays','Defaults'),
 toggle('many','Home banks','Few bonds','Many bonds'),
 toggle('own','Debt in','Foreign money','Own money'),
 toggle('tax','Tax collected','Little','Much'),
],s);
export function timeline(g,c){return c.burden?scales(g,c):vault(g,c)}
function scales(g,c){
 const r=cost(c);
 const X={pay:-2.6,walk:2.6};
 const pile=(x,n,col)=>{g.slab(x,0,3.2,2.4,C.floor,.1);return Array.from({length:n},(_,i)=>{const o=g.group(x+(i%2?.55:-.55),.4+Math.floor(i/2)*.62,0);g.box(o,.95,.55,1.2,.06,g.mat(col),0,0,0);o.visible=false;return o})};
 const pay=pile(X.pay,c.burden,C.blue),walk=pile(X.walk,r.fallout,C.gold);
 const banks=[0,1,2].map(i=>page(g,-1.1+i*1.1,.65,-2.9,C.white,{w:.8,h:1}));
 g.label(c.many?'Banks hold many':'Banks hold few',0,0,-5);
 g.label('Pay',X.pay,0,2.7);g.label('Default',X.walk,0,2.7);
 const show=(list,a)=>list.forEach(o=>{o.visible=true;if(a)g.hop(o)});
 // A figure shows what default would do to these banks; an exercise shows the chosen path.
 const walking=c.task?c.walk:true;
 return steps(r,c.task?tasks[c.task].solved(c,c):r.fallout>c.burden,'Each block is pain. Compare paying the bill with walking away.',[
  a=>{show(pay,a);return 'Paying costs '+c.burden+' blocks, in taxes or cuts.'},
  a=>{show(walk.slice(0,3),a);return 'Default cuts off new credit and tends to bring recession.'},
  a=>{show(walk.slice(3),a);if(c.many&&walking){banks.forEach(o=>{o.rotation.z=.5;o.m.color.set(C.red)})}
   return c.many?'Home banks lose on their bonds, which adds to the damage.':'Home banks hold few bonds, so they are barely dented.'},
  ()=>c.task?(r.least?'The chosen path is the smaller loss here.':'The chosen path is the bigger loss here.'):r.fallout>c.burden?'Default would hurt more, so paying is chosen.':'Paying would hurt more, so default tempts.',
 ],950);
}
function vault(g,c){
 const r=danger(c);
 g.slab(0,0,4,3,C.mist,.1);
 const gov=database(g,0,0,C.blue);
 g.slab(-4.1,0,2.2,2.2,C.floor,.1);g.slab(4.1,0,2.2,2.2,C.floor,.1);
 const inflow=Array.from({length:c.tax?4:1},(_,i)=>g.disc(-4.1,.1+i*.24,0,.55,.18,C.green));
 const press=g.group(4.1,.1,0);g.box(press,1.4,.8,1.2,.08,g.mat(c.own?C.purple:C.off),0,.4,0);g.box(press,.9,.15,1.3,.03,g.mat(C.white),0,.9,0);
 g.label(c.tax?'Much tax':'Little tax',-4.1,0,2.4);g.label(c.own?'Own money':'Foreign money',3.9,0,2.4);
 g.label('Same debt ratio',0,0,-3);
 const note=g.label('',0,0,3.9);
 return steps(r,c.task?tasks[c.task].solved(c,c):r.risk<2,'A bill lands on the treasury. It can be met by tax, or by money it creates.',[
  a=>{inflow.forEach((o,i)=>{const to=[0,1.3+i*.2,0];if(a)g.move(o,to,550,1.2);else o.position.set(...to)});return c.tax?'Strong tax collection fills much of the bill.':'Little tax comes in.'},
  a=>{if(c.own){const o=g.disc(4.1,1.2,0,.55,.18,C.purple);if(a){o.position.set(4.1,1.2,0);g.move(o,[0,2.4,0],550,1)}else o.position.set(0,2.4,0)}else{cross(g,4.1,1.6,0,1.2);if(a)g.shake(press)}
   return c.own?'It can create its own money, at a risk of inflation.':'It cannot create the foreign money it owes.'},
  ()=>{note.set(r.risk>1?'Likely to run short':r.risk?'Some room':'Hard to run short',r.risk>1?'bad':'green');return r.inflation?'Less likely to run out, though inflation can still cheat lenders.':c.tax?'Tax helps, but foreign money can still run out.':'Little tax and foreign debt leave few ways to pay.'},
 ],950);
}
export const miss={
 choose:(s,c)=>c.walk?'Default costs '+cost(c).fallout+' blocks here, more than the '+c.burden+' for paying.':'Paying costs '+c.burden+' blocks here, more than the '+cost(c).fallout+' that default would cost.',
 safe:(s,c)=>c.want==='safe'?(!c.own?'It still owes money it cannot create, so it can run short.':'Own money helps, but little tax leaves inflation as the main way out.'):(c.own?'It can create the money it owes, so it is not the most likely to run short.':'Much tax gives it a way to pay, so it is not the most exposed.'),
};
