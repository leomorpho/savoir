import {leave,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const run=(f,c)=>leave({...figures[f],...c});
export const claims=[
 ['one after the other, the check alone keeps a doctor on call',run('gone',{order:'turns'}).onCall===1],
 ['asking at once, both checks pass and nobody is left',run('gone').onCall===0],
 ['locking only your own row does not help',leave(figures.own).onCall===0],
 ['locking the rows you read makes Ben wait',run('gone',{lock:'read'}).onCall===1&&run('gone',{lock:'read'}).how==='waits'],
 ['a shared row makes the two collide',run('own',{row:'ward'}).onCall===1&&run('own',{row:'ward'}).how==='rejected'],
 ['one row for everybody also hits another ward',run('own',{row:'all'}).cal&&!run('own',{row:'ward'}).cal&&!run('gone',{lock:'read'}).cal],
];
