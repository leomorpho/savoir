import {crowd,pull,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ["a large total spread over many people moves nobody",!crowd({people:300,fee:5}).turns],
 ["the same total on few people is worth turning up for",crowd({people:3,fee:5}).turns],
 ["a strong enough force can defeat a large stake",pull({stake:'large',force:'strong'}).removed&&!pull({stake:'large',force:'weak'}).removed],
];
