import {sim,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
const young=sim({shape:'young',kids:2}),old=sim({shape:'old',kids:2}),low=sim({shape:'young',kids:1.5});
export const claims=[
 ['with two per two adults, a young population grows while newborns stay level',young.totals[1]>young.totals[0]&&young.path[2][0]===young.path[0][0]],
 ['an old population keeps shrinking at two per two adults',old.totals[1]<old.totals[0]&&old.totals[2]<old.totals[1]],
 ['even below two, a young population grows at first',low.totals[1]>low.totals[0]&&low.totals[3]<low.totals[1]],
 ['equal groups hold the total at two',sim({shape:'even',kids:2}).totals.every(t=>t===24)],
];
