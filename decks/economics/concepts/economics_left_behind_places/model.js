// Two neighbouring districts and their jobs. A job that hops the line is not a new job.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,toggle,choices,place} from '../../../../cards/steps.js';
import {flag} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
// aid: a tax break in the district. rule: which firms get it. hire: whom they must take on. moved and fresh override the usual effect.
export function sim({aid=true,rule='any',hire='anyone',moved,fresh}){
 const m=!aid?0:moved??(rule==='any'?3:0),n=!aid?0:fresh??(rule==='any'?0:2);
 return {moved:m,fresh:n,inside:m+n,outside:-m,net:n,residents:hire==='local'?n:0};
}
const sign=v=>(v>0?'+':v<0?'−':'')+Math.abs(v);
export const tasks={
 area:{
  make:r=>({task:'area',aid:true,...pick(r,[{rule:'any',hire:'anyone'},{rule:'any',hire:'local'},{rule:'new',hire:'anyone'}]),show:['rule','hire']}),
  q:()=>'A district offers a tax break. Make the wider area gain jobs, with residents getting the work.',
  goals:[
   {t:'both districts together gain jobs',ok:c=>sim(c).net>0},
   {t:'residents get the new work',ok:c=>sim(c).residents>0}],
  solved:(s,c)=>tasks.area.goals.every(g=>g.ok(c)),
  answer:()=>({rule:'new',hire:'local'}),
  why:()=>'A break open to any firm can pull work over the line. Reward only work new to the area, and tie it to residents.',
  real:'Real programmes rarely sort moved from new work cleanly, so neighbouring areas need checking.'},
 count:{
  make(r){const [moved,fresh]=pick(r,[[3,0],[2,1],[3,1],[1,2]]);return {task:'count',aid:true,moved,fresh,guess:-1,show:['guess']}},
  q:s=>'After the break, the district records '+(s.moved+s.fresh)+' more jobs. Watch where they came from. How many did the wider area gain?',
  solved:(s,c)=>c.guess===s.fresh,
  answer:s=>({guess:s.fresh}),
  why:s=>'Of the jobs inside the line, '+s.moved+' came from next door. Only work that did not exist nearby adds to the wider area.',
  real:'A count inside a boundary also says nothing about whether residents got the jobs.'},
};
export const miss={
 area:(s,c)=>c.rule==='any'?'A break open to any firm let three jobs hop over from next door. The district gains, but the area as a whole does not.'
  :'The work is new to the area, but nothing ties it to the people living there. Commuters can take it all.',
 count:(s,c)=>c.guess<0?'No count was chosen. Compare the jobs lost next door with the jobs recorded inside the district.'
  :c.guess===s.moved+s.fresh?'That is every job recorded inside the line, including those that only moved in from next door.'
  :'Subtract nothing by guesswork: the gain is the number of cubes that appeared new, not the ones that hopped.',
};
export const figures={break:{aid:false,rule:'any',hire:'anyone',show:['aid']}};
export const button='Open the scheme';
export const settings=s=>shown([
 toggle('aid','Tax break','Off','On'),
 choices('rule','Break goes to',{any:'Any firm',new:'New work only'}),
 choices('hire','Who gets hired',{anyone:'Anyone',local:'Residents'}),
 options('guess','Jobs the area gained',[0,1,2,3,4].map(String)).map((v,i)=>i===2?[[-1,'Choose'],...v]:v),
],s);
export function timeline(g,c){
 const r=sim(c),task=tasks[c.task];
 g.slab(-2.7,0,4.9,5.6,C.mint,.12);g.slab(2.7,0,4.9,5.6,C.mist,.12);
 for(let z=-2.6;z<=2.7;z+=.65)g.slab(0,z,.14,.36,C.night,.2);
 g.label('District',-2.7,0,-3.7);g.label('Next door',2.7,0,-3.7);
 const inside=g.label('',-2.7,0,4.1),outside=g.label('',2.7,0,4.1),total=g.label('',0,2.4,-3.3,'num none');
 const job=(x,z,col)=>{const o=g.group(x,.12,z);g.box(o,.7,.7,.7,.06,g.mat(col),0,.35,0);return o};
 const next=Array.from({length:5},(_,i)=>job(1.4+i%3*1.3,-1.7+Math.floor(i/3)*1.3,C.purple));
 for(let i=0;i<3;i++)g.person(-4.2+i*1.5,1.7,C.cyan);
 let banner;
 const events=[
  a=>{if(c.aid){banner=flag(g,-4.5,-2,C.blue,.12);if(a)g.hop(banner)}return c.aid?'A tax break opens inside the district only.':'No break: the jobs stay where they are.'},
  a=>{for(let i=0;i<r.moved;i++)place(g,next[4-i],-3.8+i*1.3,.12,-1.4,a);
   return r.moved?r.moved+(r.moved>1?' firms hop':' firm hops')+' the line to claim the break.':'No firm moves over from next door.'},
  a=>{for(let i=0;i<r.fresh;i++){const o=job(-3.8+i*1.3,.1,C.green);if(a){o.position.y=2.4;g.move(o,[-3.8+i*1.3,.12,.1],500)}
     if(c.hire==='local'){const dot=g.ball(-4.2+i*1.5,2.15,1.7,C.green,.22);if(a)g.hop(dot)}}
   return r.fresh?'Green cubes are work new to the area.'+(c.hire==='local'?' Residents get it.':''):'No work appears that was not already nearby.'},
  ()=>{inside.set('Jobs '+sign(r.inside),'');outside.set('Jobs '+sign(r.outside),r.outside<0?'bad':'');total.set('Area '+sign(r.net),'num');
   return !c.aid?'Nothing changed in either district.':'District '+sign(r.inside)+', next door '+sign(r.outside)+'. The wider area gains '+r.net+'.'},
 ];
 return steps(r,task?task.solved(c,c):r.net>0,'Purple cubes are jobs next door. Watch what crosses the line.',events,1000);
}
