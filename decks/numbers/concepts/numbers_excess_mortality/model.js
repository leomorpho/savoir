import {C} from '../../../../cards/stage.js';
import {steps,choices,shown} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const excess=({baseline,total=140})=>total-baseline;
// 30 deaths from the disease itself, plus indirect deaths added and other deaths avoided.
export const net=({indirect,avoided})=>30+indirect-avoided;
const METHODS={list:'Checked list',survey:'Household survey',certificates:'Certificates only'};
export const tasks={
 net:{
  make(r){return {task:'net',goal:pick(r,['less','more']),indirect:0,avoided:0,show:['indirect','avoided']}},
  q:s=>'A disease killed 30 people, all recorded. Make the excess deaths come out '+(s.goal==='less'?'below':'above')+' 30.',
  solved:(s,c)=>s.goal==='less'?net(c)<30:net(c)>30,
  answer:s=>s.goal==='less'?{indirect:0,avoided:20}:{indirect:20,avoided:0},
  why:s=>s.goal==='less'?'Deaths avoided, such as fewer road crashes, outnumber the indirect ones added.':'Indirect deaths, such as from full hospitals, are added to the disease deaths.',
  real:'Excess deaths are a net change from all causes.'},
 method:{
  make(r){const goal=pick(r,['floor','wide']);return {task:'method',goal,method:'certificates',show:['method']}},
  q:s=>s.goal==='floor'?'In a war, you need a count that can be defended case by case. Which method gives it?':'In a war, you need to include deaths from hunger and disease that records miss. Which method gives it?',
  solved:(s,c)=>c.method===(s.goal==='floor'?'list':'survey'),
  answer:s=>({method:s.goal==='floor'?'list':'survey'}),
  why:s=>s.goal==='floor'?'Each entry on a checked list is verified, so it is a defensible minimum.':'A survey can find deaths missing from records, though memory and displacement limit it.',
  real:'Ask how deaths were found before comparing tolls.'},
};
export const miss={
 net:(s,c)=>'With '+c.indirect+' indirect deaths added and '+c.avoided+' avoided, excess deaths are '+net(c)+', not '+(s.goal==='less'?'below':'above')+' 30.',
 method:(s,c)=>c.method==='certificates'?'Certificates name only what was recorded as the cause, so they neither verify a floor well in war nor catch missed deaths.':c.method==='list'?'A checked list gives a minimum. It leaves out deaths nobody could verify.':'A survey estimates a wider total. It is not a list of checked individual deaths.',
};
export const figures={column:{baseline:100,show:['baseline']}};
export const button='Count the year';
export const settings=s=>shown([
 ['baseline','Expected in a normal year',[[90,'90'],[100,'100'],[120,'120']]],
 ['indirect','Indirect deaths',[[0,'0'],[10,'10'],[20,'20']]],
 ['avoided','Deaths avoided',[[0,'0'],[10,'10'],[20,'20']]],
 choices('method','Method',METHODS),
],s);

export function timeline(g,c){
 if(c.task==='method'){
  g.slab(0,0,10.4,6,C.mist);
  const who=[];for(let i=0;i<24;i++){const p=g.disc(-4.2+(i%8)*1.2,.25,-1.8+Math.floor(i/8)*1.7,.4,.25,C.mute);who.push(p)}
  const found=c.method==='list'?[0,1,2,3,8,9]:c.method==='survey'?[0,1,2,3,4,5,8,9,10,11,12,16,17,18]:[0,1,8];
  const tag=g.label('',0,0,4.4),head=g.label('Deaths in the war',0,0,-4);
  return steps({},tasks.method.solved(c,c),'Each disc is a death. Many left no official record. Watch which the method finds.',[
   a=>{found.forEach(i=>{who[i].m.color.set(c.method==='list'?C.blue:c.method==='survey'?C.purple:C.gold);if(a)g.hop(who[i])});tag.set(METHODS[c.method],'pill');return c.method==='list'?'Only deaths checked one by one are kept.':c.method==='survey'?'Households report deaths, including unrecorded ones.':'Only deaths with a named cause on paper appear.'},
   ()=>c.method==='list'?'A firm floor: every entry checked, many deaths missing.':c.method==='survey'?'A wider estimate, with uncertainty from memory and missed families.':'Far too narrow where records are poor.',
  ],1200);
 }
 const base=c.task?100:c.baseline,value=c.task==='net'?net(c):excess(c);
 const H=v=>v*.028;
 g.box(g.root,2.6,H(base),2,.1,g.mat(C.steel),-.6,H(base)/2,0);
 const top=g.box(g.root,2.6,Math.max(.1,H(Math.abs(value))),2,.1,g.mat(C.red),-.6,H(base)+H(Math.abs(value))/2,0);
 top.visible=false;
 g.link([-3.4,1.4],[2.4,1.4],C.dark,.12);
 const exp=g.label('Expected '+base,3.6,0,1.4),all=g.label('',3.6,0,-1.6),ex=g.label('',-3.8,0,-3);
 return steps({},c.task?tasks.net.solved(c,c):true,'The grey column is the expected deaths. The recorded total is what happened.',[
  a=>{all.set('Recorded '+(base+value),'pill');top.visible=value>0;if(a&&value>0)g.hop(top);return 'The year records '+(base+value)+' deaths from all causes.'},
  ()=>{ex.set('Excess '+value,'pill bad');return 'Excess deaths are recorded minus expected: '+value+'.'},
  ()=>c.task==='net'?(value<30?'Below the 30 disease deaths: others were avoided.':value>30?'Above 30: indirect deaths are included.':'Exactly 30: additions and avoided deaths cancel.'):'A different expected line changes the excess, though the recorded column stays.',
 ],1100);
}
