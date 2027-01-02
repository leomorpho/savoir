// A plot of land that stays and a brand office that can leave, then 100 of extra pay split three ways.
import {C} from '../../../../cards/stage.js';
import {steps,shown,toggle} from '../../../../cards/steps.js';
import {page} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
export function levy({land,high}){
 const moves=!land&&high;
 return {moves,collected:land?(high?3:1):(high?1:1)};
}
// Of 100 extra pay, tax takes 20. Fast withdrawal takes 60 more of the benefit, slow takes 20.
export function payslip({fast}){
 const lost=fast?60:20;
 return {tax:20,lost,kept:80-lost,reach:fast?2:5};
}
export const tasks={
 base:{
  make(r){const want=pick(r,['stay','shift']);return {task:'base',want,land:want==='shift',high:false,show:['land','high']}},
  q:s=>s.want==='stay'?'Raise a large sum without the taxed thing leaving.':'Show a tax increase that pushes what is taxed out of the country.',
  solved:(s,c)=>c.want==='stay'?c.land&&c.high:!c.land&&c.high,
  answer:s=>({land:s.want==='stay',high:true}),
  why:s=>s.want==='stay'?'Bare land cannot move, so a high tax on it still finds it there.':'Brand fees can carry profit to a low-tax office when the home tax is high.',
  real:'Land valuation is hard, and an owner with little cash may struggle to pay.'},
 taper:{
  make(r){const want=pick(r,['keep','cheap']);return {task:'taper',want,fast:want==='keep',show:['fast']}},
  q:s=>s.want==='keep'?'A parent takes extra shifts while receiving a means-tested benefit. Let the parent keep more of the extra pay.':'A government wants the means-tested benefit to reach fewer homes and cost less. Which withdrawal does that?',
  solved:(s,c)=>c.fast===(c.want==='cheap'),
  answer:s=>({fast:s.want==='cheap'}),
  why:s=>s.want==='keep'?'Slow withdrawal takes less of each extra unit earned, so the parent keeps more.':'Fast withdrawal ends support sooner, so fewer homes get it. Workers then keep less of extra pay.',
  real:'Slower withdrawal softens the trap but costs more. There is no free way to target help.'},
};
export const figures={
 office:{land:false,high:false,show:['high']},
 shifts:{fast:true,show:['fast']},
};
export const button='Send the tax bill';
export const settings=s=>shown([
 toggle('land','Taxed','Profit','Bare land'),
 toggle('high','Rate','Low','High'),
 toggle('fast','Benefit ends','Slowly','Fast'),
],s);
export function timeline(g,c){return c.fast!=null?pay(g,c):map(g,c)}
function map(g,c){
 const r=levy(c);
 g.slab(-2.2,0,6,5.4,C.mist,.1);g.slab(3.8,0,3,5.4,C.mint,.1);
 g.label('Taxing country',-2.2,0,-4.4);g.label('Low tax',3.8,0,-4.4);
 const field=g.slab(-3.6,.2,2.4,2.8,C.wood,.35);
 for(let i=0;i<3;i++)g.box(field,2.1,.1,.18,.04,g.mat(C.green),0,.4,-.8+i*.8);
 const shop=g.group(-.4,.1,.6);g.box(shop,1.4,.9,1.1,.05,g.mat(C.white),0,.45,0);g.box(shop,1.6,.18,1.3,.04,g.mat(C.cyan),0,1,0);
 const office=g.group(3.8,.1,-.6);g.box(office,.9,.9,.9,.05,g.mat(C.purple),0,.45,0);
 g.label('Land',-3.6,0,3.8);g.label('Shop',-.4,0,3.8);g.label('Brand office',3.8,0,3.8);
 const coins=Array.from({length:3},(_,i)=>g.disc(c.land?-3.6:-.4,1.4+i*.26,c.land?.2:.6,.5,.2,C.gold));
 const take=g.label('',-2.2,0,5.4);
 return steps(r,c.task?tasks[c.task].solved(c,c):!r.moves,'Gold coins are '+(c.land?'the value of the land.':'the profit earned by the shop.'),[
  ()=>{return 'A '+(c.high?'high':'low')+' tax falls on '+(c.land?'bare land.':'shop profit.')},
  a=>{if(r.moves){coins.forEach((o,i)=>{const to=[3.8,1.2+i*.26,-.6];if(a)g.move(o,to,700,1.6);else o.position.set(...to)});return 'The shop pays a brand fee, so profit shows up abroad.'}
   if(a)coins.forEach(o=>g.hop(o));return c.land?'The land cannot move or shrink.':'At a low rate there is less reason to move profit.'},
  a=>{take.set(r.collected>1?'Large sum raised':'Small sum raised',r.collected>1?'green':'bad');
   return r.moves?'The high rate raises little, because the profit left.':r.collected>1?'The high rate collects, and the plot is still there.':'Little is collected at this rate.'},
 ],950);
}
function pay(g,c){
 const r=payslip(c),H=v=>v*.04;
 g.slab(-1.8,0,6.4,2.2,C.floor,.1);
 const bar=(x,v,col)=>{const o=g.group(x,.1,0);g.box(o,1.3,1,1.2,.05,g.mat(col),0,.5,0);o.scale.y=H(v);return o};
 const bars=[bar(-3.8,100,C.mute),bar(-1.8,r.tax,C.gold),bar(.2,r.lost,C.red)];
 bars[1].visible=bars[2].visible=false;
 const kept=bar(-3.8,100,C.green);kept.visible=false;
 g.label('Extra 100',-3.8,0,2.6);g.label('Tax',-1.8,0,2.6);g.label('Benefit cut',.4,0,2.6);
 // homes the benefit reaches
 const homes=Array.from({length:5},(_,i)=>{const o=g.group(3.4+(i%2)*1.3,0,-2.8+Math.floor(i/2)*1.6);g.box(o,.8,.6,.8,.04,g.mat(i<r.reach?C.sky:C.grey),0,.3,0);g.box(o,.6,.6,.7,.03,g.mat(C.brown),0,.6,0).rotation.z=Math.PI/4;return o});
 g.label(r.reach+' homes helped',4,0,3.8);
 const left=g.label('',-2,0,4.2);
 return steps(r,c.task?tasks[c.task].solved(c,c):r.kept>=50,'A parent earns 100 more. See where it goes.',[
  a=>{bars[1].visible=true;if(a)g.hop(bars[1]);return 'Income tax takes 20 of the extra pay.'},
  a=>{bars[2].visible=true;if(a)g.hop(bars[2]);return 'The means-tested benefit shrinks by '+r.lost+' as pay rises.'},
  a=>{bars[0].visible=false;kept.visible=true;if(a)g.tween(550,q=>kept.scale.y=H(100-(100-r.kept)*q));else kept.scale.y=H(r.kept);left.set('Keeps '+r.kept,r.kept<50?'bad':'green');
   return r.kept<50?'Only '+r.kept+' of 100 stays, although the tax rate is low.':r.kept+' stays, and the benefit reaches more homes at more cost.'},
 ],950);
}
export const miss={
 base:(s,c)=>c.want==='stay'?(!c.land?'Profit can be shifted through brand fees, so this base is not the one that stays.':'The land stays, but a low rate does not raise the large sum asked for.'):(c.land?'Land cannot leave, however high the rate. Pick a base that can be moved.':'At a low rate there is little gain from moving profit, so it stays put.'),
 taper:(s,c)=>c.want==='keep'?'Fast withdrawal takes 60 of the extra 100 on top of tax, so the parent keeps only 20.':'Slow withdrawal keeps support going to more homes, so it costs more.',
};
