import {expire,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=c=>expire({...figures.rush,...c});
export const claims=[
 ['without a defence every visitor runs the same query and the database gives in',run({}).queries===8&&run({}).down],
 ['one rebuild while the others wait means one query',run({def:'one'}).queries===1&&run({def:'one'}).waited===7],
 ['serving the old copy means one query and nobody waits',run({def:'stale'}).queries===1&&run({def:'stale'}).waited===0],
 ['the old copy is wrong on a page that must be current',expire(figures.price).outdated&&!expire({...figures.price,def:'one'}).outdated],
 ['the same old-copy rule is fine for news and wrong for prices, even with one visitor',
  ['quiet','popular'].every(page=>expire({...figures.price,page}).outdated&&!expire({...figures.price,page,old:'ok'}).outdated)],
 ['a quiet page needs no defence',!run({page:'quiet'}).down&&run({page:'quiet'}).queries===1],
];
