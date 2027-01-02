import {policy,defence,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['keeping all three strains the peg',policy(figures.three).strain],
 ['giving up any one removes the strain',['peg','open','own'].every(drop=>!policy({drop}).strain)],
 ['a rise traders think will be reversed does not hold the peg',!defence(figures.belief).holds],
 ['a believed rise holds it',defence({...figures.belief,kept:true}).holds],
];
