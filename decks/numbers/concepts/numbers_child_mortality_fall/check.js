import {settings as controls,saved,deaths} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['A store in town reaches neither child',!saved('birth','stock')&&!saved('diarrhoea','stock')],
 ['Each need has its own tool',saved('birth','birth')&&!saved('birth','home')&&saved('diarrhoea','home')],
 ['Moving births to the risky place raises the total',deaths({move:'high',risk:'same'})>deaths({move:'none',risk:'same'})&&deaths({move:'low',risk:'same'})<deaths({move:'none',risk:'same'})],
];
