// A factory that speeds up beside a quartet that cannot. Pure rules, then the bench, the players and their price tags.
import {C} from '../../../../cards/stage.js';
import {steps,shown,place} from '../../../../cards/steps.js';
import {pick,money} from '../../kit.js';
const OLD=10,PLAYERS=4,EXTRA=20;
// speed: factory output per worker. pay: what the quartet offers. cut: what is taken out of a hospital bill.
export function sim({speed=1,pay='match',players=4,cut='none'}){
 const outside=OLD*speed,wage=pay==='old'?OLD:pay==='half'?OLD*(1+speed)/2:outside;
 const stays=wage>=outside;
 return {outside,wage,stays,played:stays?players:0,box:outside/speed,concert:wage*players,
  bill:(cut==='pay'?OLD*PLAYERS:outside*(cut==='care'?2:PLAYERS))+(cut==='extra'?0:EXTRA)};
}
export const tasks={
 stay:{
  make:r=>({task:'stay',speed:pick(r,[2,3,4]),pay:'old',players:4,show:['pay','players']}),
  q:s=>'Each factory worker now makes '+s.speed+' times as much and earns '+money(OLD*s.speed)+'. The piece needs four players. Keep the whole quartet playing it.',
  solved:(s,c)=>c.pay==='match'&&c.players===4,
  answer:()=>({pay:'match',players:4}),
  why:s=>'The players can earn '+money(OLD*s.speed)+' elsewhere. The piece still takes four of them, so its price rises with pay.',
  real:'The same pressure reaches work such as nursing and teaching, where time with a person is much of the service.'},
 bill:{
  make:r=>({task:'bill',speed:pick(r,[2,3]),pay:'match',cut:'none',cause:pick(r,['Extra paperwork','Weak competition']),show:['cut']}),
  q:s=>'A ward needs the same four staff per patient while pay elsewhere rises. Part of its bill comes from: '+s.cause.toLowerCase()+'. Cut only what slow productivity does not explain.',
  solved:(s,c)=>c.cut==='extra',
  answer:()=>({cut:'extra'}),
  why:s=>'Four staff at matching pay is the slow-productivity part. '+s.cause+' is a separate cause that can be challenged.',
  real:'Ask whether the same service could use much less labour, and what else is driving the bill.'},
};
export const figures={pace:{speed:1,pay:'match',players:4,show:['speed']}};
export const button='Speed up the factory';
export const settings=s=>shown([
 ['speed','Factory speed',[[1,'1×'],[2,'2×'],[4,'4×']]],
 ['pay','Quartet pays',[['old','Old pay'],['half','Half a raise'],['match','Match']]],
 ['players','Players',[[2,'2'],[4,'4']]],
 ['cut','Cut from the bill',[['none','Nothing'],['pay','Staff pay'],['care','Two of the staff'],['extra','The other cause']]],
],s);
function ward(g,c){
 const r=sim(c),base=sim({...c,cut:'none'}),H=v=>v/30;
 g.slab(-2.2,0,4.4,3,C.mist,.12);
 const staff=[0,1,2,3].map(i=>g.person(-3.7+i,.2,C.cyan));
 g.label('Same four staff',-2.2,0,2.4);
 const column=(pay,extra)=>{const o=g.group(2.6,0,0);
  g.box(o,1.5,H(pay),1.2,.04,g.mat(C.blue),0,H(pay)/2,0);
  if(extra)g.box(o,1.5,H(extra),1.2,.04,g.mat(C.gold),0,H(pay)+H(extra)/2,0);return o};
 let col=column(OLD*PLAYERS,EXTRA);
 const tag=g.label('Bill '+money(OLD*PLAYERS+EXTRA),2.6,0,2.4,'num');
 g.label('<span style="color:'+C.blue+'">■</span> staff pay',-2.6,0,-3.2);
 g.label('<span style="color:'+C.gold+'">■</span> '+c.cause.toLowerCase(),1.6,0,-3.2);
 const swap=(pay,extra)=>{g.remove(col);col=column(pay,extra)};
 const events=[
  a=>{swap(base.outside*PLAYERS,EXTRA);tag.set('Bill '+money(base.bill));if(a)g.hop(col);return 'Pay elsewhere rises to '+money(base.outside)+'. Four staff still serve one ward.'},
  a=>{
   const gone=c.cut==='pay'?4:c.cut==='care'?2:0;
   staff.slice(4-gone).forEach((p,i)=>place(g,p,-3.7+i,0,3.6,a));
   swap(c.cut==='pay'?OLD*PLAYERS:base.outside*(4-gone),c.cut==='extra'?0:EXTRA);
   tag.set('Bill '+money(r.bill));
   return c.cut==='none'?'Nothing is cut.':c.cut==='extra'?'The other cause is removed. Staff and pay stay.':c.cut==='pay'?'Pay is held down, so the staff leave for better offers.':'Two staff go, and care goes with them.';
  },
 ];
 events.push(()=>c.cut==='extra'?'What is left is the price of hands-on work at today’s pay.':c.cut==='none'?'The bill still holds a cause that slow productivity does not explain.':'The bill is smaller, but the same care is no longer there.');
 return steps(r,c.cut==='extra','The blue part of the bill is staff pay. The gold part has another cause.',events,900);
}
export function timeline(g,c){
 if(c.task==='bill')return ward(g,c);
 const r=sim(c),{players=4,speed}=c;
 g.slab(-2.6,-.4,3.8,3.4,C.mist,.12);g.slab(2.6,-.4,3.8,3.4,C.pale,.12);
 g.label('Factory',-2.6,0,-3);g.label('Quartet',2.6,0,-3);
 const worker=g.person(-3.6,.2,C.cyan);
 const boxes=n=>Array.from({length:n},(_,i)=>g.box(g.group(-2.4+(i%2)*.85,.12,-1+Math.floor(i/2)*.9),.7,.55,.7,.05,g.mat(C.wood),0,.28,0).parent);
 boxes(1);
 const who=Array.from({length:players},(_,i)=>g.person(1.5+(i%2)*1.5,-1+Math.floor(i/2)*1.4,C.purple));
 const boxTag=g.label('Box '+money(OLD),-2.6,0,2.3,'num'),showTag=g.label('Show '+money(OLD*players),2.6,0,2.3,'num');
 const events=[
  a=>{boxes(speed).forEach(b=>a&&g.hop(b));return speed===1?'The factory makes one box per worker, as before.':'Each factory worker now makes '+speed+' boxes in the same time.'},
  a=>{if(a)g.hop(worker);boxTag.set('Box '+money(r.box));return 'Factory pay is '+money(r.outside)+'. A box still costs '+money(r.box)+' of labour.'},
  a=>{
   if(!r.stays)who.forEach((p,i)=>place(g,p,-3.6+i*.8,0,3.4,a));
   showTag.set(r.stays?'Show '+money(r.concert):'No show',r.stays?'num':'num bad');
   return r.stays?'The quartet pays '+money(r.wage)+' each. The players stay.':'The quartet pays '+money(r.wage)+' each. The players leave for better pay.';
  },
 ];
 const task=tasks[c.task],ok=task?task.solved(c,c):true;
 events.push(()=>!r.stays?'Holding pay down empties the stage.':players<4?'Two players stay, but this is no longer the quartet’s piece.':speed===1?'Nothing sped up, so a show still costs 4 boxes, as before.':'The same piece now costs '+r.concert/r.box+' boxes. It cost 4 before.');
 return steps(r,ok,'Watch how many boxes one worker makes, and what one show costs.',events,900);
}
export const miss={
 stay:(s,c)=>c.pay!=='match'?'The offer is below the '+money(OLD*c.speed)+' the players can earn elsewhere, so they leave and nothing is played.':c.players!==4?'Two players cannot play a piece written for four. Cutting the service is not the same piece at a lower price.':'',
 bill:(s,c)=>({none:'The bill still includes '+c.cause.toLowerCase()+', which slow productivity does not explain and could be challenged.',pay:'Holding pay down loses the staff to better paid work elsewhere. It does not make care take less time.',care:'Removing two staff lowers the care given. The other cause is still in the bill.',extra:''})[c.cut],
};
