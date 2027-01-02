// Yearly dots around a climbing trend, averaged over longer windows, and land against sea.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
const NOISE=[.05,-.1,0,.12,-.08,.02,-.12,.1,.03,-.05,.14,-.1,0,.06,-.08,.1,-.02,-.12,.08,.32];
// Illustrative warming above the late 1800s over twenty years; the last year is a warm spike.
export const series=level=>NOISE.map((n,i)=>(level==='over'?1.46:1.06)+i*.018+n);
export function judge({level='under',window=1}){
 const last=series(level).slice(-window),mean=last.reduce((a,b)=>a+b,0)/last.length;
 return {mean,over:mean>1.5,truth:series(level).reduce((a,b)=>a+b,0)/20>1.5};
}
const AREA={world:1.4,land:2,sea:1.1};
export const tasks={
 limit:{
  make:r=>({task:'limit',level:pick(r,['under','over']),window:1,call:'crossed',show:['window','call']}),
  q:()=>'The latest year is above 1.5 °C. Judge the Paris limit the way it is read.',
  solved:(s,c)=>c.window===20&&c.call===(judge(c).truth?'crossed':'not'),
  answer:s=>({window:20,call:s.level==='over'?'crossed':'not'}),
  why:s=>'The limit is read as a long average of about twenty years. Here that average is '+(s.level==='over'?'above':'below')+' the line.',
  real:'One year includes natural swings on top of the trend.'},
 place:{
  make:r=>({task:'place',who:pick(r,['inland','sailor']),area:'world',show:['area']}),
  q:s=>s.who==='inland'?'Someone lives far inland. Pick the figure closest to the warming around them.':'Someone works far out on the open ocean. Pick the figure closest to the warming around them.',
  solved:(s,c)=>c.area===(s.who==='inland'?'land':'sea'),
  answer:s=>({area:s.who==='inland'?'land':'sea'}),
  why:s=>s.who==='inland'?'Land warms faster: drying ground has less water to evaporate, so more heat stays.':'Over water much heat goes into evaporation, so the sea warms less than land.',
  real:'The global average is mostly ocean.'},
};
export const miss={
 limit:(s,c)=>c.window!==20?'A window of '+c.window+(c.window>1?' years':' year')+' still carries natural swings, so it is not how the long-average limit is read.'
  :judge(c).truth?'The twenty-year average is above the line, so the limit read this way has been crossed.':'The twenty-year average is still below the line, even though the latest year is above it.',
 place:(s,c)=>c.area==='world'?'The world figure is mostly ocean with some land mixed in, so it does not describe this particular place well.'
  :s.who==='inland'?'Sea warming is the smaller figure. Far from water, the land around this person warms faster.':'Land warming is larger than what happens over open water, where evaporation takes up heat.',
};
export const figures={window:{level:'under',window:1,show:['window']}};
export const button='Average the years';
export const settings=s=>shown([
 ['window','Years averaged',[[1,'1'],[5,'5'],[20,'20']]],
 choices('call','The limit is',{crossed:'Crossed',not:'Not crossed'}),
 choices('area','Figure for',{world:'Whole world',land:'Land',sea:'Ocean'}),
],s);
function curve(g,c){
 const r=judge(c),ys=series(c.level||'under');
 const X=i=>-4.6+i*.485,Y=v=>.1+(v-.8)*2.2;
 const rail=g.group(0,Y(1.5),0);g.box(rail,9.8,.07,.07,.02,g.mat(C.red),0,0,0);
 g.label('<span style="color:'+C.red+'">▬</span> 1.5 °C',-3.6,0,-4.8);g.label('Years →',0,0,2.6);
 const tag=g.label('',2,0,-4.8,'num none');
 const dots=[];
 const events=[
  a=>{ys.forEach((v,i)=>{const o=g.ball(X(i),Y(v),0,C.steel,.17);dots.push(o);if(a)g.hop(o)});return 'Each dot is one year. They jump about a climbing trend.'},
  a=>{dots.slice(-c.window).forEach(o=>{o.m.color.set(C.blue);if(a)g.hop(o)});return c.window===1?'Only the latest year is read, a warm spike.':'The latest '+c.window+' years, in blue, are averaged.'},
  a=>{const w=Math.max(.4,(c.window-1)*.485+.4),bar=g.group(X(19-(c.window-1)/2),Y(r.mean),.35);g.box(bar,w,.14,.14,.03,g.mat(C.blue),0,0,0);
   if(a){bar.position.y=Y(ys[19]);g.move(bar,[X(19-(c.window-1)/2),Y(r.mean),.35],700)}tag.set(r.mean.toFixed(2)+' °C','num');return 'This average is '+(r.over?'above':'below')+' the red line.'},
 ];
 if(c.task)events.push(()=>c.window===20?r.truth===(c.call==='crossed')?'Your verdict matches the long average.':'The long average says otherwise.':'A short window is still mostly weather.');
 return steps(r,c.task?tasks.limit.solved(c,c):!r.over||c.window===20,'Watch the latest year, and what averaging does to it.',events,1100);
}
function map(g,c){
 const xs={world:0,land:-3.4,sea:3.4};
 g.slab(-3.4,0,3,2.4,C.wood,.1);g.slab(3.4,0,3,2.4,C.sky,.1);g.slab(0,0,3,2.4,C.mist,.1);
 g.label('Land',-3.4,0,2.4);g.label('World',0,0,2.4);g.label('Ocean',3.4,0,2.4);
 g.person(c.who==='inland'?-4.4:4.4,.4,C.purple);
 const tag=g.label('',0,0,-3.8,'num none');
 const col=(k,a)=>{const h=AREA[k]*1.3,o=g.group(xs[k]+(k==='land'?.3:k==='sea'?-.3:0),.1,-.3);g.box(o,1,h,.8,.04,g.mat(k===c.area?C.blue:C.grey),0,h/2,0);if(a)g.tween(500,q=>o.scale.y=q||.001)};
 const events=[
  a=>{col('land',a);return 'Dry ground has little water to evaporate, so it heats fast.'},
  a=>{col('sea',a);return 'At sea, much heat goes into evaporation.'},
  a=>{col('world',a);tag.set('World: mostly ocean','num');return 'The world figure sits between, nearer the ocean.'},
  ()=>c.area===(c.who==='inland'?'land':'sea')?'The blue figure fits where this person is.':'The blue figure describes somewhere else.',
 ];
 return steps({},tasks.place.solved(c,c),'The purple person is '+(c.who==='inland'?'far inland.':'far out at sea.')+' Which figure fits?',events,1100);
}
export const timeline=(g,c)=>c.task==='place'?map(g,c):curve(g,c);
