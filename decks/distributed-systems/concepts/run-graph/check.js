import {simulate,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const run=c=>simulate({...figures.flow,...c});
export const claims=[
 ['three reports with a repeat open a counting join before all three branches finish',run({a:0}).opensAt===2&&run({a:0}).early],
 ['the latest report alone opens the join at the first report',run({a:2}).opensAt===0&&run({a:2}).early],
 ['finished names keeps the join waiting through a repeat and opens it when all three finish',
  !run({a:1}).ready&&run({a:1,b:1}).complete&&run({a:1,b:1}).ready&&!run({a:1,b:1}).early]
];
