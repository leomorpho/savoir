// Two economies as circles and a trade band between them. Pure rules, then the map.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,toggle} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
const STEPS=['Next door','Same region','Across the world'],SPOTS=[-.5,1.4,3.5];
// Illustrative: trade rises with both sizes and falls with the full cost of dealing, which has a part freight never touches.
export function sim({far=0,cheap=false,size=2}){
 const freight=far*(cheap?.25:1),other=far;
 return {freight,other,trade:4*size/(1+freight+other)};
}
const MARKETS=['X','Y','Z'];
export const tasks={
 pair:{
  make:r=>{const [p,q,far]=pick(r,[[1,5,1],[2,3,2],[1,6,1],[1,3,2]]);return {task:'pair',a:{size:p,far:0},b:{size:q,far},guess:0,show:['guess']}},
  q:s=>'Your economy can trade with partner P (size '+s.a.size+', '+STEPS[s.a.far].toLowerCase()+') or partner Q (size '+s.b.size+', '+STEPS[s.b.far].toLowerCase()+'). Other things equal, with which would you expect more trade?',
  solved:(s,c)=>c.guess===(sim(c.a).trade>sim(c.b).trade?1:2),
  answer:s=>({guess:sim(s.a).trade>sim(s.b).trade?1:2}),
  why:s=>'Partner '+(sim(s.a).trade>sim(s.b).trade?'P':'Q')+' wins once size and the whole cost of distance are weighed together. Neither alone settles it.',
  real:'Size and distance are strong tendencies, not a rule for every pair.'},
 cost:{
  make:r=>({task:'cost',offset:pick(r,[0,1,2]),market:0,show:['market']}),
  q:()=>'A firm can sell to three equally large countries with the same freight price. One shares a language and time zone, one shares only a language, one shares neither. Which costs least to deal with?',
  solved:(s,c)=>c.market===bestMarket(c.offset)+1,
  answer:s=>({market:bestMarket(s.offset)+1}),
  why:()=>'Freight is the same, so the difference is what freight prices do not show: time zones, language, contracts and trust.',
  real:'Check the whole cost of dealing in a market, not only shipping.'},
};
// layers above freight: time zone, language, contracts and trust
export const hidden=offset=>[0,1,2].map(i=>[[0,0,1],[1,0,1],[1,1,1]][(i+offset)%3]);
export function bestMarket(offset){const h=hidden(offset).map(x=>x.reduce((a,b)=>a+b));return h.indexOf(Math.min(...h))}
export const figures={
 apart:{far:0,cheap:false,size:2,show:['far']},
 freight:{far:2,cheap:false,size:2,show:['cheap']},
};
export const button='Send the goods';
export const settings=s=>shown([
 options('far','Distance',STEPS),
 toggle('cheap','Freight','Dear','Cheap'),
 options('guess','More trade',['Choose','Partner P','Partner Q']),
 options('market','Cheapest to serve',['Choose',...MARKETS]),
],s);
const country=(g,x,z,size,col)=>g.disc(x,0,z,.4+.2*size,.25,col);
function flow(g,from,to,amount,animate,col){
 const width=Math.min(1.3,amount*.17);
 const band=g.link(from,to,C.pale,width);
 const n=Math.max(1,Math.round(amount/2));
 for(let i=0;i<n;i++){
  const b=g.group(from[0],.3,from[1]);g.box(b,.3,.3,.3,.04,g.mat(col),0,0,0);
  const f=(i+1)/(n+1),end=[from[0]+(to[0]-from[0])*f,.3,from[1]+(to[1]-from[1])*f];
  if(animate)g.move(b,end,800,.6);else b.position.set(...end);
 }
 return band;
}
export function timeline(g,c){
 if(c.task==='pair')return pair(g,c);
 if(c.task==='cost')return market(g,c);
 const r=sim(c),x=SPOTS[c.far];
 country(g,-3.8,0,2,C.cyan);country(g,x,0,c.size,C.purple);
 g.label('Home',-3.8,0,-2.4);g.label('Partner',x,0,-2.4);
 const band=g.label('',(x-3.8)/2,0,2.2,'num none');
 const events=[
  a=>{
   const h=.35;
   for(let i=0;i<c.far;i++){g.box(g.group(0,0,0),.1,h,2.4,.02,g.mat(C.gold),-2.6+i*1.5+.8,h/2,0)}
   return c.far?'Time zones, language and contracts make a far deal harder, whatever freight costs.':'Next door, few extra barriers stand in the way.';
  },
  a=>{
   flow(g,[-3,0],[x-1,0],r.trade,a,C.blue);
   band.set('Trade '+r.trade.toFixed(1),'num');
   return c.cheap&&c.far?'Cheap freight thickens the band, but the other costs stay.':'The band shows how much trade fits this distance.';
  },
 ];
 events.push(()=>c.far?'Far partners trade less even when shipping is cheap.':'Close partners of the same size trade the most.');
 return steps(r,true,'Two economies of the same size. Watch the trade band.',events,1200);
}
function pair(g,c){
 const p=sim(c.a),q=sim(c.b);
 country(g,0,.3,2,C.cyan);g.label('Home',0,0,-1.9);
 const X=[-1.4-c.a.far*1.1,1.4+c.b.far*1.1];
 country(g,X[0],.3,c.a.size,C.purple);country(g,X[1],.3,c.b.size,C.pink);
 g.label('P · size '+c.a.size,X[0],0,2.5);g.label('Q · size '+c.b.size,X[1],0,2.5);
 const tags=[g.label('',-2.2,0,-2.9,'num none'),g.label('',2.2,0,-2.9,'num none')];
 const events=[[p,0,'P'],[q,1,'Q']].map(([v,i,n])=>a=>{
  flow(g,[0,.3],[X[i],.3],v.trade*1.2,a,C.blue);
  tags[i].set(n+' '+v.trade.toFixed(1),'num');
  return 'Trade with '+n+' reflects its size and how far away it is.';
 });
 const ok=tasks.pair.solved(c,c);
 events.push(()=>ok?'You picked the thicker band.':c.guess?'The other band is thicker.':'No partner chosen. Compare the two bands.');
 return steps(c,ok,'Bigger circles are bigger economies. Which band will be thicker?',events,1100);
}
function market(g,c){
 const h=hidden(c.offset),X=i=>(i-1)*3.4,colours=[C.sky,C.lilac,C.blush];
 const stacks=h.map((layers,i)=>{
  g.slab(X(i),0,2.4,1.9,C.mist,.12);
  g.box(g.group(X(i),.12,0),1.5,.8,1.1,.05,g.mat(C.steel),0,.4,0);
  g.label(MARKETS[i],X(i),0,2.1);
  return layers;
 });
 g.label('Grey: freight, equal everywhere',0,0,3.6);
 if(c.market)g.disc(X(c.market-1),.14,1.15,.28,.14,C.blue);
 const names=['Time zone','Language','Contracts'];
 const events=names.map((name,k)=>a=>{
  stacks.forEach((layers,i)=>{
   if(!layers[k])return;
   const y=.92+stacks[i].slice(0,k).reduce((n,v)=>n+v,0)*.75,o=g.group(X(i),a?y+2:y,0);
   g.box(o,1.5,.7,1.1,.05,g.mat(colours[k]),0,.35,0);
   if(a)g.move(o,[X(i),y,0],500);
  });
  return name+' adds cost where it differs. Freight does not show it.';
 });
 const best=bestMarket(c.offset),ok=tasks.cost.solved(c,c);
 const tag=g.label('',0,4.6,0,'num none');
 events.push(()=>{tag.set('Lowest: '+MARKETS[best],'num');return ok?'You picked the shortest pile of costs.':c.market?'Another market has a shorter pile of costs.':'No market chosen. Compare the piles.'});
 return steps(c,ok,'Three equal markets, equal freight. Other costs stack on top.',events,1100);
}
export const miss={
 pair:(s,c)=>!c.guess?'No partner was chosen. Weigh each partner’s size against how far away it is.'
  :'Partner '+(c.guess===1?'P':'Q')+' gives the thinner band: its size does not make up for its distance compared with the other partner.',
 cost:(s,c)=>!c.market?'No market was chosen. Add up the costs that freight prices do not show.'
  :'Market '+MARKETS[c.market-1]+' shares less with the firm than another, so its extra costs pile higher even though freight matches.',
};
