import {call,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const run=c=>call({...figures.login,...c});
export const claims=[
 ['checking only the signature, the API accepts a login token',run({}).accepted],
 ['checking the audience, it refuses that token',!run({check:'aud'}).accepted],
 ['it also refuses a token for another API',!run({check:'aud',send:'billing'}).accepted],
 ['its own token passes',run({check:'aud',send:'orders'}).accepted],
];
