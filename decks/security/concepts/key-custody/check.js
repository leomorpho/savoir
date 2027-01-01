import {access,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=c=>access({...figures.example,...c});
export const claims=[
 ['storage alone gives a sealed copy',run({}).copy&&!run({}).read],
 ['key service alone gives no copy',!run({grant:'key'}).copy],
 ['both permissions enable a restore',run({grant:'both'}).read],
 ['a second grant can complete an existing pair',run({held:'key'}).read&&run({held:'store',grant:'key'}).read],
];
