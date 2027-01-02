import {C} from '../../../../cards/stage.js';
import {steps,choices,shown} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
// Eight identical homes in every town: rung 3 safe at home when needed, 2 tap that runs dry, 1 protected source nearby, 0 open water.
const HOMES=[3,3,2,2,1,1,0,0];
const LINE={nearby:1,piped:2,safe:3};
export const served=mark=>HOMES.filter(h=>h>=LINE[mark]).length;
export const tasks={
 mark:{
  make(r){const want=pick(r,[2,6]);return {task:'mark',want,mark:'piped',show:['mark']}},
  q:s=>'Eight homes differ in their water service. Choose the pass mark that counts '+s.want+' of them as served.',
  solved:(s,c)=>served(c.mark)===s.want,
  answer:s=>({mark:s.want===2?'safe':'nearby'}),
  why:s=>s.want===2?'Only two homes have safe water at home whenever needed.':'A protected source nearby is enough to count six homes.',
  real:'Match the line to the need, such as repairs for reliability and safety.'},
 towns:{
  make(r){return {task:'towns',better:pick(r,['a','b']),a:'safe',b:'safe',show:['a','b']}},
  q:s=>'Towns A and B have identical homes. Choose their rules so town '+s.better.toUpperCase()+' looks better served.',
  solved:(s,c)=>served(c[s.better])>served(c[s.better==='a'?'b':'a']),
  answer:s=>s.better==='a'?{a:'nearby',b:'safe'}:{a:'safe',b:'nearby'},
  why:s=>'Town '+s.better.toUpperCase()+' uses an easier pass mark, so it reports more homes served although nothing differs.',
  real:'Recount both places with one definition before comparing them.'},
};
export const miss={
 mark:(s,c)=>'This pass mark counts '+served(c.mark)+' homes, not '+s.want+'. The pipes are the same and only the line moves.',
 towns:(s,c)=>'Town A reports '+served(c.a)+' and town B '+served(c.b)+'. The named town needs the easier rule to look better.',
};
export const figures={line:{mark:'nearby',show:['mark']}};
export const button='Count the homes';
const names={nearby:'Source nearby',piped:'Tap at home',safe:'Safe and steady'};
export const settings=s=>shown([
 choices('mark','Pass mark',names),choices('a','Town A counts',names),choices('b','Town B counts',names),
],s);

export function timeline(g,c){
 const house=(x,z,rung)=>{
  const o=g.group(x,0,z);g.box(o,.75,.55,.75,.05,g.mat(C.wood),0,.3,0);const roof=g.mat(C.mute);g.box(o,.9,.2,.9,.08,roof,0,.68,0);o.roof=roof;
  if(rung>=2)g.disc(.5,0,.3,.12,.5,C.cyan);
  if(rung===2)g.box(g.root,.18,.1,.18,.03,g.mat(C.red),x+.5,.62,z+.3);
  if(rung===1)g.disc(x+.5,0,z+.5,.22,.14,C.cyan);
  return o;
 };
 const town=(x0,z,mark,a,tag)=>{
  const hs=HOMES.map((r,i)=>house(x0+(i%4)*1.25,z+Math.floor(i/4)*1.4,r));
  return anim=>{hs.forEach((o,i)=>{const ok=HOMES[i]>=LINE[mark];o.roof.color.set(ok?C.green:C.red);if(anim&&ok)g.hop(o)});tag.set(served(mark)+' of 8 served','pill')};
 };
 if(c.task==='towns'){
  g.label('Town A',-3,0,-5.2);g.label('Town B',3,0,-5.2);
  const ta=g.label('',-3,0,2),tb=g.label('',3,0,2);
  const A=town(-4.9,-3,c.a,false,ta),B=town(1.1,-3,c.b,false,tb);
  return steps({},tasks.towns.solved(c,c),'Both towns have the very same homes. Only the rule for counting may differ.',[
   a=>{A(a);return 'Town A counts with '+names[c.a].toLowerCase()+'.'},
   a=>{B(a);return 'Town B counts with '+names[c.b].toLowerCase()+'.'},
   ()=>c.a===c.b?'One rule, one figure: the homes really are alike.':'Identical homes, different figures.',
  ],1100);
 }
 const tag=g.label('',0,0,3.8);
 const show=town(-1.9,-2.6,c.mark,false,tag);
 g.label('Homes',0,0,-4.8);
 return steps({},c.task?tasks.mark.solved(c,c):true,'Blue posts are home taps, red tops mean it runs dry, blue pools are sources nearby.',[
  a=>{show(a);return 'Green roofs pass the mark: '+names[c.mark].toLowerCase()+'.'},
  ()=>'The same pipes give '+served(c.mark)+' served homes out of 8 under this line.',
 ],1100);
}
