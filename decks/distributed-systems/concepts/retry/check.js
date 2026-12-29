import {send,figures} from './model.js';
const states=['up','blip','down'],tries=[1,2,3];
export const settings=s=>s.hidden?[0,1,2].map(pick=>({pick})):tries.flatMap(a=>tries.flatMap(b=>tries.flatMap(c=>states.map(db=>({att:[a,b,c],db}))))).filter(c=>s.lock<0||c.att[s.lock]===1);
const run=(f,c)=>send({...figures[f],...c});
export const claims=[
 ['without a retry the order is lost, with one it is saved',!run('one').ok&&run('one',{att:[1,1,2]}).ok],
 ['three layers of 3 tries give 27 calls, one layer gives 3',run('storm').n[3]===27&&run('storm',{att:[1,1,3]}).n[3]===3],
 ['a retry above the charge charges twice, one at the charge only once',run('twice').charges===2&&run('twice',{att:[1,1,3]}).charges===1&&run('twice',{att:[1,1,3]}).ok],
];
