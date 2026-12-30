import {report,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const run=c=>report({...figures.twice,...c});
export const claims=[
 ['two newest reads around the transfer count the money twice',run({}).total===12],
 ['the other direction makes money go missing',run({from:'B'}).total===8],
 ['before or after the report nothing goes wrong',run({when:'before'}).total===10&&run({when:'after'}).total===10],
 ['one view gives a total that existed, and the transfer does not wait',run({view:'one'}).total===10&&!run({view:'one'}).waits],
 ['a single query sees one moment',run({reads:'one'}).total===10],
 ['locking the accounts gives a right total but the transfer waits',run({view:'lock'}).total===10&&run({view:'lock'}).waits],
];
