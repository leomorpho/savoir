import {render,outcome,event} from '../python-board.js';
export function physics(c){const processes=c.variant===1,safe=c.policy===1||!processes&&c.mode!==0;
const aClaim=c.policy===1||c.mode===1?0:3,bClaim=safe?null:3.8;
const events=[event(0,0,1,'check'),event(0,1,3,'pay','wait'),event(0,3,4,'done'),event(1,safe?3:0,safe?4:1,safe?'refuse':'check',safe?'fail':'done'),...(!safe?[event(1,1,3.8,'pay','wait'),event(1,3.8,4.8,'done')]:[]),event(2,aClaim,Math.min(aClaim+1.3,5),'A takes'),...(bClaim!==null?[event(2,bClaim,5.5,'B takes','fail')]:[])];
return {safe,events,summary:safe?'One seat reserved once':'One seat sold to both buyers'};}
export const tasks={local:{make:r=>({mode:0,policy:0,target:'local',variant:r()<.5?0:1}),q:s=>["One process shares one seat. Payment must happen before subtraction. Prevent a double sale without a database atomic update.", "Two processes share one database seat. Payment may follow reservation. Prevent a double sale."][s.variant],solved:(s,c)=>{const r=physics(c);return r.safe&&(c.variant?c.policy===1:c.mode===2&&c.policy!==1)},answer:s=>[{"mode": 2, "policy": 0}, {"mode": 0, "policy": 1}][s.variant],why:s=>"A shared process lock protects cooperating tasks in one process. Across processes, reserve atomically where the shared seat is stored.",real:"Put the shared lock outside individual request handlers, so every local task uses the same lock. Keep both the availability check and reservation inside it."},copies:{make:r=>({mode:0,policy:0,target:'copies',variant:r()<.5?0:1}),q:s=>["One process shares one seat. Reserve before payment, using no lock and no database atomic update.", "Two processes share one database seat. The process lock is available, but the last seat must not sell twice."][s.variant],solved:(s,c)=>{const r=physics(c);return r.safe&&(c.variant?c.policy===1:c.mode===1&&c.policy===0)},answer:s=>[{"mode": 1, "policy": 0}, {"mode": 2, "policy": 1}][s.variant],why:s=>"Moving the change before the await prevents interleaving within one process. A process lock cannot protect shared database stock from another process.",real:"With multiple service processes, use a conditional database update or a transaction that checks and reserves together. Refund or release reservations when payment fails."}};
export function simulate(c){const r=physics(c);return {...r,ok:c.target?tasks[c.target].solved(c,c):(r.safe)}};
export const figures={trace:{mode:0,policy:0,variant:0}};
export const button='Run';
export const result=outcome;
export const board=render({controls:[["Reservation", "mode", ["Check, await, take", "Take before await", "Shared process lock"]], ["Database rule", "policy", ["No atomic update", "Atomic check + take", "Lock subtraction only"]]],lanes:["Buyer A", "Buyer B", "Seat"]},simulate);

// What went wrong with one wrong setup, for the box on the back.
// Two processes: only the database can stop the second sale.
const two=c=>c.mode===2?'Each process has its own lock, so the two buyers never waited for each other. The one shared seat was still sold twice.'
 :c.policy===2?'The lock covered only the subtraction, inside one process. Both buyers had already passed the check, so the seat sold twice.'
 :c.mode===1?'Taking the seat early in one process does not stop the other process. Both still saw it free in the database and sold it.'
 :'Both processes saw the seat free while payment was pending, and both sold it. The database never checked and took it in one step.';
const late=c=>c.policy===2?'Locking only the subtraction is too late. Both buyers passed the check while payment was pending, so the seat sold twice.'
 :'Both buyers saw the seat free while the first one was still paying, so both bought it. Nothing held the second buyer back.';
export const miss={
 local:(s,c)=>s.variant?two(c)
  :c.policy===1?['The seat sold once, but only thanks to the database atomic update, which this case rules out. Your own process had to protect it.',
    'You used the database atomic update, which this case rules out. The seat was also taken before the payment, not after it.',
    'The shared lock was enough on its own. You also used the database atomic update, which this case rules out.'][c.mode]
  :c.mode===0?late(c)
  :'The seat sold only once, but it was taken before the payment. This case needs the payment first and the subtraction after.',
 copies:(s,c)=>s.variant?two(c)
  :c.policy===1?['The seat sold once, but only thanks to the database atomic update, which this case rules out.',
    'Taking the seat first was enough. You also used the database atomic update, which this case rules out.',
    'The seat sold once, but with a lock and the database atomic update. This case allows neither of them.'][c.mode]
  :c.mode===0?late(c)
  :c.mode===2?'The seat sold only once, but a shared lock did that work. This case allows no lock at all.'
  :'Taking the seat first already stopped the double sale. The extra lock on the subtraction breaks the rule of using no lock.',
};
