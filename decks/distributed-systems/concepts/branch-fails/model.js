import {C} from '../../../../cards/stage.js';
import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const policy=variant?2:1,ok=a===policy&&!!b&&!!d;
 const summary=ok?(variant?'Others kept, nothing sent twice':'Sibling stopped, nothing booked twice'):a===0?'Sibling still running after raise':a!==policy?(variant?'Useful letters were cancelled':'Useless sibling booking went through'):!b?'Finished work was done twice':'Unknown result repeated blindly';
 return {ok,summary,steps:[{name:'First branch',text:'failed',bad:true},{name:'Sibling',text:a===0?'still running':a===1?'cancel asked':'outcome saved',bad:a!==policy},{name:'Recovery',text:b&&d?'reuse / check':'blind repeats',bad:!b||!d}]};
}
export const spec={
 "controls": [
  {name:'When one fails',values:['Only raise','Cancel others','Collect all']},
  {name:'Finished work',values:['Do again','Reuse']},
  {name:'No reply',values:['Do again','Look it up']}
 ],
 "context": [
  "Trip needs both bookings",
  "Letters each have value"
 ],
 "fixQ": [
  "The trip is off. Finished work is reused. Stop the booking still running and avoid booking twice.",
  "One letter fails. Finished work is reused. Collect the other results and avoid sending twice."
 ],
 "breakQ": [
  "The trip is off, and No reply is fixed to Look it up. Let the caller get the error at once while another booking keeps running. Reuse finished work.",
  "One letter fails, and No reply is fixed to Look it up. Stop another useful letter from going out. Reuse finished work."
 ],
 "fixWhy": "If the trip is off, use <kbd>Cancel others</kbd>. If each letter matters, use <kbd>Collect all</kbd>. With no reply, use <kbd>Look it up</kbd> before doing the work again.",
 "breakWhy": "<kbd>Only raise</kbd> ends the wait while the other work goes on. <kbd>Cancel others</kbd> stops useful work too. In either case, use <kbd>Reuse</kbd> to avoid doing finished work twice.",
 "real": "Choose what to stop based on whether partial results matter. Record what worked, and check what happened when there was no reply."
};
spec.run=simulate;
spec.breaks=(r,c)=>c.v0===(c.variant?1:0)&&c.v1===1&&c.v2===1;
const model=traceModel(spec);
export const {button}=model;
function fixed(c){
 return c.target==='fix'?{v1:1}:c.target==='break'?{v2:1}:{};
}
function round(target,show){
 const task=model.tasks[target];
 const solved=(s,c)=>task.solved(s,{...c,...fixed(s)});
 return {...task,solved,
  make(r){
   const variant=r()<.5?0:1,base={variant,target,show};
   const s={...base,...fixed(base)},starts=setups(s).filter(c=>!solved(s,{...s,...c}));
   return {...s,...starts[Math.floor(r()*starts.length)]};
  },
  answer:s=>setups(s).find(c=>solved(s,{...s,...c}))
 };
}
export const tasks={fix:round('fix',['v0','v2']),break:round('break',['v0','v1'])};
export const figures={
 trace:{variant:0,v0:0,v1:1,v2:1,show:['v0']},
 reply:{variant:1,v0:2,v1:1,v2:0,show:['v2']}
};
import {steps,options,place,shown} from '../../../../cards/steps.js';
export const settings=s=>shown(spec.controls.map(({name,values},i)=>options('v'+i,name,values)),s);
export const setups=s=>settings(s).reduce((all,[key,,values])=>
 all.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
// Each branch sends one thing. The first fails, the second is still busy, the third is done, the fourth never heard back.
export function timeline(g,c){
 c={...c,...fixed(c)};
 const r=simulate(c),letters=!!c.variant,X=[-4.2,-1.4,1.4,4.2],PZ=-2.6,OZ=1.9,thing=letters?'letter':'booking';
 const people=X.map((x,i)=>g.person(x,PZ,i?C.blue:C.mute)),state=['Working','Working','Done','No reply'].map((t,i)=>g.label(t,X[i],0,-1.2));
 X.forEach(x=>g.slab(x,OZ,2.3,1.9,C.mist));g.label(letters?'Letters sent':'Bookings made',0,0,3.8);
 const item=(i,col,k,a)=>{const o=g.slab(X[i],PZ+1,.85,1.2,col,.3);place(g,o,X[i]-.5+k,.22,OZ,a);return o};
 item(2,C.green,0);const unsure=item(3,C.gold,0),policy=letters?2:1;
 const reply=!c.target&&c.show.includes('v2');
 const first=reply?'The program collects the results and reuses saved work. What should you do about the letter with no reply?'
  :letters?'Each letter matters on its own. Watch what happens to the work still running.'
  :'The trip needs all four bookings. Watch what happens to the work still running.';
 const events=[
  a=>{people[0].m.color.set(C.red);state[0].set('Failed','bad');if(a)g.shake(people[0]);return 'The first branch fails. The second is still busy.'},
  a=>{
   if(c.v0===1){people[1].m.color.set(letters?C.red:C.mute);state[1].set('Stopped');return letters?'Cancelling the second branch stops a useful letter.':'The second is cancelled, since the trip is off anyway.'}
   item(1,c.v0===policy?C.green:C.red,0,a);state[1].set('Done');
   return c.v0===2?letters?'The others may finish, and every result is collected.':'The others may finish, so a useless booking is made.':letters?'The caller gets the error and stops listening. The second letter still goes out, unseen.':'The caller gets the error, but the second goes on and makes a useless booking.';
  },
  a=>{if(c.v1)return 'The third was finished. Its result is saved and used again.';item(2,C.red,1,a);return 'The third was finished, but it is done again. Now there are two.'},
  a=>{if(c.v2){unsure.m.color.set(C.green);state[3].set('Found');return 'The fourth never got a reply. A look-up shows that its '+thing+' went through.'}item(3,C.red,1,a);unsure.m.color.set(C.green);return 'The fourth never got a reply, so it is done again. The first try had worked.'},
  ()=>{
   if(!c.v1||!c.v2)return 'Doing the work again made a second '+thing+'.';
   if(c.v0===0)return letters?'The second letter went out, but the caller ignored its result.':'The error ended the wait. A booking still went through for the trip that is off.';
   if(c.v0!==policy)return letters?'Cancelling the others stopped a useful letter.':'Collecting results let another booking go through for the trip that is off.';
   if(c.target==='break')return letters?'The second letter went out and its result was saved.':'The work still running was stopped.';
   if(reply)return 'The program found a record of the first send. It sent no second letter.';
   return letters?'One letter failed, and the other results were saved.':'The work still running was stopped. No booking was made twice.';
  }
 ];
 if(reply)events.splice(0,3).forEach(draw=>draw(false));
 const task=tasks[c.target];
 return steps(r,task?task.solved(c,c):r.ok,first,events,1350);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 break:(s,c)=>{
  const letters=!!s.variant,right=c.v0===(letters?1:0);
  if(!c.v1)return right?letters?'The other letter was stopped, but a finished letter was sent a second time. Finished work had to be reused.'
    :'The other booking was left running, but a finished booking was made a second time. Finished work had to be reused.'
   :letters?'The other letter was not stopped, and a finished letter was sent a second time.'
   :c.v0===1?'The running booking was cancelled, not left running, and a finished booking was made a second time.'
   :'The program waited for every booking, so the error did not reach the caller at once. A finished booking was also made again.';
  if(right)return '';
  return letters?c.v0===0?'The caller got the error and stopped waiting, but nothing told the other letter to stop. It still went out.'
     :'Every letter was allowed to finish, so the useful letter still went out and its result was saved.'
   :c.v0===1?'The other booking was cancelled when the first one failed, so nothing was left running after the error.'
    :'The program waited for the other booking to finish before it reported, so the caller did not get the error at once.';
 },
};
