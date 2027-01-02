import {settings as controls,followed,workRelated} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['A success share follows the same people with appeals',followed({cohort:'mine',appeals:'in'})&&!followed({cohort:'year',appeals:'in'})&&!followed({cohort:'mine',appeals:'out'})],
 ['Work reaches beyond the work visa line',workRelated('with',4,3)>workRelated('visa',4,3)&&workRelated('with',4,3)<workRelated('all',4,3)],
];
