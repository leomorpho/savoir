import {check,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,values])=>all.flatMap(c=>values.map(([v])=>({...c,[key]:v}))),[{}]);
const run=c=>check({...figures.rule,...c});
export const claims=[
 ['a blocked promotion passes even with a faulty rule for A',run({}).pass&&!run({}).promoted],
 ['allowing the promotion exposes two leaders',!run({promo:'on'}).pass],
 ['with the promotion reached, a pass needs A to step down',run({promo:'on',old:'down'}).pass&&run({promo:'on',old:'down'}).promoted],
];
