import {replay,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const run=c=>replay({...figures.drop,...c});
export const claims=[
 ['confirming before saving can lose a message',run({}).lost],
 ['saving before confirming brings the message again',run({order:'save'}).resent.includes(2)&&!run({order:'save'}).lost],
 ['a phone that skips repeats counts it once',!run({order:'save'}).twice],
 ['a phone that applies everything counts it twice',run({order:'save',repeats:'apply'}).twice],
];
