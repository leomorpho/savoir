import {alerts,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=c=>alerts({...figures.example,...c});
export const claims=[
 ['a quiet day has as many false alarms as real ones',run({}).benign===1&&run({}).real===1],
 ['a busy day fills the tray with false alarms',run({day:'busy'}).benign===5&&run({day:'busy'}).real===1],
 ['linking by account keeps only the incident',run({task:'fix',rule:'account'}).benign===0&&run({task:'fix',rule:'account'}).real===1],
 ['linking by time alone keeps a coincidence',run({task:'fix',rule:'time'}).benign>0],
 ['a cut feed with no check leaves the team with nothing',run({task:'break',feed:'cut',check:'off'}).blind],
];
