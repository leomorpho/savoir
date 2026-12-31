import {sim,PARTS,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['only a standby for the slow part meets the target',PARTS.every(slow=>PARTS.every(warm=>sim({slow,warm}).met===(warm===slow)))],
 ['two warm parts still miss it when the slow one is cold',PARTS.every(slow=>PARTS.every(cold=>sim({slow,cold}).met===(cold!==slow)))],
 ['the times of the parts add up along the chain',sim({slow:'database',warm:'app'}).minutes===90],
];
