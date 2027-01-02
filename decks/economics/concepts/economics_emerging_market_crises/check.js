import {ledger,rush,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['a home seller with dollar debt ends short',ledger(figures.debt).short],
 ['a local loan does not swell',!ledger({...figures.debt,dollars:false}).short],
 ['without reserves the rush leaves a gap',rush(figures.jar).gap===2],
 ['enough reserves meet it',rush({...figures.jar,stock:2}).gap===0],
];
