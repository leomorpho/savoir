import {respond,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=c=>respond({...figures.example,...c});
export const claims=[
 ['removing the file leaves the copy active',run({}).open&&!run({}).file],
 ['revoking the exposed pass blocks the copy',!run({action:'mail'}).open],
 ['an unrelated revocation does not stop the copy',run({action:'reports'}).open],
 ['the two services have separate passes',!run({leak:'reports',action:'reports'}).open],
];
