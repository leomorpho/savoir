import {run,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const days=['Tue','Fri'];
export const claims=[
 ['reading the clock gives another price on another day',days.every(placed=>!run({def:'clock',placed}).same)],
 ['passing today in does not help: it is the wrong fact',days.every(placed=>!run({def:'today',placed}).same&&run({def:'today',placed}).testable)],
 ['passing the order day gives the same price on any day',days.every(placed=>run({def:'order',placed}).same&&run({def:'order',placed}).testable)],
 ['on the same day the fault stays hidden',days.every(placed=>run({def:'clock',placed,again:'same'}).same)],
];
