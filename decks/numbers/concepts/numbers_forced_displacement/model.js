// The border decides the legal position. Safety and need can stay near home for years.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,place} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';

export const status=crossed=>crossed?'seek':'internal';
export const covers=c=>c.where==='near'&&c.span==='years';
export const tasks={
 status:{
  make:r=>{const crossed=pick(r,[false,true]);return {task:'status',crossed,label:'refugee',show:['label']}},
  q:s=>s.crossed?'A family flees fighting and crosses into a neighbouring country. Which description fits on these facts?':'A family flees fighting to a town inside the same country. Which description fits on these facts?',
  solved:(s,c)=>c.label===status(s.crossed),
  answer:s=>({label:status(s.crossed)}),
  why:s=>s.crossed?'Outside its country, the family may seek protection. Fleeing alone does not settle whether it qualifies.':'Without crossing a border, the family is internally displaced and its government stays responsible.',
  real:'A refugee under the Convention must be outside their own country.'},
 aid:{
  make:r=>({task:'aid',crisis:pick(r,['A war','A long conflict']),where:'far',span:'season',show:['where','span']}),
  q:s=>s.crisis+' uproots many families and is likely to last. Plan support that reaches where most of the need is, for long enough.',
  solved:(s,c)=>covers(c),
  answer:()=>({where:'near',span:'years'}),
  why:()=>'Many people stay inside their country or in neighbouring states, and return waits until danger ends.',
  real:'Few receive resettlement elsewhere.'},
};
export const miss={
 status:(s,c)=>c.label==='refugee'?'Fleeing alone does not make someone a refugee. Check the border first, and whether they qualify.':c.label==='seek'?'This family has not left its country, so it cannot yet seek refugee protection abroad.':'This family has left its country, so it is no longer internally displaced.',
 aid:(s,c)=>c.where==='far'&&c.span!=='years'?'Short help for distant arrivals misses most people and ends while they are still displaced.':c.where==='far'?'The support lasts, but it goes only to the few who travelled far.':'The support is in the right places but stops while the conflict goes on.',
};
export const figures={border:{crossed:false,show:['crossed']}};
export const button='Flee the fighting';
export const settings=s=>shown([
 ['crossed','Safe town is',[[false,'Same country'],[true,'Across border']]],
 choices('label','Description',{refugee:'Refugee',seek:'May seek asylum',internal:'Displaced inside'}),
 choices('where','Support for',{far:'Far arrivals',near:'Home and next door'}),
 choices('span','Lasts',{season:'A season',years:'Years'}),
],s);
export function timeline(g,c){
 if(c.task==='aid')return aid(g,c);
 const crossed=c.crossed,ok=c.task?c.label===status(crossed):true;
 g.slab(-1.5,0,7,7,C.mint,.1);g.slab(3.8,0,3,7,C.wood,.1);
 const edge=crossed?.4:2.2;
 for(let z=-3;z<=3;z+=1)g.slab(edge,z,.18,.6,C.dark,.35);
 g.label('Border',edge,0,-4.6);
 for(let i=0;i<3;i++)g.slab(-3.8+i*.7,-1.6+i*.5,.6,.6,C.red,.5);
 g.label('Fighting',-3.6,0,-3.6);
 g.slab(1.4,1.4,1.4,1.4,C.pale,.3);g.label('Safe town',1.4,0,3.2);
 const a1=g.person(-3,1,C.purple),a2=g.person(-2.3,1.4,C.cyan);
 return steps({},ok,'The family has to leave. Watch which side of the border the safe town lies on.',[
  a=>{place(g,a1,1,.3,1.3,a);place(g,a2,1.8,.3,1.6,a);return 'The family reaches the safe town.'},
  a=>crossed?'It is now outside its country. It may seek protection as a refugee, if it qualifies.':'It is still inside its country, so it is internally displaced. Its government stays responsible.',
  ...(c.task?[a=>ok?'Your description matches what the border shows.':'Your description does not match the side of the border the town is on.']:[]),
 ],1400);
}
function aid(g,c){
 const ok=covers(c);
 const spots=[['At home',-3.6,6],['Next door',0,4],['Far away',3.6,1]];
 for(const [n,x,k] of spots){g.slab(x,-1,3,5,C.mist);g.label(n,x,0,-4.6);for(let i=0;i<k;i++)g.disc(x-.6+(i%2)*1.2,.22,-2.4+Math.floor(i/2)*1.3,.38,.8,C.purple)}
 const time=g.label('Year 1',0,0,4.9);
 return steps({},ok,'Most uprooted people in this sketch are at home or next door.',[
  a=>{for(const x of c.where==='near'?[-3.6,0]:[3.6]){const b=g.slab(x,2.4,2.4,.7,C.gold,.6);if(a)g.hop(b)}return c.where==='near'?'Support goes to people at home and to neighbouring hosts.':'Support goes only to those who arrived far away.'},
  a=>{time.set('Year 4');if(c.span!=='years'){for(const x of c.where==='near'?[-3.6,0]:[3.6])g.slab(x,2.4,2.5,.8,C.off,.75)}
   return ok?'The conflict goes on, and the support is still there.':c.span==='years'?'The support lasts, yet most people never see it.':'The conflict goes on, but the support has stopped.'},
 ],1500);
}
