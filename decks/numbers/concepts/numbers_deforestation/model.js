// A map of forest tiles: fire, harvest and conversion all bare the ground, and saplings can hide a loss in the net.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
export function fell({felled=0}){return {net:0,oldLeft:12-felled,saplings:felled}}
// One year: 2 tiles burned, 2 harvested and regrowing, 1 turned into pasture, 1 new planting.
export function counts({measure='canopy'}){return {canopy:5,converted:1,net:1-5+0}}
export function field({from='old',plant='none'}){return {oldLost:from==='old'?3:0,netLost:(from==='old'?3:0)-(plant==='equal'?3:0)}}
const WANT={ban:'converted',old:'canopy'};
export const tasks={
 measure:{
  make:r=>({task:'measure',aim:pick(r,['ban','old']),measure:'net',show:['measure']}),
  q:s=>s.aim==='ban'?'A ban forbids turning forest into pasture. Pick the count that tests it.':'Someone wants to know how much standing forest was lost, whatever was planted elsewhere. Pick the count.',
  solved:(s,c)=>c.measure===WANT[s.aim],
  answer:s=>({measure:WANT[s.aim]}),
  why:s=>s.aim==='ban'?'The ban is about a change of use. Canopy loss also counts fire and harvest.':'Gross loss shows every tile that vanished. A net figure lets new planting cancel it.',
  real:'Gross loss is best read alongside the net figure.'},
 field:{
  make:r=>({task:'field',from:'old',plant:pick(r,['none','equal']),show:['from','plant']}),
  q:()=>'A farm needs three new tiles of field. Provide them without losing any old forest.',
  solved:(s,c)=>field(c).oldLost===0,
  answer:()=>({from:'idle'}),
  why:()=>'Idle cleared land already exists here. Saplings planted elsewhere do not bring an old forest back.',
  real:'Much cleared land is burned, abandoned or held rather than farmed at once.'},
};
export const miss={
 measure:(s,c)=>c.measure==='net'?'A net figure lets new trees cancel cleared forest, so it can hide both the clearing and what was lost.'
  :c.measure==='canopy'?'Canopy loss counts fire and harvest too, so it moves even when no forest is turned into pasture.'
  :'Conversion counts only forest turned to another use, so burned and harvested tiles are left out.',
 field:(s,c)=>c.plant==='equal'?'Three old tiles were felled. The saplings make the net look level, but the old forest is gone.'
  :'Three tiles of old forest were felled for the field, while idle cleared land stood unused.',
};
export const figures={fell:{felled:0,show:['felled']}};
export const button='Watch the map';
export const settings=s=>shown([
 ['felled','Old tiles felled',[[0,'0'],[3,'3'],[6,'6']]],
 choices('measure','Count',{canopy:'Canopy lost',converted:'Converted',net:'Net area'}),
 choices('from','Field made from',{old:'Old forest',idle:'Idle land'}),
 choices('plant','Saplings',{none:'None',equal:'Equal area'}),
],s);
const tile=(g,x,z,col)=>g.slab(x,z,.9,.9,col,.1);
const tree=(g,x,z,h,col=C.green,a)=>{const o=g.group(x,.1,z);g.box(o,.14,.4*h,.14,.03,g.mat(C.brown),0,.2*h,0);g.box(o,.55*h,.55*h,.55*h,.22*h,g.mat(col),0,.65*h,0);if(a)g.hop(o);return o};
const old=i=>[-4.4+(i%4),-1.5+Math.floor(i/4)];
const right=i=>[1.4+(i%4),-1.5+Math.floor(i/4)];
function planting(g,c){
 const r=fell(c);
 const trees=Array.from({length:12},(_,i)=>{tile(g,...old(i),C.mint);return tree(g,...old(i),1.1)});
 for(let i=0;i<12;i++)tile(g,...right(i),C.wood);
 g.label('Old forest',-2.9,0,2.4);g.label('Pasture',2.9,0,2.4);
 const tag=g.label('Net area: 12',0,0,-3.8,'num');const left=g.label('',0,0,3.8,'num none');
 const events=[
  a=>{trees.slice(12-c.felled).forEach(t=>t.visible=false);return c.felled?c.felled+' old tiles are felled.':'No old tile is felled.'},
  a=>{for(let i=0;i<c.felled;i++)tree(g,...right(i),.55,C.green,a);return c.felled?'As many saplings are planted on the pasture.':'Nothing needs replanting.'},
  ()=>{left.set('Old left: '+r.oldLeft,'num');return c.felled?'Net area is unchanged, yet old forest has shrunk.':'Nothing changed: net area and old forest both hold.'},
 ];
 return steps(r,true,'Tall trees are old forest. Watch the two totals.',events,1100);
}
function measuring(g,c){
 const r=counts(c);
 const trees=Array.from({length:12},(_,i)=>{tile(g,...old(i),C.mint);return tree(g,...old(i),1)});
 for(let i=0;i<2;i++)tile(g,...right(i),C.wood);
 g.label('Forest',-2.9,0,2.4);g.label('Planting site',2.4,0,2.4);
 const tag=g.label('',0,0,3.9,'num none');
 const clear=(ids,col)=>ids.forEach(i=>{trees[i].visible=false;tile(g,...old(i),col).position.y=.02});
 const events=[
  ()=>{clear([0,1],C.off);return 'Fire takes two tiles. They can grow back as forest.'},
  ()=>{clear([4,5],C.brown);return 'Two tiles are harvested and left to regrow.'},
  ()=>{clear([8],C.gold);return 'One tile is turned into pasture and stays that way.'},
  a=>{tree(g,...right(0),.55,C.green,a);return 'One tile of saplings is planted elsewhere.'},
  ()=>{const marked={canopy:[0,1,4,5,8],converted:[8],net:[0,1,4,5]}[c.measure];marked.forEach(i=>g.disc(old(i)[0],.4,old(i)[1],.28,.14,C.red));
   tag.set(c.measure==='canopy'?'5 tiles lost':c.measure==='converted'?'1 converted':'Net 4 fewer','num');
   return c.measure==='net'?'Red marks what stays after planting is subtracted.':'Red marks the tiles this count records.'},
 ];
 return steps(r,c.task?tasks.measure.solved(c,c):true,'One year in a forest. Three things bare the ground.',events,1000);
}
function farm(g,c){
 const r=field(c);
 const trees=Array.from({length:12},(_,i)=>{tile(g,...old(i),C.mint);return tree(g,...old(i),1.1)});
 for(let i=0;i<8;i++)tile(g,...right(i),C.brown);
 g.label('Old forest',-2.9,0,2.4);g.label('Idle cleared land',2.9,0,2.4);
 const tag=g.label('',0,0,3.9,'num none');
 const events=[
  a=>{if(c.from==='old'){[9,10,11].forEach(i=>{trees[i].visible=false;const t=tile(g,...old(i),C.gold);t.position.y=.02});return 'The field is cleared out of the old forest.'}
   [0,1,2].forEach(i=>{const t=tile(g,...right(i),C.gold);t.position.y=.03;if(a)g.hop(t)});return 'The field is laid on land that was already cleared.'},
  a=>{if(c.plant==='equal')for(let i=0;i<3;i++)tree(g,...right(5+i),.55,C.green,a);return c.plant==='equal'?'Three tiles of saplings are planted.':'Nothing is planted.'},
  ()=>{tag.set('Old lost: '+r.oldLost,'num');return r.oldLost?'Whatever the net says, old forest is gone.':'The farm has its field and the old forest stands.'},
 ];
 return steps(r,c.task?tasks.field.solved(c,c):!r.oldLost,'A farm needs three more tiles of field.',events,1100);
}
export const timeline=(g,c)=>c.task==='measure'?measuring(g,c):c.task==='field'?farm(g,c):planting(g,c);
