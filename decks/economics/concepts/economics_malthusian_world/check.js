import {field,plague,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ["one harvest gain with large families ends back near the old level",field({advance:'once',families:'large'}).food.at(-1)===2],
 ["repeated gains with small families keep raising food",field({advance:'repeated',families:'small'}).rising],
 ["a plague gain fades when numbers recover",plague({shock:'plague',numbers:'recover'}).fade],
];
