import {SHARE,doubles,ready,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['a sudden fall raises the old share faster',SHARE.sudden[3]>SHARE.gradual[3]],
 ['the share doubles within the shown decades only after a sudden fall',doubles('sudden')===2&&doubles('gradual')===-1],
 ['waiting for queues is too late',!ready({fall:'sudden',start:'queue'}).ok&&ready({fall:'sudden',start:'early'}).ok],
];
