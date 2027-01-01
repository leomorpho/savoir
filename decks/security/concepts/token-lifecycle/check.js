import {visits,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const run=c=>visits({...figures.disabled,...c});
export const claims=[
 ['an API that only reads the token keeps accepting a disabled user until expiry',run({}).at30&&!run({}).got[2]],
 ['asking the server refuses at once',run({check:'ask'}).count===0],
 ['a shorter token shortens the window but does not remove it',run({life:15}).at5&&!run({life:15}).at30],
 ['cancelling the refresh token does not revoke the issued access token',run({refresh:'cancelled'}).at5],
 ['a refresh token that works outlasts expiry',run({life:15,refresh:'works'}).got[2]],
];
