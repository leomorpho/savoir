import {judge,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const run=c=>judge({...figures.stack,...c});
export const claims=[
 ['no number of grants beats a matching deny',[1,3].every(grants=>run({grants}).stop==='deny')],
 ['a limit that includes the action grants nothing alone',run({grants:0,deny:false}).stop==='grant'],
 ['a grant works only inside the limit',run({limit:false,deny:false}).stop==='limit'],
 ['grant, limit and no deny let the request through',run({deny:false}).allowed],
];
