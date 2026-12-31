import {sim,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=c=>sim({...figures.full,...c});
const roll=c=>sim({roll:true,small:6,range:'small',machines:2,stop:'after',...c});
export const claims=[
 ['tasks wait although seats are empty',!run({}).done&&run({}).empty>0],
 ['another machine does not start one more task',run({add:'machine'}).up===run({}).up],
 ['more addresses start them all',run({add:'range'}).done],
 ['an update that keeps every old task needs addresses for both sets',!roll({}).done&&roll({range:'large'}).done],
 ['more machines do not supply the addresses an update needs',!roll({machines:3}).done],
];
