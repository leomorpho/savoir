import {meal,bins,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,choices])=>all.flatMap(c=>choices.map(([value])=>({...c,[key]:value}))),[{}]);
export const claims=[
 ['shipped peas stay below local beef in this illustration',meal({peas:true,far:true}).total<meal(figures.meal).total],
 ['homes and restaurants hold more than the shops here',bins({...figures.bins,home:true}).amount>bins(figures.bins).amount],
 ['edible waste is less than all discards',bins({home:true,edible:true}).amount<bins({home:true,edible:false}).amount],
];
