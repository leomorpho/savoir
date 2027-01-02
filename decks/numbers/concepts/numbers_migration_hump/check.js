import {settings as controls,money,reaches} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['More savings open more places',money({savings:'more'})>money({savings:'little'})],
 ['Only savings and a contact reach the far country',reaches({savings:'more',contact:'yes'},4)&&!reaches({savings:'more',contact:'none'},4)&&!reaches({savings:'some',contact:'yes'},4)],
 ['A poor household can still move next door',reaches({savings:'little',contact:'none'},1)],
];
