import {sim,policy,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['a price makes the cheap factory cut more',sim({price:6}).cuts[0]>sim({price:6}).cuts[1]],
 ['a price reaches the same total more cheaply than equal cuts',sim({price:6}).total===8&&sim({price:6}).cost<sim({split:4,total:8}).cost],
 ['a tax holds the price while the amount moves',policy({tool:'tax'},1).price===policy({tool:'tax'},.5).price&&policy({tool:'tax'},1).cut!==policy({tool:'tax'},.5).cut],
 ['a cap holds the amount while the price moves',policy({tool:'cap'},1).cut===policy({tool:'cap'},.5).cut&&policy({tool:'cap'},1).price!==policy({tool:'cap'},.5).price],
];
