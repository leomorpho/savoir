import {run,figures,settings as fields} from './model.js';
export const settings=s=>fields(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const figure=(f,c)=>run({...figures[f],...c});
export const claims=[
 ['one Billing try loses the order, two or three save it',!figure('one').ok&&[2,3].every(tries=>figure('one',{tries}).ok)],
 ['Billing retries first, then Orders, then Website, giving 3, 9 and 27 database calls',[
  [1,1,1,3],[1,1,3,9],[1,3,9,27],
 ].every((counts,i)=>figure('storm',{layers:i+1}).n.every((n,j)=>n===counts[j]))&&figure('storm').n[3]===27],
 ['Website and Orders charge twice, and Billing charges once and saves the order',
  figure('twice').charges===2&&figure('twice',{who:1}).charges===2&&figure('twice',{who:2}).charges===1&&figure('twice',{who:2}).ok],
];
