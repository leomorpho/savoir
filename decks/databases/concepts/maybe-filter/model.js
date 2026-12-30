// Pure mechanism first; shared drawing only renders these calculated states.
import {draw,outcome} from '../../queries.js';
export function simulate(c){const bits=c.variant===0?[[0,2],[0,2],[1,3]]:[[1,3],[0,2],[1,3]],set=c.variant===0?[0,2]:[1,3],maybe=bits[c.key].every(b=>set.includes(b)),exists=c.key===0,read=maybe&&c.verify===1,reported=maybe&&(c.verify===0||exists);return {ok:reported===exists,message:reported?(exists?'Stored key returned':'False existence claim'):'Key absent',maybe,read,steps:[{text:'Set bits '+set.join(', '),n:2},{text:maybe?'All wanted bits set: maybe':'One wanted bit unset: no',n:maybe?2:1},{text:read?(exists?'File confirms A':'File has no such key'):maybe?'No file check':'Disk read skipped',n:read?1:0,bad:reported&&!exists}]}}
export const spec={"kind":"bits","controls": [{"key": "key", "label": "Wanted key", "values": ["stored A", "absent B", "absent C"]}, {"key": "verify", "label": "After maybe", "values": ["trust filter", "read file"]}]};
export const tasks={fix:{make:r=>({task:"fix","key": 0, "verify": 0,variant:[0,1][Math.floor(r()*2)]}),q:()=>"Find an absent key the filter can rule out without a disk read.",solved:(s,c)=>c.key!==0&&!simulate(c).maybe,answer:s=>({key:s.variant===0?2:1,verify:0}),why:()=>"An unset bit rules the key out. This is the case in which the filter saves a read.",real:"The stored key sets two bits. Select other keys to see whether their bits collide. A maybe needs a file read; a no skips it."},compare:{make:r=>({task:"compare","key": 0, "verify": 1,variant:[0,1][Math.floor(r()*2)]}),q:()=>"Trigger a false positive: choose an absent key whose bits are all set, then check the file.",solved:(s,c)=>c.key!==0&&simulate(c).maybe&&c.verify===1,answer:s=>({key:s.variant===0?1:2,verify:1}),why:()=>"A collision sets every wanted bit even though the key is absent. Reading the file resolves the maybe.",real:"The stored key sets two bits. Select other keys to see whether their bits collide. A maybe needs a file read; a no skips it."}};
export const figures={main:{...tasks.fix.make(()=>0),task:undefined}};
export const button="Look up the key";
export const result=outcome;
export const board=(g,ui,s,o)=>draw(spec,c=>{const r=simulate(c);if(c.task){r.ok=tasks[c.task].solved(c,c);r.message=(r.ok?'Goal met: ':'Goal missed: ')+r.message}return r},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{const r=simulate(c);
  if(c.key===0)return 'Key A was really added, so both its bits are set and the filter says maybe. It can never rule out a stored key.';
  return c.verify===0?'Both bits of this key were already set by A. You trusted the maybe, so the lookup claimed a key that does not exist.'
   :'Both bits of this key were already set by A, so the filter could not rule it out. A disk read was needed to learn it is absent.'},
 compare:(s,c)=>{const r=simulate(c);
  if(c.key===0)return 'Key A is really stored, so its maybe is correct. A false positive needs a key that was never added.';
  if(!r.maybe)return 'One of the bits for this key is unset, so the filter said no. There was no false maybe to catch.';
  return 'You found a key that gets a false maybe, but you trusted it. The lookup claimed the key exists, and nobody checked the file.'},
};
