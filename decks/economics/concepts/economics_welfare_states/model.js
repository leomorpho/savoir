// A floor plan of government spending, then the same care bought through two different pipes.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,toggle} from '../../../../cards/steps.js';
import {cross} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
// Illustrative shares of 10 tiles: officials 1, defence 1, pensions 3, health 3, schools and benefits 2.
export function trim({cut}){
 const gone=[[0],[0,1],[0,1,2,5,8]][cut];
 return {gone,saved:gone.length,families:cut===2};
}
export function route({employer,lost}){
 return {public:employer?1:4,basket:4,covered:!(employer&&lost)};
}
export const tasks={
 cut:{
  make(r){const want=pick(r,['half','safe']);return {task:'cut',want,cut:0,show:['cut']}},
  q:s=>s.want==='half'?'Shrink this government’s spending by half.':'Find the biggest saving that leaves family programmes untouched.',
  solved:(s,c)=>c.cut===(c.want==='half'?2:1),
  answer:s=>({cut:s.want==='half'?2:1}),
  why:s=>s.want==='half'?'Officials and defence are small, so a large cut must reach programmes many people use.':'Officials and defence together save something, and stop short of family programmes.',
  real:'Waste may exist, but it cannot carry a promise of a much smaller state.'},
 pipe:{
  make(r){const want=pick(r,['small','keep']);return {task:'pipe',want,employer:want==='keep',lost:want==='keep',show:['employer']}},
  q:s=>s.want==='small'?'Keep the same care and pension for the family, but make government spending look smaller.':'A worker loses the job. Arrange things so the family keeps its cover.',
  solved:(s,c)=>c.employer===(c.want==='small'),
  answer:s=>({employer:s.want==='small'}),
  why:s=>s.want==='small'?'Buying through employers moves the spending off the government’s books although the basket stays.':'Cover paid through taxes does not end with the job.',
  real:'Routes differ in who is covered, what it costs and who bears risk.'},
};
export const figures={
 floor:{cut:0,show:['cut']},
 route:{employer:false,lost:false,show:['employer']},
};
export const button='Apply the plan';
export const settings=s=>shown([
 options('cut','Cut',['Officials','Plus defence','Plus programmes']),
 toggle('employer','Paid through','Taxes','Employer'),
],s);
export function timeline(g,c){return c.cut!=null?floor(g,c):pipes(g,c)}
function floor(g,c){
 const r=trim(c);
 const cols=[C.mute,C.off,C.purple,C.purple,C.purple,C.cyan,C.cyan,C.cyan,C.pink,C.pink];
 // Indexes 2,5,8 are one tile each of pensions, health and schools.
 const at=i=>[-4+(i%5)*2,-1.2+Math.floor(i/5)*2.4];
 const tiles=cols.map((col,i)=>{const o=g.group(at(i)[0],0,at(i)[1]);g.box(o,1.7,.5,2,.08,g.mat(col),0,.25,0);return o});
 g.label('Officials',-4,0,-3.8);g.label('Defence',-1.4,0,-3.8);g.label('Pensions',2,0,-3.8);
 g.label('Health',-2,0,3.4);g.label('Schools, benefits',3,0,3.4);
 const size=g.label('Spending 10',0,0,5);
 return steps(r,c.task?tasks[c.task].solved(c,c):r.saved>4,'Each tile is a tenth of spending in this example.',[
  a=>{r.gone.forEach(i=>{if(a)g.tween(500,q=>tiles[i].scale.y=1-.9*q);else tiles[i].scale.y=.1});return c.cut===2?'The cut now reaches pensions, health and schools.':c.cut?'Officials and defence go.':'Officials go.'},
  ()=>{size.set('Spending '+(10-r.saved),r.saved>4?'green':'');return 'Spending falls from 10 tiles to '+(10-r.saved)+'.'},
  ()=>r.families?'Half is gone, and families feel it.':'Family programmes are untouched, and most spending remains.',
 ],950);
}
function pipes(g,c){
 const r=route(c);
 g.slab(-3.4,-.4,3,3,C.mist,.1);g.slab(3.6,-.4,3,3,C.mint,.1);
 const payer=c.employer?C.brown:C.blue;
 const o=g.group(-3.4,.1,-.4);g.box(o,2,1.4,1.5,.08,g.mat(payer),0,.7,0);for(const x of [-.5,.5])g.box(o,.4,.4,.1,.02,g.mat(C.white),x,.9,.78);
 g.label(c.employer?'Employer plan':'Government',-3.4,0,-3.4);g.label('Family',3.6,0,-3.4);
 g.person(3.1,-.6,C.cyan);g.person(4.2,-.4,C.pink);
 g.link([-1.8,-.4],[2,-.4],payer,.35);
 const care=[0,1,2,3].map(i=>g.disc(-3.4,1.7+i*.25,-.4,.45,.18,C.gold));
 const books=g.label('Government spends '+r.public,-2.6,0,3),cover=g.label('',3.6,0,3);
 return steps(r,c.task?tasks[c.task].solved(c,c):r.covered,'Gold discs are the care and pension the family receives.',[
  a=>{care.forEach((k,i)=>{const to=[3+(i%2),.2+Math.floor(i/2)*.25,1.4];if(a)g.move(k,to,700,1.5);else k.position.set(...to)});return 'The family gets the same basket by either route.'},
  ()=>{books.set('Government spends '+r.public,'blue');return c.employer?'Little of it shows up as government spending.':'All of it shows up as government spending.'},
  a=>{if(c.lost&&!r.covered){care.forEach(k=>k.visible=false);cross(g,3.6,1.6,.8);cover.set('Cover lost','bad')}else cover.set('Covered','green');
   return c.lost?(r.covered?'The job is lost and the cover stays.':'The job is lost, and the cover goes with it.'):'Similar baskets can still differ in who is covered and who bears risk.'},
 ],950);
}
export const miss={
 cut:(s,c)=>c.want==='half'?'This saves '+trim(c).saved+' tiles of 10. Officials and defence are too small to halve spending.':c.cut===2?'This reaches pensions, health and schools, which the case asks to leave alone.':'Officials alone save 1. Defence can go too without touching family programmes.',
 pipe:(s,c)=>c.want==='small'?'Paid by taxes, the whole basket counts as government spending.':'The employer plan ends with the job, so the family loses cover.',
};
