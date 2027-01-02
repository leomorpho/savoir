import {sim,figures,bestMarket,hidden,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
const at=(f,more)=>sim({...figures[f],...more});
export const claims=[
 ['trade falls as the partner moves away',at('apart').trade>at('apart',{far:1}).trade&&at('apart',{far:1}).trade>at('apart',{far:2}).trade],
 ['cheap freight helps but a far partner still trades less than a near one',at('freight',{cheap:true}).trade>at('freight').trade&&at('freight',{cheap:true}).trade<at('freight',{far:0}).trade],
 ['a bigger partner at the same distance trades more',sim({size:3}).trade>sim({size:2}).trade],
 ['there is a single cheapest market in every round',[0,1,2].every(o=>{const s=hidden(o).map(x=>x.reduce((a,b)=>a+b));return s.filter(v=>v===s[bestMarket(o)]).length===1})],
];
