import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {brick} from '../../../../cards/parts.js';
import {experiment} from '../../storage.js';
export function simulate(c){
 const {a,b}=c,matches=[1,9,12][b],good=a===0?b===0:a===1?b>0:true;
 return {ok:good,text:good?'Suitable path for this row share':'Scattered fetches outweigh skipping',good,cost:a===0?2+matches*3:a===1?12:2+matches*.5,matches,visits:a===2?0:a===1?12:matches};
}
const spec={"controls": [["Read path", ["index then rows", "whole table", "covering index"]], ["Matches", ["rare", "most rows", "all rows"]]], "button": "Run", "real": "Compare scattered table fetches with a sequential pass on representative row shares."};
spec.tasks={fix:{q:s=>`Find a rare matching row without walking the whole table. The existing index contains a filter value and a pointer, not the whole answer.`,ok:(r,c)=>{const s=c;return c.a===0&&c.b===0},why:s=>`A selective lookup makes one scattered table visit. That beats reading every block when almost nothing matches.`},break:{q:s=>`Return every column for ${s.v===0?"most rows":"all rows"}. The only index stores a filter value and a row pointer, and no new one can be built. Choose the path that avoids repeated scattered visits to the table.`,ok:(r,c)=>{const s=c;return c.a===1&&c.b===s.v+1},why:s=>`A sequential pass is cheaper when most rows must be fetched. Merely locating their pointers through an index does not avoid the table work.`}};
export const {tasks,figures,button,result,controls}=experiment(spec,simulate);
// ---scene
// Rows that match carry a violet peg and lie scattered. The yellow head is the reader: watch how often it travels.
const PEG=C.purple,HELD=C.mute,ORDER=[0,5,10,3,8,1,6,11,4,9,2,7],IX=-3.8,HOME=[IX,1,.9];
const tile=i=>[-.9+(i%4)*1.55,-3+Math.floor(i/4)*1.45];
function draw(k,c){
 const match=ORDER.slice(0,[1,9,12][c.b]),covering=c.a===2;
 const blocks=Array.from({length:12},(_,i)=>{const [x,z]=tile(i),o=brick(k,x,.2,z,1.3,.4,1.05,C.white);if(match.includes(i))brick(k,x,.55,z,.4,.3,.4,PEG);return o});
 let entries=[];
 if(c.a!==1){
  brick(k,IX,.08,-1.55,covering?1.9:1.1,.16,4.4,HELD);
  entries=match.map((_,n)=>{const z=-3.55+n*.36,o=brick(k,IX,.26,z,covering?.5:.8,.2,.27,C.white);if(covering)brick(k,IX+.6,.26,z,.55,.2,.27,PEG);return o});
 }
 k.label('Table',1.4,1.3,-3.6,'');
 if(c.a!==1)k.label(covering?'covering index':'Index',IX,1.3,-3.6,'');
 const count=k.label('table visits: 0',1.4,0,1.9,'pill');
 return {blocks,entries,match,count};
}
async function act(k,c,{blocks,entries,match,count}){
 const r=simulate(c),head=brick(k,...HOME,.5,.5,.5,C.dark);
 let visits=0;
 const seen=()=>count.set('table visits: '+(++visits),'pill'+(r.good?'':' bad'));
 if(c.a===2){
  for(const e of entries){await k.move(head,[IX,.8,e.position.z],90);k.tint(e.m,C.green)}
 }else if(c.a===1){                               // one sweep over everything, row after row
  for(let i=0;i<12;i++){const [x,z]=tile(i);await k.move(head,[x,1,z],130);k.tint(blocks[i].m,match.includes(i)?C.green:C.gold);seen()}
 }else{
  const ms=match.length>1?100:420;
  for(const [n,i] of match.entries()){
   const [x,z]=tile(i);await k.move(head,[IX,.8,entries[n].position.z],ms,.6);
   await k.move(head,[x,1,z],ms,1.4);k.tint(blocks[i].m,r.good?C.green:C.gold);seen();
  }
 }
 if(!r.good){k.tint(head.m,C.red);await k.shake(head)}
 await k.wait(350);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>c.a===2?'A covering index holds the whole answer, but the existing index has only the filter value and a pointer. The table row must still be fetched.'
  :c.a===1?(c.b===0?'You read all 12 table blocks to find one row. The index could have pointed straight to it.'
    :'You read all 12 table blocks, with many matching rows. The task is to find one rare row without walking the whole table.')
  :'The index sent you to the table '+(c.b===1?9:12)+' times, one scattered visit per match. The task is about a rare match, only one row.',
 break:(s,c)=>{const want=s.v===0?'most rows':'all rows',n=[1,9,12][c.b];
  if(c.a===2)return 'This skips the table only if the index holds every column. The index here stores only pointers, so it cannot return full rows.';
  if(c.a===0)return c.b===s.v+1?'The index made '+n+' separate jumps into the table, one per matching row. Reading the table once in order is cheaper.'
    :c.b===0?'Only one row matched, so the index made a single visit. The task needs '+want+', where one visit per row adds up.'
    :'The index made '+n+' scattered visits, and the task is about '+want+'. Both the path and the share of rows miss the case.';
  return c.b===0?'Reading the whole table costs 12 blocks to find one row. The task is about '+want+', not a rare match.'
   :'Reading in order was a good choice, but '+n+' of 12 blocks matched here. This task is about '+want+'.';},
};
