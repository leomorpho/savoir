import {town,share,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,choices])=>all.flatMap(c=>choices.map(([value])=>({...c,[key]:value}))),[{}]);
export const claims=[
 ['a clean plant leaves a petrol car and gas boiler burning',town(figures.town).car&&town(figures.town).home],
 ['switching the car leaves the boiler',town({...figures.town,ev:true}).home],
 ['power alone covers a minority of these tiles',share(figures.tiles).clean<5],
 ['switching everything covers them all',share({switched:3}).clean===10],
];
