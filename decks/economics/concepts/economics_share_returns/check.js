import {sim,pickShares,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
const run=sample=>sim({...figures.winner,sample});
export const claims=[
 ['looking only at the winner flatters the expectation',run('winner').avg>run('all').avg],
 ['leaving out vanished markets still flatters it',run('survivors').avg>run('all').avg],
 ['a market can beat a safe loan while most shares do not',pickShares({hold:'all'}).beats&&pickShares({}).g.filter(v=>v<2).length>5],
 ['a handful of picks can miss the big winner',!pickShares({hold:'three'}).beats],
];
