import {world,pair,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,choices])=>all.flatMap(c=>choices.map(([value])=>({...c,[key]:value}))),[{}]);
const [start,catchUp,far]=[0,1,2].map(stage=>world({...figures.ruler,stage}));
export const claims=[
 ['catching up widens gaps inside and narrows them across all',catchUp.within>start.within&&catchUp.all<start.all],
 ['going far ahead pushes the world measure back up',far.all>catchUp.all],
 ['doubling keeps the ratio and widens the gap',pair(figures.pair).ratio===10&&pair(figures.pair).gap===90],
];
