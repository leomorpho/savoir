import {sim,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=c=>sim({...figures.three,...c});
export const claims=[
 ['two peerings do not carry A to C',!run({}).api],
 ['a hub forwards, and its failure cuts the path',run({link:'hub'}).api&&!run({link:'hub',fail:'hub'}).api],
 ['an endpoint gives one service only, even with equal addresses',run({link:'endpoint',overlap:true}).api&&!run({link:'endpoint'}).data],
 ['a direct link opens the whole network',run({link:'direct'}).data],
 ['equal addresses stop joined networks',!run({link:'direct',overlap:true}).api&&!run({link:'hub',overlap:true}).api],
];
