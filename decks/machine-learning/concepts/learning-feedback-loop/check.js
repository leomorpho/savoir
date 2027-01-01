import {run,settings as fields,applicants} from './model.js';
export const settings=s=>fields(s).reduce((all,[key,,values])=>all.flatMap(c=>values.map(([v])=>({...c,[key]:v}))),[{}]);
export const claims=[
 ['higher-only approvals leave lower scores without labels',run({approval:'high'}).low===0&&run({approval:'high'}).high>0],
 ['lower-only approvals leave higher scores without labels',run({approval:'low'}).high===0&&run({approval:'low'}).low>0],
 ['sampling both ranges improves coverage without observing every outcome',run({approval:'both'}).covered&&run({approval:'both'}).missing>0],
 ['unobserved applicants include both possible outcomes',new Set(applicants.filter(p=>!run({approval:'high'}).ids.includes(p.id)).map(p=>p.paid)).size===2],
];
