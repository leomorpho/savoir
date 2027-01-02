// Revenue at six rates drawn as a hill of columns. An escape route flattens the far side and moves the top.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,options,toggle} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
const RATES=[0,20,40,60,80,100];
// Illustrative, not estimates of any tax.
export const curve=open=>open?[0,14,22,18,10,0]:[0,15,26,30,22,0];
export function move({at,change}){
 const h=curve(false),to=at+change;
 return {from:h[at],to:h[to],at:to,gain:h[to]-h[at]};
}
export function top({open,rate}){
 const h=curve(open),i=rate+1;
 return {revenue:h[i],best:h[i]===Math.max(...h),peak:RATES[h.indexOf(Math.max(...h))]};
}
export const tasks={
 side:{
  make(r){const at=pick(r,[1,2,4]);return {task:'side',at,change:0,show:['change']}},
  q:s=>'Today’s rate is '+RATES[s.at]+' on a curve that peaks at 60. Which change raises more revenue?',
  solved:(s,c)=>move(c).gain>0&&move(c).at>=0,
  answer:s=>({change:s.at>3?-1:1}),
  why:s=>s.at>3?'The rate is past the peak, so a cut moves toward the top of the hill.':'The rate is below the peak, so a cut would lose revenue and a rise gains it.',
  real:'Finding which side a real tax is on takes evidence about that tax.'},
 escape:{
  make(r){const open=pick(r,[true,false]);return {task:'escape',open,rate:open?3:0,show:['rate']}},
  q:s=>'High earners '+(s.open?'can':'cannot')+' relabel salary as lower-taxed income. Find the rate that collects the most.',
  solved:(s,c)=>top(c).best,
  answer:s=>({rate:s.open?1:2}),
  why:s=>s.open?'With an escape route, income leaves sooner as the rate rises, so the peak is lower: 40 here.':'Without relabelling the base holds up longer, so the peak is higher: 60 here.',
  real:'Law design shapes where the peak sits.'},
};
export const figures={
 hill:{at:4,change:0,show:['change']},
 door:{open:false,rate:2,show:['open']},
};
export const button='Collect the tax';
export const settings=s=>shown([
 choices('change','Rate move',{'-1':'Cut','0':'Keep','1':'Raise'}),
 options('rate','Tax rate',['20','40','60','80']),
 toggle('open','Relabelling','Blocked','Possible'),
],s).map(([k,t,v])=>[k,t,k==='change'?v.map(([x,y])=>[+x,y]).sort((a,b)=>a[0]-b[0]):v]);
export function timeline(g,c){
 const sideways=c.at!=null,open=!sideways&&c.open;
 const heights=curve(open),r=sideways?move(c):top(c),H=v=>.12+v*.12;
 const X=i=>-4.25+i*1.7;
 const bars=heights.map((v,i)=>{g.slab(X(i),0,1.45,1.8,C.floor,.1);const o=g.group(X(i),.1,0);g.box(o,1.1,1,1.1,.05,g.mat(C.sky),0,.5,0);o.scale.y=H(curve(false)[i]);g.label(String(RATES[i]),X(i),0,2.2,'num');return o});
 g.label('Tax rate',0,0,3.9);
 const note=g.label('',0,0,-5);
 const pin=g.ball(X(sideways?c.at:c.rate+1),H(curve(false)[sideways?c.at:c.rate+1])+.8,0,C.blue,.35);
 const jump=(i,h,a)=>{const to=[X(i),H(h)+.8,0];if(a)g.move(pin,to,650,1);else pin.position.set(...to)};
 const ok=c.task?tasks[c.task].solved(c,c):true;
 if(sideways)return steps(r,ok,'Each column is the money a rate raises. The ball marks today’s rate.',[
  ()=>{note.set('Today raises '+r.from);return 'Today’s rate raises '+r.from+'.'},
  a=>{jump(r.at,r.to,a);return c.change?'The rate moves to '+RATES[r.at]+'.':'The rate stays where it is.'},
  ()=>{note.set('Now raises '+r.to,r.gain>0?'green':r.gain<0?'bad':'');return r.gain>0?'This move climbs toward the peak and raises more.':r.gain<0?'This move goes down the hill and raises less.':'Keeping the rate raises the same as before.'},
 ],950);
 return steps(r,ok,'Each column is the money a rate raises. The ball marks the chosen rate.',[
  a=>{bars.forEach((o,i)=>{const from=H(curve(false)[i]),to=H(heights[i]);if(a)g.tween(550,q=>o.scale.y=from+(to-from)*q);else o.scale.y=to});
   jump(c.rate+1,heights[c.rate+1],a);return c.open?'Some income can be relabelled, so high rates collect less.':'Income cannot be relabelled, so more stays in the taxed group.'},
  a=>{const p=heights.indexOf(Math.max(...heights));if(a)g.hop(bars[p]);note.set('Peak is at '+r.peak,'blue');return 'The highest column is now at '+r.peak+'.'},
  ()=>r.best?'The chosen rate sits on the peak.':'The chosen rate raises '+r.revenue+', less than the peak does.',
 ],950);
}
export const miss={
 side:(s,c)=>c.change===0?'Keeping the rate raises the same money. The question asks for a change that raises more.':'Moving from '+RATES[c.at]+' to '+RATES[c.at+c.change]+' takes revenue from '+move(c).from+' to '+move(c).to+', away from the peak.',
 escape:(s,c)=>'At '+RATES[c.rate+1]+' the tax raises '+top(c).revenue+', less than at the peak of '+top(c).peak+'.',
};
