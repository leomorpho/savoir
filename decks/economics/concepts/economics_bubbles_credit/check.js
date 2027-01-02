import {family,bet,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['the same fall leaves a large borrower with little cushion',family(figures.house).after<family({loan:0}).after],
 ['and a sharper spending cut',family(figures.house).cut>family({loan:0}).cut],
 ['a right bet with thin cash can fail before the crash',!bet(figures.bubble).survives],
 ['deep cash keeps this one open',bet({...figures.bubble,deep:true}).survives],
];
