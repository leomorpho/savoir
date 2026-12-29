import {visit,figures,DB} from './model.js';
const checks=['on','work','db'];
export const settings=()=>checks.flatMap(check=>[-1,0,1,2,DB].map(broken=>({check,broken})));
const run=(f,c)=>visit({...figures[f],...c});
export const claims=[
 ['with the database check a database outage removes all three servers and not one page loads',run('deep').up.length===0&&run('deep').loaded===0],
 ['without it the help pages keep loading',run('deep',{check:'work'}).up.length===3&&run('deep',{check:'work'}).loaded===3],
 ['a shallow check keeps sending visitors to the stuck server',run('shallow').up.includes(1)&&run('shallow').loaded<6],
 ['a check of its own work removes only the stuck server',String(run('shallow',{check:'work'}).up)==='0,2'&&run('shallow',{check:'work'}).loaded===6],
];
