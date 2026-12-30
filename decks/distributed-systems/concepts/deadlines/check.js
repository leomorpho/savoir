import {simulate,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const run=(f,c)=>simulate({...figures[f],...c});
export const claims=[
 ['fresh limits give lower calls time after the user leaves',run('trace').limits.join() === '10,12,14'&&run('trace').late],
 ['sharing the limit leaves less time for lower calls and skips a retry that cannot finish',run('trace',{v0:1}).limits.every(t=>t===10)&&!run('trace',{v0:1}).retry],
 ['a shared deadline without cancellation leaves work running',run('stop').late&&!run('stop').retry],
 ['all three safeguards bound work',run('stop',{v1:1}).ok]
];
