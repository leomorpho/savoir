import {leak,expiry,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const run=c=>leak({...figures.leaked,...c});
export const claims=[
 ['cancelling a shared key stops all three services',run({}).locked.length===3],
 ['with one key each, only the leaked identity is cut off',run({keys:'own'}).locked.join()==='B'&&!run({keys:'own'}).thief],
 ['expiry does not stop whoever controls a service from renewing',expiry({got:'taken',act:'expire'}).thief],
 ['ending renewal does',!expiry({got:'taken',act:'stop'}).thief],
 ['a copied key dies at expiry',!expiry({got:'copy',act:'expire'}).thief],
];
