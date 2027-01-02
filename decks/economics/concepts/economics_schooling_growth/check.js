import {settings as controls,output} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['A certificate for everyone adds no output',output({teaches:'paper',firms:true})===output({teaches:'paper',firms:false})],
 ['A skill raises output only where workplaces can use it',output({teaches:'skill',firms:true})>output({teaches:'skill',firms:false})],
];
