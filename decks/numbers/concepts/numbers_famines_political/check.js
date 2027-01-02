import {chain,mend,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,choices])=>all.flatMap(c=>choices.map(([value])=>({...c,[key]:value}))),[{}]);
export const claims=[
 ['a cut road stops food although the market is full',!chain(figures.road).reaches],
 ['opening it lets food through in this case',chain({...figures.road,open:true}).reaches],
 ['with no means an open road is not enough',!chain(figures.wages).reaches],
 ['a bigger harvest mends none of the breaks',[0,1,2].every(problem=>!mend({problem,fix:0}).reaches)],
];
