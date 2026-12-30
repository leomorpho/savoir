import {job,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(setup=>values.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=(f,c)=>job({...figures[f],...c});
export const claims=[
 ['a paused worker that is replaced wakes up, and two do the job',run('pause').two],
 ['a monitor that waits longer than the pause does not replace it',!run('pause',{limit:'medium'}).replaced],
 ['a long limit leaves a dead job lying until it is late',run('dead',{limit:'long'}).late&&run('dead',{limit:'long'}).bStart===16],
 ['a shorter limit brings a dead job back in time',!run('dead',{limit:'short'}).late],
 ['carrying on from the last report repeats less work and meets the deadline in the lesson',run('dead').late&&!run('dead',{resume:'report'}).late&&run('dead',{resume:'report'}).bDone<run('dead').bDone],
];
