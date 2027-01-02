import {C} from '../../../../cards/stage.js';
import {steps,choices,shown} from '../../../../cards/steps.js';

const COST=4;
const pick=(r,a)=>a[Math.floor(r()*a.length)];
// Only what is still ahead differs between the two steps. The money spent is lost in both.
export function sim({value,penalty}){
 const finish=value-COST,stop=0-penalty;
 return {finish,stop,best:finish>stop?'finish':'stop'};
}
const why=s=>{const r=sim(s);return 'From now on, finishing nets '+r.finish+' and stopping nets '+r.stop+'. The money already spent is lost either way.'};
export const tasks={
 go:{
  make(r){const value=pick(r,[2,3,6]);return {task:'go',value,penalty:0,spent:6,act:sim({value,penalty:0}).best==='finish'?'stop':'finish',show:['act','spent']}},
  q:s=>'Finishing costs '+COST+' and gives a building worth '+s.value+'. Stopping costs nothing more. Take the better step.',
  solved:(s,c)=>c.act===sim(c).best,
  answer:s=>({act:sim(s).best}),
  why:s=>why(s),
  real:'Anything you could still sell or save belongs in the comparison.'},
 flip:{
  make(r){return {task:'flip',value:pick(r,[2,3]),penalty:0,spent:6,act:'finish',show:['penalty','spent']}},
  q:s=>'The building will be worth '+s.value+' and finishing costs '+COST+'. Make finishing the better next step.',
  solved:(s,c)=>sim(c).best==='finish',
  answer:()=>({penalty:3}),
  why:s=>'A penalty of 3 makes stopping net -3, worse than the '+(s.value-COST)+' from finishing. It is still ahead, so it counts. Past spending does not.',
  real:'A contract penalty or demolition bill is a future cost of stopping.'},
};
export const miss={
 go:(s,c)=>'You chose to '+c.act+'. From here that nets '+sim(c)[c.act]+', but the other step nets '+sim(c)[sim(c).best]+'. The '+c.spent+' already spent is lost in both.',
 flip:(s,c)=>'With a penalty of '+c.penalty+', stopping nets '+sim(c).stop+' and finishing '+sim(c).finish+'. Changing what was spent cannot move either one.',
};
export const figures={worth:{value:3,penalty:0,spent:6,act:'best',show:['value']}};
export const button='Weigh the next step';
export const settings=s=>shown([
 ['value','Finished value',[[3,'3'],[5,'5']]],
 choices('act','Next step',{finish:'Finish',stop:'Stop'}),
 ['penalty','Stop penalty',[[0,'0'],[1,'1'],[3,'3']]],
 ['spent','Already spent',[[2,'2'],[6,'6'],[12,'12']]],
],s);

export function timeline(g,c){
 const r=sim(c),figure=!c.task,act=figure?r.best:c.act;
 // The half-built warehouse stands on a sealed floor holding the spent money.
 g.slab(-2.9,-2.8,4.4,2.6,C.steel,.35);
 const coins=Math.min(c.spent,12);
 for(let i=0;i<coins;i++)g.disc(-4.7+(i%6)*.38,.36,-1.9-Math.floor(i/6)*.4,.15,.12,C.mute);
 for(const x of [-4.4,-3.3,-2.2,-1.1])g.box(g.root,.18,1.2,.18,.03,g.mat(C.brown),x,.95,-3.5);
 g.box(g.root,2.2,.7,.25,.03,g.mat(C.wood),-3.6,.7,-3.5);
 g.label('Spent '+c.spent+' · gone',-2.9,0,-6.9);
 // The balance weighs only the future.
 g.box(g.root,.4,1.1,.4,.05,g.mat(C.dark),1,.55,2);
 const beam=g.group(1,1.15,2);
 g.box(beam,6,.16,.4,.05,g.mat(C.steel),0,0,0);
 const pan=(x,n,col)=>{for(let i=0;i<n;i++)g.box(beam,.6,.25,.6,.05,g.mat(col),x,.22+i*.28,0)};
 g.label('Still to pay '+COST,-1.9,0,4.4);
 const right=g.label('Worth ?',3.9,0,4.4);
 const verdict=g.label('',2.6,0,-2.6);
 pan(-2.7,COST,C.gold);
 const events=[
  a=>{pan(2.7,c.value,C.sky);right.set('Worth '+c.value);return 'The left pan holds the cost still ahead. The right holds what finishing would produce.'},
  a=>{
   const angle=Math.max(-.22,Math.min(.22,(COST-c.value)*.09));
   if(a)g.tween(500,q=>{beam.rotation.z=angle*q});else beam.rotation.z=angle;
   return 'Finishing turns '+COST+' into '+c.value+'. That nets '+r.finish+'.';
  },
  a=>{
   if(c.penalty)for(let i=0;i<c.penalty;i++)g.slab(3.3+i*.5,-1,.4,.7,C.red,.35);
   verdict.set('Stop nets '+r.stop,'pill');
   return 'Stopping nets '+r.stop+(c.penalty?', because of the penalty still ahead.':'.')+' The spent money sits in neither pan.';
  },
  ()=>figure?(r.best==='stop'?'Stop: finishing would lose more than stopping. The 6 spent changes nothing.':'Finish: the extra 4 buys more than it costs. The 6 spent changes nothing.')
   :'You '+act+'. '+(act===r.best?'That is the better step from here.':'The other step would leave you better off.'),
 ];
 return steps(r,figure?true:tasks[c.task].solved(c,c),'Six has already been spent. Watch which amounts go on the balance.',events,1100);
}
