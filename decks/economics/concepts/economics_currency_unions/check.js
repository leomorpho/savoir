import {slump,panic,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['with no cushion jobs are lost',slump(figures.map).idle===4],
 ['moving or shared budgets soften the slump',slump({help:'move'}).idle<4&&slump({help:'budget'}).idle<4],
 ['a credible central bank calms a sound member without spending',panic({...figures.flee,backstop:'bank'}).calm&&panic({...figures.flee,backstop:'bank'}).spent===0],
 ['it cannot repair unsound finances',!panic({finances:'unsound',backstop:'bank'}).calm],
];
