import {play,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const firsts=['pay','cancel'];
export const claims=[
 ['a plain write lets the second caller overwrite the first',firsts.every(first=>play({def:'set',first}).broken)],
 ['testing first fails when both read together',firsts.every(first=>play({def:'check',first}).broken)],
 ['and looks correct when the calls come one after the other',firsts.every(first=>!play({def:'check',first,when:'after'}).broken)],
 ['a write that requires an open order refuses the second either way',firsts.every(first=>['together','after'].every(when=>play({def:'move',first,when}).refused))],
];
