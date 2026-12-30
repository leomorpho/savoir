// The lease model. Pure rules first (check.js tries every setting), then the board.
import {C} from '../../../../cards/stage.js';
const LEASE=10,SAVE=2,FREEZE=7,END=20;
// Worker A saves back to back, and starts one only while its own clock says at most 10 minus the margin. margin: how early it stops. slow: its clock runs slow.
// freeze: it freezes right after its last check. fence: the storage refuses a save from an older lease.
export function sim({margin,slow,freeze,fence}){
 const rate=slow?.8:1,saves=[];
 for(let c=1;c*rate<=LEASE-margin;c+=SAVE)saves.push({check:c,start:c});
 if(freeze)saves.at(-1).start+=FREEZE;
 saves.forEach(v=>{v.land=v.start+SAVE;v.late=v.land>LEASE});
 const late=saves.some(v=>v.late),used=Math.max(0,...saves.filter(v=>!v.late).map(v=>v.land));
 return {saves,late,used,harm:late&&!fence,stop:(LEASE-margin)/rate};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make(r){const slow=r()<.5;return {task:'fix',slow,margin:pick(r,[0,slow?2:4]),freeze:false,fence:false,show:['margin','fence']}},
  q:s=>'Worker A’s clock '+(s.slow?'runs slow':'is right')+'. Set it up so that:',
  goals:[
   {t:'without a freeze, no save lands after the lease',ok:c=>!sim({...c,freeze:false}).late},
   {t:'A still gets 8 of its 10 seconds of work',ok:c=>sim({...c,freeze:false}).used>=8},
   {t:'even a freeze does no harm',ok:c=>!sim({...c,freeze:true}).harm}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({margin:s.slow?4:2,fence:true}),
  why:s=>(s.slow?'With 2 s of margin, A’s slow clock still lets it start a save at 9 s. Use <kbd>4 s</kbd>.':'With an accurate clock, 2 s gives a save time to finish. Stopping 4 s early wastes too much time.')+' A freeze can outlast the margin, so storage must refuse the old lease.',
  real:'Long memory clean-up pauses and suspended virtual machines can freeze a program for many seconds. Where a late save would do harm, each lease gets a rising number and the storage rejects older ones.'},
 wrong:{
  make(r){const [slow,margin]=pick(r,[[false,2],[false,4],[true,4]]);return {task:'wrong',slow,margin,freeze:false,fence:r()<.5,show:['freeze','fence']}},
  q:s=>'A’s clock '+(s.slow?'runs slow':'is right')+'. On that clock, A stops '+s.margin+' s early. Make a save land in B’s turn and have storage accept it.',
  solved:(s,c)=>sim(c).harm,
  answer:()=>({freeze:true,fence:false}),
  why:()=>'A had time left when it checked. Then it froze long enough for the save to land in B’s turn. Storage accepts the save when set to <kbd>Allow late</kbd>.',
  real:'A check in your own code only says what was true when it ran. The same gap exists between reading a lock and writing under it.'},
};
export const figures={
 late:{margin:0,slow:false,freeze:false,fence:false,show:['margin']},
 freeze:{margin:2,slow:false,freeze:true,fence:false,show:['fence']},
};
export const button='Start the lease';
import {steps,shown,toggle} from '../../../../cards/steps.js';
import {clock,flag} from '../../../../cards/parts.js';
export const settings=s=>shown([
 ['margin','Margin',[[0,'0 s'],[2,'2 s'],[4,'4 s']]],
 toggle('slow','Clock','Accurate','Slow'),toggle('freeze','Worker <b class="a">A</b>','Runs','Freezes'),
 toggle('fence','Storage','Allow late','Fence')
],s);
export function timeline(g,c){
 const fixing=c.task==='fix';
 const r=sim(fixing?{...c,freeze:false}:c),x=t=>-4.8+t*.48;
 const watch=clock(g,-3.9,-2.7);
 const readout=g.label('',2.6,0,-2.7);
 for(const i of [0,1]){
  g.slab(i?2.4:-2.4,.15,4.78,1.25,i?C.lilac:C.pale);
  g.label(i?'B':'A',i?2.4:-2.4,0,-1.35,i?'id b':'id a');
 }
 flag(g,0,-.6,C.red);
 for(const t of [0,10,20])g.label(t+' s',x(t),0,4.2);
 const events=r.saves.map(v=>a=>{
  readout.set('Check · '+(v.check*(c.slow?.8:1)).toFixed(1)+' s');
  if(a)watch.turn(400);
  g.disc(x(v.check),0,1.45,.14,.14,C.blue);
  if(v.start!==v.check)g.link([x(v.check),1.45],[x(v.start),1.45],C.gold,.12);
  const block=g.slab(x(v.start+1),2.5,.91,.85,v.late?c.fence?C.mute:C.red:C.green,.32);
  if(a)g.hop(block);
  return 'A checks at '+v.check+' s. '+(v.start!==v.check?'A freeze delays the save until '+v.land+' s.':'The save arrives at '+v.land+' s.');
 });
 events.push(()=>{
  if(fixing){
   if(r.late)return 'A save arrives after the lease ends.';
   if(r.used<8)return 'The last save arrives at '+r.used+' s. A stops too early.';
   return c.fence?'A uses enough of the lease. Storage would refuse a late save after a freeze.':'The saves arrive in time. A freeze could still lead to a late save that storage accepts.';
  }
  return r.harm?'A late save lands in <b>B</b>’s turn. Storage accepts it.':r.late?'Storage refuses the late save from <b>A</b>.':'The last save arrives at '+r.used+' s, within the lease.';
 });
 const first=fixing?'Watch when the saves arrive. A can also freeze after its last check.':'The flag marks the end of A’s lease at 10 seconds. Each bar is a two-second save.';
 const task=tasks[c.task];
 return steps(r,task?task.solved(c,c):!r.harm,first,events,950);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{
  const r=sim({...c,freeze:false});
  if(!r.late)return '';
  return (c.margin?'A margin of 2 s is too small for a slow clock.':'With no margin, A starts a save too close to the end.')+' It lands at '+Math.max(...r.saves.map(v=>v.land))+' s, after the lease ended at 10 s.';
 },
 wrong:(s,c)=>c.freeze?c.fence?'A froze and its save came in B’s turn, but storage saw the old lease and refused it. The late save was not accepted.':''
  :'Without a freeze, A’s last save lands at '+sim(c).used+' s, before its lease ends at 10 s. Nothing lands in B’s turn.',
};
