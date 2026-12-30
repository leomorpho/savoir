import {funds,accounts,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
const end=extra=>funds({...figures.fee,extra}).at(-1);
export const claims=[
 ['the gap is bigger than the extra fees, the rest is lost growth',[.005,.01,.02].every(e=>{const x=end(e);return x.cheap-x.dear>x.more&&x.lost>0})],
 ['deferring at the same rate leaves more',accounts({years:30}).spend>accounts({years:30}).yearly],
 ['a deferred balance overstates what is yours',accounts({years:30}).balance>accounts({years:30}).spend],
];
