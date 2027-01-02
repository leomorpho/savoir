// A steel mill feeds machine makers. A tariff moves jobs at both ends. Pure rules, then the yard.
import {C} from '../../../../cards/stage.js';
import {steps,shown,toggle,options} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
const ANSWERS=['Rises','Falls'];
// Illustrative jobs. mill: gained where steel is made. users: lost where steel is used. back: lost to retaliation.
export function sim({tariff=true,mill=5,users=8,back=2}){
 const m=tariff?mill:0,u=tariff?users:0,b=tariff?back:0;
 return {mill:m,users:u,back:b,net:m-u-b};
}
export const tasks={
 net:{
  make:r=>{const [mill,users,back]=pick(r,[[5,8,2],[3,6,2],[9,2,1],[7,3,1]]);return {task:'net',tariff:true,mill,users,back,guess:0,show:['guess']}},
  q:s=>'A steel tariff adds '+s.mill+' jobs at mills. Firms that use steel lose '+s.users+', and retaliation costs exporters '+s.back+'. What happens to total factory jobs?',
  solved:(s,c)=>c.guess===(sim(c).net>0?1:2),
  answer:s=>({guess:sim(s).net>0?1:2}),
  why:s=>'Count all three: '+s.mill+' gained, '+(s.users+s.back)+' lost. The mill alone never tells the total.',
  real:'For jobs, count the users of the taxed input and those hit in return, not only the mill.'},
 gap:{
  make:r=>({task:'gap',share:pick(r,[40,60,70]),policy:0,show:['policy']}),
  q:s=>'A country buys '+s.share+'% of its imports from one rival and spends more than it produces. It wants a smaller total trade deficit. Which change goes to the cause?',
  solved:(s,c)=>c.policy===3,
  answer:()=>({policy:3}),
  why:()=>'Tariffs on one seller mostly move orders to other foreign sellers. The total gap follows how much the country spends compared with what it makes.',
  real:'Depending less on one rival can be a goal of its own, separate from the deficit.'},
};
export const figures={steel:{tariff:false,mill:5,users:8,back:2,show:['tariff']}};
export const button='Set the tariff';
export const settings=s=>shown([
 toggle('tariff','Steel tariff','None','Raised'),
 options('guess','Factory jobs',['Choose',...ANSWERS]),
 options('policy','Change',['Choose','Tax the rival','Tax another seller','Spend less']),
],s);
const factory=(g,x,z,col,w=2)=>{
 const o=g.group(x,0,z),m=g.mat(col);g.box(o,w,1,1.4,.08,m,0,.5,0);
 g.box(o,.3,1.1,.3,.06,g.mat(C.steel),w/2-.4,1.3,-.3);return o;
};
const crate=(g,x,z,col,a)=>{const o=g.group(x,a?3:0,z);g.box(o,.6,.5,.6,.05,g.mat(col),0,.25,0);if(a)g.move(o,[x,0,z],500);return o};
export function timeline(g,c){
 if(c.task==='gap')return gap(g,c);
 const r=sim(c);
 factory(g,-3.8,-1.4,C.cyan);factory(g,.1,-1.4,C.purple);factory(g,3.8,-1.4,C.purple);
 g.label('Steel mill',-3.8,0,-3.9);g.label('Machine makers',2,0,-3.9);
 g.link([-2.6,-1.4],[-1.2,-1.4],C.grey,.35);
 const out=Array.from({length:4},(_,i)=>g.box(g.group(0,0,0),.55,.45,.55,.05,g.mat(C.wood),-.6+i*1.1,.22,1.5));
 g.label('Exports',1.1,0,2.8);
 const a_=g.label('',-3.8,0,4,'num none'),b_=g.label('',2.2,0,4,'num none');
 const events=[
  a=>{
   if(!c.tariff)return 'No tariff. Steel stays cheap, and exports keep moving.';
   for(let i=0;i<Math.min(6,r.mill);i++)crate(g,-4.5+(i%3)*.7,.4+Math.floor(i/3)*.7,C.green,a);
   a_.set('Mill +'+r.mill,'num');
   return 'Imported steel gets dearer, so the home mill wins orders.';
  },
  a=>{
   if(!c.tariff)return 'Machine makers pay the old steel price.';
   for(const x of [.1,3.8]){const tag=g.group(x,a?.5:1.6,-.6);g.box(tag,.8,.5,.15,.04,g.mat(C.gold),0,0,0);if(a)g.move(tag,[x,1.6,-.6],500)}
   return 'Machine makers pay more for steel, and their price tags climb.';
  },
  a=>{
   if(!c.tariff)return 'Partners have nothing to retaliate against.';
   const lost=Math.min(3,Math.ceil((r.users+r.back)/4));
   out.slice(4-lost).forEach(o=>{if(a)g.tween(500,q=>o.scale.setScalar(1-.97*q));else o.visible=false});
   b_.set('Users −'+(r.users+r.back),'num');
   return 'Fewer machines sell, and partners tax exports in return.';
  },
 ];
 const ok=c.task?tasks[c.task].solved(c,c):true;
 const verdict=!c.tariff?'Nothing changed.':(r.net>0?'Net jobs rise by '+r.net:'Net jobs fall by '+-r.net)+': the mill alone does not show it.';
 events.push(()=>c.task?(ok?verdict:'Count the users and retaliation too. '+verdict):verdict);
 return steps(r,ok,c.task?'Follow the jobs at the mill and beyond it.':'Change the tariff and follow the steel.',events,1100);
}
// What the country spends and makes, with imports filling the gap between them, split by seller.
function gap(g,c){
 const share=c.share/100,x0=-4,END=x0+6,H=.8;
 // a bar that grows from its left end
 const seg=(x,w,col,z)=>{const o=g.group(x,0,z);g.box(o,w,H,1.3,.05,g.mat(col),w/2,H/2,0);return o};
 const rival=seg(END,2*share,C.pink,-1.8),other=seg(END+2*share,2*(1-share),C.sky,-1.8);
 g.label('Rival',1.2,0,-3.4);g.label('Other sellers',4,0,-3.4);
 const spend=seg(x0,8,C.gold,.9);seg(x0,6,C.green,3);
 g.label('Spends',-2,0,-.5);g.label('Makes',-2,0,4.4);
 const sum=g.label('',2.6,0,4.4,'num');sum.set('Gap 2','num');
 const set=(a,f)=>a?g.tween(700,f):f(1);
 // widths of the two import pieces after a change, as multiples of what they were
 const to=[null,[.2,(1-.2*share)/(1-share)],[(1-.4*(1-share))/share,.4]][c.policy];
 const move=(a,r,o)=>set(a,q=>{rival.scale.x=1+(r-1)*q;other.scale.x=1+(o-1)*q;other.position.x=END+2*share*rival.scale.x});
 const events=[
  a=>{
   if(c.policy===1){move(a,to[0],1);return 'A tariff on the rival cuts its imports.'}
   if(c.policy===2){move(a,1,to[1]);return 'A tariff on another seller cuts its imports.'}
   if(c.policy===3){set(a,q=>spend.scale.x=1-.1875*q);return 'The country spends less compared with what it makes.'}
   return 'Nothing changes yet.';
  },
  a=>{
   if(c.policy===1){move(a,...to);return 'Buyers turn to other foreign sellers.'}
   if(c.policy===2){move(a,...to);return 'Orders shift to the rival.'}
   if(c.policy===3){move(a,.25,.25);sum.set('Gap 0.5','num');return 'Imports shrink because spending does.'}
   return 'Imports keep filling the same gap.';
  },
 ];
 const ok=tasks.gap.solved(c,c);
 events.push(()=>ok?'The gap shrinks: its cause was spending above output.':c.policy?'Orders moved. The total gap barely changed.':'No change chosen, so the gap stays.');
 return steps(c,ok,'Spending exceeds output. Imports fill the gap.',events,1100);
}
export const miss={
 net:(s,c)=>!c.guess?'No answer was chosen. Add the mill’s gain to the losses at firms that use steel and at exporters.'
  :'The mill gains '+c.mill+', but '+(c.users+c.back)+' jobs go elsewhere. Subtract those losses before saying which way the total moves.',
 gap:(s,c)=>!c.policy?'No change was chosen. The deficit follows how much the country spends compared with what it makes.'
  :'The tariff moves orders between foreign sellers. The country still spends more than it makes, so the total gap barely moves.',
};
