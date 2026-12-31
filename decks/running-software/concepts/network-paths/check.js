import {sim,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const memory=c=>sim({...figures.memory,...c}),road=c=>sim({filter:'stateful',inRule:true,reply:'none',route:false,...c});
export const claims=[
 ['a stateless filter with no outbound rule blocks the reply although the request arrived',memory({}).arrives&&!memory({}).delivered],
 ['a stateful filter lets the reply out with no rule',memory({filter:'stateful'}).delivered],
 ['a rule for port 443 outbound does not cover the reply',!memory({reply:'web'}).leaves&&memory({reply:'temp'}).delivered],
 ['permission without a route back delivers nothing',road({}).leaves&&!road({}).delivered&&road({route:true}).delivered],
];
