// Pure mechanism first; shared drawing only renders these calculated states.
import {draw,outcome} from '../../queries.js';
export function simulate(c){const safe=c.guard===2||(c.guard===1&&c.importer===0);return {ok:safe,message:safe?'One booking saved':'Room double booked',steps:[{text:'Room '+c.room+': empty slot',n:0},{text:c.guard===0?'No found row to lock':c.guard===1?'Lock room '+c.room:'Rule checks every insert',n:c.guard?1:0},{text:safe?'Second booking prevented':'Both insert a new row',n:safe?1:2,bad:!safe}]}}
export const spec={"kind":"calendar","controls": [{"key": "guard", "label": "Protection", "values": ["found rows", "shared room row", "constraint"]}, {"key": "importer", "label": "Second writer", "values": ["follows locks", "inserts directly"]}]};
export const tasks={fix:{make:r=>({task:"fix","guard": 0, "importer": 0,room:[7,9][Math.floor(r()*2)]}),q:s=>s.room===7?'Make cooperating requests take turns using a shared lock.':'The importer bypasses locks. Protect the slot against both writers.',solved:(s,c)=>s.room===7?c.guard===1&&c.importer===0:c.guard===2,answer:s=>({guard:s.room===7?1:2,importer:s.room===7?0:1}),why:s=>s.room===7?'Both requests lock the room before searching. Empty search results have no rows to lock.':'Only the database constraint also checks the writer that bypasses locks.',real:"Two writers search the same empty slot. Change the protection and whether the second writer follows the lock agreement; watch which insert is prevented."},compare:{make:r=>({task:"compare","guard": 1, "importer": 0,room:[7,9][Math.floor(r()*2)]}),q:()=>"Make both writers save a conflicting booking by locking only the empty search results.",solved:(s,c)=>c.guard===0,answer:s=>({guard:0}),why:()=>"No booking exists to lock. Both writers can pass the empty search and insert a new row.",real:"No booking exists to lock. Both writers can pass the empty search and insert a new row."}};
export const figures={main:{...tasks.fix.make(()=>0),task:undefined}};
export const button="Run both bookings";
export const result=outcome;
export const board=(g,ui,s,o)=>draw(spec,c=>{const r=simulate(c);if(c.task){r.ok=tasks[c.task].solved(c,c);r.message=(r.ok?'Goal met: ':'Goal missed: ')+r.message}return r},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>s.room===7?(c.guard===2?'The constraint did stop the second booking. But the question asks for both requests to take turns by locking something they share.'
   :c.guard===0?'The search found no booking, so there was no row to lock. Both requests went on and the room was booked twice.'
   :'The second writer inserted without asking for the room lock, so both bookings were saved. Here both requests are meant to cooperate.')
  :c.guard===0?'An empty slot has no row to lock, so nothing held either writer back and the room was booked twice.'
  :c.importer===0?'The room lock worked only because the second writer asked for it. The importer never does, so it could still book the same slot.'
  :'The importer inserted without asking for the room lock. A lock only stops writers who take it, so the room was booked twice.',
 compare:(s,c)=>c.guard===2?'The constraint checks every new row and refused the second booking. No conflict happened.'
  :c.importer===0?'Both writers locked the same room row, so they took turns and only one booking was saved. The question locks only what the search finds.'
  :'The room was booked twice, but because one writer skipped the room lock. The question asks what happens when both lock only what they find.',
};
