import {week,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(setup=>values.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=(f,c)=>week({...figures[f],...c});
export const claims=[
 ['four waits in memory fill two workers, and new orders are stuck',run('sleep').stuck],
 ['saved records hold no place, so new orders get through',run('sleep',{mode:'saved'}).held===0&&run('sleep',{mode:'saved'}).ok],
 ['more workers free a place but still hold one per wait',run('sleep',{workers:3}).ok&&run('sleep',{workers:3}).held===4],
 ['a deploy forgets waits in memory',run('deploy').lost===2],
 ['a deploy forgets no saved record',run('deploy',{mode:'saved'}).ok],
];
