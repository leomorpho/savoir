import {find,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const run=c=>find({...figures.map,...c});
export const claims=[
 ['searching only your own cell misses a close café across the line',run({}).missed===1],
 ['searching the cells the circle touches finds it',run({cells:'near'}).missed===0&&run({cells:'near'}).extra===0],
 ['listing every candidate returns far places',run({cells:'near',check:'all'}).extra===2&&run({check:'all'}).extra===1],
];
