import {simulate,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,values])=>
 all.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const run=(f,c={})=>simulate({...figures[f],...c});
export const claims=[
 ['a reader left open keeps every copy made old since its view',run('lunch').left===6&&run('lunch').stuck],
 ['cleaning more often does not help against it',run('lunch',{clean:'often'}).left===6],
 ['copies that were old before the view can still go',run('lunch',{clean:'often'}).left===run('lunch').left&&run('lunch').ev.at(-1).gone.length===2&&run('lunch').ev.at(-1).gone.every(d=>!d.late)],
 ['a reader that ends its transaction lets cleanup keep the pile small',run('close',{reader:'short'}).left===0&&run('close',{reader:'short'}).peak<=3],
 ['an idle limit ends the session and the cleaner catches up',run('close',{limit:true}).cut&&run('close',{limit:true}).left===0],
 ['the idle limit cuts off a job that still had work',run('close',{who:'job',limit:true}).unfinished&&!run('close',{who:'job',reader:'short'}).unfinished],
];
