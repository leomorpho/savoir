import {retire,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,values])=>all.flatMap(c=>values.map(([v])=>({...c,[key]:v}))),[{}]);
export const claims=[
 ['moving only the web app leaves the batch caller broken',retire({move:'web'}).failed[1]&&!retire({move:'web'}).failed[0]],
 ['moving only the batch caller leaves the web app broken',retire({move:'batch'}).failed[0]&&!retire({move:'batch'}).failed[1]],
 ['removing the old contract is safe only after both callers move',retire({move:'both'}).safe&&['web','batch'].every(move=>!retire({move}).safe)],
];
