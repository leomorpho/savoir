import {settings as controls,status,covers} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['Without a border crossing a family is internally displaced',status(false)==='internal'],
 ['Crossing allows a claim but does not settle it',status(true)==='seek'],
 ['Help must reach nearby and last',covers({where:'near',span:'years'})&&!covers({where:'far',span:'years'})&&!covers({where:'near',span:'season'})],
];
