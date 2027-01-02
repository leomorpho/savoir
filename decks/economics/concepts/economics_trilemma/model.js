// Three goals at the corners of a triangle, then a peg that traders test. Pure rules, then the drawing.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,toggle} from '../../../../cards/steps.js';
import {cross,padlock} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
// drop: what the country gives up while the partner raises its rate. Nothing dropped means the peg strains.
export function policy({drop}){
 const peg=drop!=='peg',open=drop!=='open',own=drop!=='own';
 const strain=peg&&open&&own;
 return {peg,open,own,strain,low:own&&!strain};
}
export function defence({rise,kept}){return {holds:rise&&kept,pain:rise}}
const wants={float:['keep its own low rate and let money move freely','peg'],limit:['keep its own low rate and the fixed exchange rate','open'],follow:['keep the fixed rate and let money move freely','own']};
export const tasks={
 slump:{
  make(r){return {task:'slump',want:pick(r,Object.keys(wants)),drop:'none',show:['drop']}},
  q:s=>'The partner raises rates during a slump here. The country wants to '+wants[s.want][0]+'. What must it give up?',
  solved:(s,c)=>c.drop===wants[c.want][1],
  answer:s=>({drop:wants[s.want][1]}),
  why:s=>({float:'Money may leave, so the currency has to be free to move.',limit:'Limits stop money rushing to the higher return, so the peg and the low rate can both stay.',follow:'With an open door and a peg, the home rate has to follow the partner’s, slump or not.'})[s.want],
  real:'Each way out gives up something the country wanted from its system.'},
 defend:{
  make(r){return {task:'defend',want:pick(r,['hold','break']),rise:false,kept:true,show:['rise','kept']}},
  q:s=>s.want==='hold'?'Traders bet that a fixed exchange rate will break. Make the defence hold.':'Traders bet that a fixed exchange rate will break. Make it break even though the government raises rates sharply.',
  solved:(s,c)=>c.want==='hold'?c.rise&&c.kept:c.rise&&!c.kept,
  answer:s=>({rise:true,kept:s.want==='hold'}),
  why:s=>s.want==='hold'?'A sharp rise defends the peg only when traders expect it to last despite the pain.':'If traders expect the government to give up, even a sharp rise does not stop the bet.',
  real:'A peg rests partly on what markets think the government will bear.'},
};
export const figures={
 three:{drop:'none',show:['drop']},
 belief:{rise:true,kept:false,show:['kept']},
};
export const button='Partner raises rates';
export const settings=s=>shown([
 choices('drop','Give up',{none:'Nothing',peg:'Fixed rate',open:'Free money',own:'Own rate'}),
 toggle('rise','Home rate','Unchanged','Raised'),
 toggle('kept','Traders expect','U-turn','No U-turn'),
],s);
export function timeline(g,c){return c.drop?triangle(g,c):peg(g,c)}
function triangle(g,c){
 const r=policy(c),P={peg:[0,-2.6],open:[-3.3,1.8],own:[3.3,1.8]};
 for(const [a,b] of [['peg','open'],['open','own'],['own','peg']])g.link(P[a],P[b],C.steel,.12);
 const names={peg:'Fixed rate',open:'Free money',own:'Own rate'},cols={peg:C.blue,open:C.green,own:C.purple},tag={};
 const pads=Object.fromEntries(Object.entries(P).map(([k,[x,z]])=>{
  const pad=g.disc(x,.05,z,1,.3,cols[k]);tag[k]=g.label(names[k],x,0,k==='peg'?z-1.9:z+1.9);
  return [k,pad];
 }));
 const coins=[0,1,2].map(i=>g.disc(-.45+i*.45,.4,-.1+(i%2)*.4,.3,.14,C.gold));
 return steps(r,c.task?tasks[c.task].solved(c,c):!r.strain,'Each corner is a goal. The coins are money that looks for the higher rate.',[
  a=>{
   coins.forEach((o,i)=>{const to=r.open?[-5+i*.35,.6,-1.2-i*.4]:[-.45+i*.45,.4,-.1+(i%2)*.4];if(a)g.move(o,to,550,1.2);else o.position.set(...to)});
   return r.open?'The partner pays more, so money heads out.':'Limits on money keep it at home.';
  },
  a=>{
   if(c.drop!=='none'){const [x,z]=P[c.drop];tag[c.drop].set(names[c.drop],'off');pads[c.drop].position.y=-.15;cross(g,x,.9,z,1.5)}
   else if(a)g.shake(pads.peg);
   return c.drop==='none'?'All three are claimed at once. The fixed rate strains.':'One corner is given up. The other two stay.';
  },
  ()=>r.strain?'A low rate, open money and a peg cannot last together.':r.low?'The home rate can stay low for the slump.':'The home rate follows the partner, even in a slump.',
 ],950);
}
function peg(g,c){
 const r=defence(c);
 g.slab(0,0,8.6,3,C.floor,.1);
 g.link([-4,0],[4,0],C.dark,.09);
 const coin=g.disc(0,.1,0,.65,.5,C.blue);
 const lock=padlock(g,0,.62,0,C.lilac);
 const traders=[0,1,2].map(i=>g.person(-1.4+i*1.4,3.2,C.off));
 g.label('Pegged currency',0,0,-2.4);
 const rate=g.label(c.rise?'Home rate raised':'Home rate unchanged',0,0,-3.9,c.rise?'blue':'');
 return steps(r,c.task?tasks[c.task].solved(c,c):r.holds,'The line is the fixed exchange rate. Traders bet it will move.',[
  ()=>{rate.set(c.rise?'Home rate raised':'Home rate unchanged',c.rise?'blue':'');return c.rise?'Holding the currency now pays more, and borrowers feel the pain.':'Holding the currency pays no more than before.'},
  a=>{traders.forEach((o,i)=>{const to=[o.position.x,0,r.holds?3.2:1.8];if(a)g.move(o,to,450,.5);else o.position.set(...to)});
   return r.holds?'Traders expect the rate to stay, so the bet looks poor.':c.rise?'Traders expect a U-turn, so they keep selling.':'With nothing to reward holding it, traders keep selling.'},
  a=>{
   if(!r.holds){lock.visible=false;const to=[-3.2,.1,0];if(a)g.move(coin,to,700);else coin.position.set(...to)}
   return r.holds?'The peg holds.':'The peg breaks and the currency slides.';
  },
 ],950);
}
export const miss={
 slump:(s,c)=>({none:'Nothing is given up, so money leaves for the higher rate and the peg strains.',peg:'Dropping the fixed rate frees the home rate, but the round asked to keep the peg.',open:'Limiting money frees the home rate, but the round asked to keep money moving freely.',own:'Following the partner keeps peg and open money, but gives up the low rate the round asked for.'})[c.drop],
 defend:(s,c)=>!c.rise?'The home rate did not rise. '+(c.want==='break'?'The case asks for a break despite a sharp rise.':'Traders have no new reason to hold the currency.'):c.want==='hold'?'Traders expect the government to turn back, so the sharp rise does not stop them selling.':'Traders believe the rise will last, so the bet against the peg fails.',
};
