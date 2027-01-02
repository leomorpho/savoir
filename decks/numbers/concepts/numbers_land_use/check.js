import {flow,ground,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,choices])=>all.flatMap(c=>choices.map(([value])=>({...c,[key]:value}))),[{}]);
export const claims=[
 ['feeding animals puts less food on plates than eating the grain',flow(figures.harvest).plates<flow({to:0}).plates],
 ['fuel puts none there',flow({to:2}).plates===0],
 ['crops fail on this steep hill',ground(figures.slope).food===0],
 ['grazing gives some food there',ground({...figures.slope,use:2}).food>0],
];
