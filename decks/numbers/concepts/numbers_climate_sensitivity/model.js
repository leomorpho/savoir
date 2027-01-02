// A planet, its ice and its thermometer after CO2 has doubled. Pure rules, then the globe.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,toggle} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
// Illustrative: the direct effect is a little over one degree, feedbacks add the rest.
export function sim({feedback=true,total=3}){
 return {direct:1.2,total:feedback?total:1.2};
}
export const tasks={
 change:{
  make:r=>({task:'change',want:pick(r,[0,1]),change:0,show:['change']}),
  q:s=>s.want?'You want the warming per doubling of CO2, the sensitivity, to be different. Which kind of difference does that?':'Two studies agree on the sensitivity but differ on the temperature in 2100. What difference between them could explain it?',
  solved:(s,c)=>c.change===c.want+1,
  answer:s=>({change:s.want+1}),
  why:s=>s.want?'Sensitivity is set by how strongly feedbacks amplify the push. A different path changes the push, not the response to a doubling.':'How much is emitted decides the 2100 temperature. The sensitivity to a doubling stays the same.',
  real:'Sensitivity is not tied to a date or to one emissions path.'},
 reading:{
  make:r=>({task:'reading',total:pick(r,[3,4]),held:false,when:0,show:['held','when']}),
  q:s=>'A study gives a sensitivity of about '+s.total+' °C. Which CO2 history and which moment does that number describe?',
  goals:[
   {t:'CO2 doubles and stays there',ok:c=>c.held},
   {t:'the planet has had time to adjust',ok:c=>c.when===1}],
  solved:(s,c)=>c.held&&c.when===1,
  answer:()=>({held:true,when:1}),
  why:()=>'It is the long-run warming after a lasting doubling. The planet takes centuries to adjust, so a single year such as 2100 is a different question.',
  real:'A temperature for a date needs an emissions path as well.'},
};
export const figures={feed:{feedback:false,total:3,show:['feedback']}};
export const button='Double the CO2';
export const settings=s=>shown([
 toggle('feedback','Feedbacks','Off','On'),
 options('change','What differs',['Nothing','Emissions path','Feedback strength']),
 toggle('held','CO2','Falls again','Stays doubled'),
 options('when','Moment',['Year 2100','Long run']),
],s);
const grow=(g,o,h,a)=>{const to=Math.max(h,.01);if(!a){o.scale.y=to;return}const from=o.scale.y;g.tween(700,q=>o.scale.y=from+(to-from)*q)};
const column=(g,x,z,col,w=.6)=>{const o=g.group(x,.1,z);g.box(o,w,1,w,.06,g.mat(col),0,.5,0);o.scale.y=.01;return o};
export function timeline(g,c){
 // Where this round's thermometer ends up.
 let end,captions,first,ok,verdict;
 const total=c.total||3,H=1.1;
 const globe=g.ball(-1.9,1.5,0,C.sky,1.5);
 const ice=g.disc(-1.9,2.75,0,.9,.35,C.white);
 const heat=column(g,2.6,0,C.red);
 g.slab(2.6,0,1.4,1.4,C.floor,.1);g.label('Planet',-1.9,0,2.6);g.label('Warming',2.6,0,1.8);
 const tag=g.label('',2.6,0,-3.6,'num none');
 const vapour=Array.from({length:5},(_,i)=>{const o=g.ball(-4+i*1.05,3.6,-1.2,C.mist,.35);o.visible=false;return o});
 const melt=a=>{if(a)g.tween(600,q=>ice.scale.set(1-.6*q,1,1-.6*q));else ice.scale.set(.4,1,.4)};
 const heatTo=(v,a)=>{grow(g,heat,v*H,a);tag.set('+'+v+' °C','num')};
 if(c.task==='change'){
  const pushed=c.change===1?2:total;
  first='Two planets would start alike. Pick what differs.';
  captions=[
   a=>{heatTo(1.2,a);return 'The added CO2 warms the planet directly.'},
   a=>{if(c.change===2){vapour.forEach(o=>o.visible=true);return 'Stronger feedbacks add more heat for the same doubling.'}return c.change===1?'A lower path adds less CO2 over these years.':'Nothing differs between the studies.'},
   a=>{melt(a);heatTo(c.change===2?4:c.change===1?pushed:total,a);return c.change===1?'The 2100 temperature changes. Sensitivity does not.':c.change===2?'The warming per doubling itself is now higher.':'Same response and same temperature.'},
  ];
  ok=tasks.change.solved(c,c);
  verdict=ok?'That difference does exactly what was asked.':'That does not produce the difference asked for.';
  end={total};
 }else{
  const r=sim(c),reading=c.task==='reading';
  const held=reading?c.held:true,long=reading?c.when===1:true;
  const reached=!held?.4:!long?2:r.total;
  first=reading?'Follow what the number is measured on.':'CO2 doubles. Watch the thermometer.';
  captions=[
   a=>{heatTo(1.2,a);return 'The extra gas alone warms a little over one degree.'},
   a=>{if(c.feedback===false)return 'With feedbacks off, ice and vapour do not change.';melt(a);vapour.forEach(o=>o.visible=true);return 'Ice shrinks and warmer air holds more water vapour.'},
   a=>{
    if(!held){vapour.forEach(o=>o.visible=false);heatTo(reached,a);return 'CO2 falls again, so this is not a lasting doubling.'}
    heatTo(reached,a);return !long?'By 2100 the planet has not finished adjusting.':c.feedback===false?'Only the direct warming remains.':'Over centuries the warming reaches the long-run level.';
   },
  ];
  ok=reading?tasks.reading.solved(c,c):true;
  verdict=reading?(ok?'A lasting doubling, read in the long run.':'That is not what sensitivity measures.'):c.feedback===false?'Without feedbacks: only a little over one degree.':'Feedbacks more than double the direct effect.';
  end=r;
 }
 return steps(end,ok,first,[...captions,()=>verdict],1200);
}
export const miss={
 change:(s,c)=>!c.change?'Nothing was changed, so the two studies would agree. Pick what could differ between them.'
  :c.want?'A different emissions path changes how much CO2 is added, not the warming that one doubling brings.':'Changing feedback strength changes the sensitivity itself, which the two studies agree on.',
 reading:(s,c)=>!c.held?'If CO2 falls again, the planet never feels a lasting doubling, which the number assumes.'
  :'The planet takes centuries to adjust, so the number is not the temperature in one year such as 2100.',
};
