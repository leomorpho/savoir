import {leader,books,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['the yearly total and per person rank the two differently',leader(0)!==leader(1)],
 ['a country that industrialised early can lead on the built-up total',leader(2)===1],
 ['moving a factory lowers the territorial figure only',books({abroad:true,used:0}).shown<books({abroad:true,used:1}).shown],
];
