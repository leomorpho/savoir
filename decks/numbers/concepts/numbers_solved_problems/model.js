// One ban, many sources. Then a pollutant that stays in the air after releases stop.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
export function ban({sources='few',substitute='ready'}){
 const total=sources==='few'?3:24,reached=sources==='few'?3:5,switched=substitute==='ready'?reached:0;
 return {total,reached,left:total-switched};
}
// Gas in the air: old releases fade slowly.
export function air({release='stop',wait='soon'}){
 const years=wait==='long'?3:1,level=release==='stop'?12-years*3.5:12;
 return {years,level:Math.max(1,Math.round(level)),healed:level<=2};
}
export const tasks={
 recipe:{
  make:r=>({task:'recipe',...pick(r,[{sources:'many',substitute:'none'},{sources:'few',substitute:'none'},{sources:'many',substitute:'ready'}]),show:['sources','substitute']}),
  q:()=>'Set up a pollutant that a single ban is most likely to clean up, with no sources left.',
  solved:(s,c)=>ban(c).left===0,
  answer:()=>({sources:'few',substitute:'ready'}),
  why:()=>'A rule can reach a few makers, and a ready substitute lets users switch. Many sources or no substitute leave gas flowing.',
  real:'Nearby harm also helped earlier cleanups. A yes to each is promising, not certain.'},
 heal:{
  make:r=>({task:'heal',release:pick(r,['go','stop']),wait:'soon',show:['release','wait']}),
  q:()=>'An ozone-destroying chemical has built up in the air. Get the air mostly clear of it.',
  solved:(s,c)=>air(c).healed,
  answer:()=>({release:'stop',wait:'long'}),
  why:()=>'Releases must stop, and then the chemical already up there has to fade, which takes decades.',
  real:'A slow recovery is not proof that a ban failed.'},
};
export const miss={
 recipe:(s,c)=>c.sources==='many'?'The ban reaches only some of the countless sources, so the rest carry on releasing.'
  :'The few makers are reached, but users have nothing to switch to, so the releases go on.',
 heal:(s,c)=>c.release!=='stop'?'New releases keep topping up the air as fast as old gas fades, so waiting alone does not clear it.'
  :'Releases have stopped, but soon after, most of the gas already up there is still present.',
};
export const figures={ban:{sources:'few',substitute:'ready',show:['sources']}};
export const button='Stamp the ban';
export const settings=s=>shown([
 choices('sources','Sources',{few:'A few plants',many:'Nearly all'}),
 choices('substitute','Substitute',{ready:'Ready',none:'None'}),
 choices('release','New releases',{go:'Continue',stop:'Stopped'}),
 choices('wait','Look',{soon:'Soon after',long:'Decades on'}),
],s);
function sources(g,c){
 const r=ban(c),few=c.sources==='few';
 const at=i=>few?[-3+i*3,0]:[-4.4+(i%8)*1.25,-2+Math.floor(i/8)*1.5];
 const items=Array.from({length:r.total},(_,i)=>{const [x,z]=at(i),o=g.group(x,0,z),s=few?1.6:.7;g.box(o,s*.9,s*.6,s*.6,.05,g.mat(C.steel),0,s*.3,0);g.box(o,s*.22,s*.6,s*.22,.03,g.mat(C.dark),s*.25,s*.8,0);
  const gas=g.ball(x+s*.25,s*1.4,z,C.purple,s*.2);return {o,gas}});
 const tag=g.label('',0,0,3.9,'num none');g.label(few?'A few factories':'Factories, cars, homes',0,0,2.6);
 const events=[
  a=>{for(let i=0;i<r.reached;i++){const [x,z]=at(i),m=g.disc(x,.02,z,few?1.1:.55,.06,C.blue);if(a)g.hop(items[i].o)}return few?'A rule can reach every one of these makers.':'One rule reaches only a few of the many sources.'},
  a=>{if(c.substitute==='ready'){items.slice(0,r.reached).forEach(x=>{x.gas.visible=false;if(a)g.hop(x.o)});return 'Those reached switch to the substitute.'}
   if(a)items.slice(0,r.reached).forEach(x=>g.shake(x.gas));return 'There is nothing to switch to, so they carry on.'},
  ()=>{tag.set(r.left+' still release','num');return r.left?'Most of what made the earlier recipe work is missing here.':'Few makers and a substitute: the releases stop.'},
 ];
 return steps(r,c.task?tasks.recipe.solved(c,c):!r.left,'Purple is the pollutant. The blue ring is what the ban reaches.',events,1100);
}
function sky(g,c){
 const r=air(c);
 g.slab(0,2.4,9,1.6,C.mint,.1);g.label('Ground',-3.8,0,3.9);
 const gas=Array.from({length:12},(_,i)=>g.ball(-3.8+(i%6)*1.5,1.6+(i%3)*.5,-2+Math.floor(i/6)*1.6,C.purple,.3));
 const maker=g.box(g.group(3.4,.1,2.4),1.1,.8,.8,.05,g.mat(C.steel),0,.4,0);
 const tag=g.label('Gas aloft: 12',0,0,-4,'num');
 const events=[
  a=>{if(c.release==='stop'){maker.material=g.mat(C.off);return 'New releases stop.'}if(a)g.shake(maker);return 'Releases carry on.'},
  ...Array.from({length:r.years},(_,y)=>a=>{
   const show=c.release!=='stop'?12:r.years===1?9:[9,5,2][y];
   gas.forEach((b,i)=>b.visible=i<show);tag.set('Gas aloft: '+show,'num');
   return c.release==='stop'?'Decade '+(y+1)+': some of the old gas has broken down.':'Decade '+(y+1)+': new gas replaces what breaks down.';
  }),
 ];
 events.push(()=>r.healed?'The air is mostly clear, long after the ban.':c.release==='stop'?'Releases stopped, yet most old gas is still there.':'The level holds, because releases never stopped.');
 return steps(r,c.task?tasks.heal.solved(c,c):r.healed,'Purple is a long-lived chemical already in the air.',events,1000);
}
export const timeline=(g,c)=>c.task==='heal'?sky(g,c):sources(g,c);
