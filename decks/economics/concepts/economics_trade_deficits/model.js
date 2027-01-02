// Goods come in and claims go out. How the gap is funded decides what happens when lenders leave. Pure rules, then the ledger.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options} from '../../../../cards/steps.js';
import {page} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
// funding 0: short loans in foreign money. 1: long investment. use 0: property boom. 1: new plants.
export function sim({funding=0,use=0,gap=20}){
 const pulled=funding===0;
 return {claims:gap,stop:pulled,productive:use===1};
}
// share 0: households get a small part of income. 1: a larger part. 2: the economy makes less.
export function surplus({share=0,home=70}){
 const output=share===2?90:100,spend=share===1?Math.min(100,home+20):share===2?home-10:home;
 return {output,spend,abroad:Math.max(0,output-spend)};
}
export const tasks={
 stop:{
  make:r=>({task:'stop',gap:pick(r,[10,20,30]),funding:0,use:0,show:['funding','use']}),
  q:s=>'A country imports $'+s.gap+' more than it exports. Lenders may refuse to renew. How can the gap fund lasting capacity and not face a sudden stop?',
  goals:[
   {t:'lenders cannot pull the money out overnight',ok:c=>!sim(c).stop},
   {t:'the money builds something that produces',ok:c=>sim(c).productive}],
  solved:(s,c)=>!sim(c).stop&&sim(c).productive,
  answer:()=>({funding:1,use:1}),
  why:()=>'Long investment stays when lenders get nervous, and new plants produce what can help repay. Short foreign loans can leave at once.',
  real:'Ask what the money funds and how it is owed. Equal gaps can carry very different risk.'},
 surplus:{
  make:r=>({task:'surplus',home:pick(r,[60,70,75]),share:0,show:['share']}),
  q:s=>'A country makes 100, and households and firms at home buy '+s.home+'. The rest goes abroad because households get a small share of income. Which change sells less abroad without making less?',
  solved:(s,c)=>c.share===1,
  answer:()=>({share:1}),
  why:()=>'A larger share of income lets households buy more of what is made, so less has to be sold abroad. Making less also shrinks it, by losing output.',
  real:'This account of surpluses is one explanation, and it is debated.'},
};
export const figures={fund:{funding:0,use:0,gap:20,show:['funding']}};
export const button='Follow the money';
export const settings=s=>shown([
 options('funding','Funded by',['Short loans','Long investment']),
 options('use','Money builds',['Property boom','New plants']),
 options('share','Households',['Small share','Larger share','Make less']),
],s);
const box=(g,x,y,z,col,w=.6)=>{const o=g.group(x,y,z);g.box(o,w,.45,w,.05,g.mat(col),0,.22,0);return o};
export function timeline(g,c){
 if(c.task==='surplus')return out(g,c);
 const r=sim(c),n=Math.round((c.gap||20)/10)+1;
 g.slab(0,0,3,3,C.pale,.2);g.label('Country',0,0,-2.7);g.label('Abroad',-4,0,-2.7);
 const claim=g.label('',3.6,0,3.5,'num none');
 const papers=[],move=(a,o,x,y,z)=>{if(a)g.move(o,[x,y,z],600,.7);else o.position.set(x,y,z)};
 const events=[
  a=>{
   for(let i=0;i<n;i++){const o=box(g,-4.6,0,-1+i*.75,C.cyan);move(a,o,-.9+(i%2)*.75,.22,-.8+i*.65)}
   return 'Goods arrive now. The country buys more than it sells.';
  },
  a=>{
   for(let i=0;i<n;i++){const p=page(g,.8,1,-1+i*.8,c.funding?C.mint:C.blush,{w:.6,h:.8,lines:2});move(a,p,3.6+(i%2)*.4,.5,-1.2+i*.8);papers.push(p)}
   claim.set('Claims $'+c.gap,'num');
   return (c.funding?'Foreigners hold long-term stakes':'Foreigners hold short loans in their own money')+' for the goods.';
  },
  a=>{
   if(c.use){const plant=box(g,.4,.25,.5,C.purple,1.1);plant.scale.y=2;g.box(plant,.25,.9,.25,.04,g.mat(C.steel),.3,.7,0)}
   else for(let i=0;i<2;i++){const h=box(g,-.6+i*1.3,.25,.6,C.gold,.8);h.scale.y=2.3-i*.5}
   return c.use?'The money builds plants that can produce.':'The money inflates a property boom.';
  },
  a=>{
   if(r.stop){papers.forEach((p,i)=>move(a,p,-5,.5,1.5+i*.5));
    g.label('Lenders leave',-3.8,0,4.4,'bad');return 'Lenders will not renew. The country cannot print this foreign money.'}
   return 'Lenders cannot pull long-term stakes out overnight.';
  },
 ];
 const ok=c.task?tasks.stop.solved(c,c):!r.stop;
 events.push(()=>r.stop?'A sudden stop: same gap, but now the money is gone.':ok?'Same gap, steadier funding and lasting plants.':c.task?'Steadier funding, but the money did not build capacity.':'Same gap, no sudden stop.');
 return steps(r,ok,'A trade deficit: follow what comes in and what goes out.',events,1200);
}
// Output as a tall column: what home buys in green, what goes abroad in gold.
function out(g,c){
 const r=surplus(c),H=5/100;
 g.slab(-1.8,0,2.2,1.8,C.floor,.12);g.slab(2.8,0,2.2,1.8,C.floor,.12);
 const col=(x,y,h,colour)=>{const o=g.group(x,y,0);g.box(o,1.4,1,1.1,.05,g.mat(colour),0,.5,0);o.scale.y=Math.max(.01,h);return o};
 const home=col(-1.8,.12,c.home*H,C.green),rest=col(-1.8,.12+c.home*H,(100-c.home)*H,C.gold);
 g.label('Made',-1.8,0,2.2);g.label('Sold abroad',2.8,0,2.2);
 const abroad=col(2.8,.12,(100-c.home)*H,C.gold);
 const num=g.label('Abroad '+(100-c.home),0,0,4,'num');
 const grow=(a,o,h)=>{const from=o.scale.y,to=Math.max(.01,h);if(a)g.tween(600,q=>o.scale.y=from+(to-from)*q);else o.scale.y=to};
 const events=[
  a=>'Households get a small share of income, so much is left unsold.',
  a=>{
   const take=r.spend,rise=(r.output-r.spend)*H;
   grow(a,home,take*H);
   if(a)g.move(rest,[-1.8,.12+take*H,0],600);else rest.position.y=.12+take*H;
   grow(a,rest,rise);grow(a,abroad,rise);
   num.set('Abroad '+r.abroad,'num');
   return c.share===1?'With a larger share, households buy more at home.':c.share===2?'The economy makes less, and spends less too.':'Nothing changes: the excess still leaves.';
  },
 ];
 const ok=tasks.surplus.solved(c,c);
 events.push(()=>ok?'Less goes abroad, and the economy still makes 100.':r.output<100?'Less went abroad only because less was made.':'Home demand stayed low, so the excess still leaves.');
 return steps(r,ok,'Green is bought at home, gold is sold abroad.',events,1300);
}
export const miss={
 stop:(s,c)=>sim(c).stop?'Short loans in foreign money can leave when lenders refuse to renew, and the country cannot print what it owes.'
  :'The money is steady, but a property boom builds little that can produce and help repay it.',
 surplus:(s,c)=>c.share===2?'Making less does shrink what goes abroad, but it gives up output. Let households buy more of it instead.'
  :'Households still get a small share of income, so the same excess goes abroad.',
};
