import {expire,figures} from './model.js';
const values={def:['none','one','stale'],old:['ok','no'],page:['popular','quiet']};
export const settings=s=>values.def.flatMap(def=>values.old.flatMap(old=>values.page.map(page=>({def,old,page}))))
 .filter(c=>s.fixed.every(k=>c[k]===s[k]));
const run=c=>expire({...figures.rush,...c});
export const claims=[
 ['without a defence every visitor runs the same query and the database gives in',run({}).queries===8&&run({}).down],
 ['one rebuild while the others wait means one query',run({def:'one'}).queries===1&&run({def:'one'}).waited===7],
 ['serving the old copy means one query and nobody waits',run({def:'stale'}).queries===1&&run({def:'stale'}).waited===0],
 ['the old copy is wrong on a page that must be current',expire(figures.price).outdated&&!expire({...figures.price,def:'one'}).outdated],
 ['a quiet page needs no defence',!run({page:'quiet'}).down&&run({page:'quiet'}).queries===1],
];
