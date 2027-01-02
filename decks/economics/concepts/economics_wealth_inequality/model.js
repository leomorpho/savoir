// A house whose price moves while its rent does not, and a fortune racing the economy. Pure rules, then the scene.
import {C} from '../../../../cards/stage.js';
import {steps,shown} from '../../../../cards/steps.js';
import {pick,money} from '../../kit.js';
// Price of a house as the value of its future rent: illustrative, rent divided by the rate.
export function house({rate=8,rent=4}){return {price:rent*100/rate,rent}}
// save: share of returns the family reinvests. ret, grow: yearly percent.
export function race({save=1,ret=5,grow=2}){
 const fortune=save*ret;
 const path=(g)=>Array.from({length:6},(_,i)=>(1+g/100)**(i*5));
 return {growth:fortune,grow,ahead:fortune>grow,fortune:path(fortune),economy:path(grow)};
}
const SAVES=[[1,'All of it'],[.6,'Most of it'],[.3,'A third']];
const most=c=>Math.max(...SAVES.map(([v])=>v).filter(v=>!race({...c,save:v}).ahead));
export const tasks={
 paper:{
  make:r=>{const rate=pick(r,[8,4]);return {task:'paper',from:rate,rate,rent:4,show:['rate','rent']}},
  q:s=>'A house rents for $4 a year and rates are '+s.from+'%. Double its price without anyone earning more from it.',
  solved:(s,c)=>c.rent===4&&house(c).price===2*house({rate:c.from,rent:4}).price,
  answer:s=>({rate:s.from/2,rent:4}),
  why:()=>'A lower rate values the same future rent more highly. The owner looks richer while receiving the same rent.',
  real:'A buyer trying to get in must pay the higher price.'},
 race:{
  make:r=>{const [ret,grow]=pick(r,[[5,2],[5,3.5],[6,2]]);return {task:'race',ret,grow,save:1,show:['save']}},
  q:s=>'A fortune returns '+s.ret+'% a year and the economy grows '+s.grow+'%. Let the family reinvest as much as it can without the fortune outgrowing the economy.',
  solved:(s,c)=>c.save===most(c),
  answer:s=>({save:most(s)}),
  why:()=>'What matters is the growth of the fortune after spending, not the return alone. Returns above growth are a tendency, not a law.',
  real:'Taxes, inflation or war can also stop a fortune from gaining on the economy.'},
};
export const figures={
 tag:{rate:8,rent:4,show:['rate']},
 heir:{save:1,ret:5,grow:2,show:['save']},
};
export const button='Let time pass';
export const settings=s=>shown([
 ['rate','Interest rate',[[8,'8%'],[4,'4%'],[2,'2%']]],
 ['rent','Yearly rent',[[4,'$4'],[8,'$8']]],
 ['save','Returns reinvested',SAVES],
],s);
function chase(g,c){
 const r=race(c),task=tasks[c.task],top=Math.max(...r.fortune,...r.economy),H=v=>v/Math.max(3,top)*3.6;
 g.slab(0,0,9.6,2.4,C.floor,.08);
 const X=i=>-3.8+i*1.5;
 const bar=(i,dx,v,col,z)=>{const o=g.group(X(i)+dx,.08,z);g.box(o,.5,H(v),.6,.03,g.mat(col),0,H(v)/2,0);return o};
 bar(0,-.28,1,C.gold,0);bar(0,.28,1,C.blue,0);
 g.label('Today',X(0),0,1.9);g.label('Every 5 years →',1.2,0,1.9);
 g.label('<span style="color:'+C.gold+'">■</span> fortune',-2,0,-4.6);g.label('<span style="color:'+C.blue+'">■</span> economy',2,0,-4.6);
 const tag=g.label('',0,0,3.5,'num none');
 const events=[1,2,3,4,5].map(i=>a=>{const one=bar(i,-.28,r.fortune[i],C.gold,0),two=bar(i,.28,r.economy[i],C.blue,0);if(a){g.hop(one);g.hop(two)}tag.set('Fortune '+r.fortune[i].toFixed(1)+'× · economy '+r.economy[i].toFixed(1)+'×','num');return 'Year '+i*5+': the fortune is '+r.fortune[i].toFixed(1)+' times its start.'});
 events.push(()=>'The fortune grows '+r.growth.toFixed(1)+'% a year against '+r.grow+'% for the economy.');
 return steps(r,task?task.solved(c,c):!r.ahead,'Two bars start level: one family fortune and the whole economy.',events,700);
}
export function timeline(g,c){
 if('save' in c)return chase(g,c);
 const from=c.from??8,r=house(c),was=house({rate:from,rent:4}),task=tasks[c.task];
 const home=g.group(-2.4,0,0);
 g.box(home,2.2,1.4,1.8,.06,g.mat(C.white),0,.7,0);g.box(home,1.6,1.6,1.86,.05,g.mat(C.brown),0,1.4,0).rotation.z=Math.PI/4;g.box(home,.5,.75,.1,.03,g.mat(C.dark),0,.38,.92);
 g.label('Same house',-2.4,0,2.3);
 const stack=(x,z,n,col)=>Array.from({length:n},(_,i)=>g.disc(x+Math.floor(i/10)*.7,.02+(i%10)*.2,z,.3,.17,col));
 stack(.4,1.4,4,C.green);g.label('Rent',.4,0,2.5);
 let price=stack(2.3,0,Math.round(was.price/10),C.gold);
 const tag=g.label('Price '+money(was.price),2.9,0,-2.6,'num'),rent=g.label('Rent $4 a year',-2.4,0,4,'num');
 const rate=g.label('Rate '+from+'%',-2.4,0,-2.6,'num');
 const events=[
  a=>{rate.set('Rate '+c.rate+'%');return c.rate===from?'The interest rate stays at '+from+'%.':'The interest rate moves from '+from+'% to '+c.rate+'%.'},
  a=>{if(c.rent!==4)stack(.4,1.4,c.rent,C.green);rent.set('Rent $'+c.rent+' a year');return c.rent===4?'The tenant pays the same $4 rent.':'The tenant now pays $8, so the house earns more.'},
  a=>{price.forEach(o=>g.remove(o));price=stack(2.3,0,Math.round(r.price/10),C.gold);if(a)price.forEach(o=>g.hop(o));tag.set('Price '+money(r.price));return 'Buyers value that rent at '+money(r.price)+', compared with '+money(was.price)+' before.'},
 ];
 events.push(()=>r.price===was.price?'Nothing changed the price.':c.rent===4?'The owner looks richer, yet the house pays the same rent.':'This price change comes with a change in what the house earns.');
 return steps(r,task?task.solved(c,c):c.rent===4&&r.price>was.price,'Gold coins show the price. Green coins show a year of rent.',events,900);
}
export const miss={
 paper:(s,c)=>tasks.paper.solved(s,c)?'':c.rent!==4?'The rent rose, so the owner now earns more from the house. The question asks for a higher price with no more earnings.':'At '+c.rate+'% the house is worth '+money(house(c).price)+', not double the '+money(house({rate:c.from}).price)+' it was worth at '+c.from+'%.',
 race:(s,c)=>{if(tasks.race.solved(s,c))return '';const r=race(c);return r.ahead?'The fortune grows '+r.growth.toFixed(1)+'% a year, faster than the economy’s '+c.grow+'%. The family must reinvest less.':'The fortune stays behind the economy, but the family could reinvest more and still not outgrow it.'},
};
