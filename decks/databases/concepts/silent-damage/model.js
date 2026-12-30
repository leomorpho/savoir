// Pure mechanism first; shared drawing only renders these calculated states.
import {draw,outcome} from '../../queries.js';
export function simulate(c){const repair=c.scan===1&&c.spare===0,detect=c.scan!==0;return {ok:repair,message:repair?'Block repaired before rebuild':detect?'Damage found, no good source':'Hidden damage meets rebuild',steps:[{text:'Block '+c.block+' silently bad',n:1,bad:true},{text:c.scan===1?'Scan while both disks live':c.scan===2?'Scan after other disk dies':'Cold block is not checked',n:detect?1:0,bad:detect&&!repair},{text:repair?'Good block copied, rebuild safe':'Other disk fails: block lost',n:repair?1:0,bad:!repair}]}}
export const spec={"kind":"mirrors","controls": [{"key": "scan", "label": "Full scan", "values": ["never", "before disk fails", "after disk fails"]}, {"key": "spare", "label": "Healthy other copy", "values": ["available", "already damaged"]}]};
export const tasks={fix:{make:r=>({task:"fix","scan": 0, "spare": 0,block:[1,3][Math.floor(r()*2)]}),q:()=>"The other disk has a good copy of the block. Find and repair the hidden damage before that disk fails.",solved:(s,c)=>c.scan===1&&c.spare===0,answer:s=>({"scan": 1, "spare": 0}),why:()=>"A full scan discovers the cold damaged block while the good mirror can still repair it.",real:"A cold block is damaged before one disk fails. Set the scan timing and health of the other copy; watch whether detection still has a repair source."},compare:{make:r=>({task:"compare","scan": 0, "spare": 1,block:[1,3][Math.floor(r()*2)]}),q:()=>"The other disk has a good copy of the block until it fails. Detect the corrupt block only after that, with no repair source left.",solved:(s,c)=>c.scan===2&&c.spare===0,answer:s=>({scan:2,spare:0}),why:()=>"Late detection finds the bad block after its repair source has disappeared. A checksum cannot recover the bytes.",real:"Late detection finds the bad block after its repair source has disappeared. A checksum cannot recover the bytes."}};
export const figures={main:{...tasks.fix.make(()=>0),task:undefined}};
export const button="Scan, then rebuild";
export const result=outcome;
export const board=(g,ui,s,o)=>draw(spec,c=>{const r=simulate(c);if(c.task){r.ok=tasks[c.task].solved(c,c);r.message=(r.ok?'Goal met: ':'Goal missed: ')+r.message}return r},g,ui,s,o);

// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>c.scan===1?'The scan found the damage in time, but the other copy of this block was already bad. There was nothing good to repair it from.'
  :c.scan===2?(c.spare?'The check ran only after disk B died, and its copy was already bad before that. The damaged block could not be repaired.'
   :'Disk B still had a good copy, but the check ran only after that disk died. The bad block was found too late to repair it.')
  :c.spare?'Nothing ever checked the block, and the other copy was bad too. When disk B died, no good copy of this block was left.'
   :'No check ever read the block, so the damage stayed hidden. The good copy sat unused until disk B died and took it away.',
 compare:(s,c)=>c.scan===1?(c.spare?'The damage was found while disk B was still alive. The question is about finding it only after that disk has died.'
   :'The check ran early and repaired the block from disk B, so nothing was lost. The failure you had to show never happened.')
  :c.scan===0?'No scan ran, so no check ever found the bad block. The question asks to detect it, but only after disk B has died.'
  :'The damage was found after disk B died, but that copy was bad already. The loss then comes from two bad copies, not from checking late.',
};
