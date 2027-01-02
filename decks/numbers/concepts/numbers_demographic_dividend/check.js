import {support,gain,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['support eases after births fall, then gets harder again',support({births:'fallen'}).ratio>support({births:'fallen',time:'now'}).ratio&&support({births:'fallen',time:'later'}).ratio<support({births:'fallen'}).ratio],
 ['the same age shape gains nothing without jobs',gain({births:'fallen',jobs:'good'})&&!gain({births:'fallen',jobs:'poor'})],
];
