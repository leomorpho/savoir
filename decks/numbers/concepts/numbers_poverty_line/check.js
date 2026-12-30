import {sim,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
const count=(line,prices)=>sim({kind:'count',line,prices}).count;
const trend=(was,now)=>sim({kind:'trend',was,now});
export const claims=[
 ['a higher line counts more households',count(4,false)>count(3,false)],
 ['new price data alone changes the count',count(3,true)!==count(3,false)&&count(4,true)!==count(4,false)],
 ['the same change falls at one line and rises at another',trend(3,3).dir==='fall'&&trend(4,4).dir==='rise'],
];
