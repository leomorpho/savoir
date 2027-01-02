import {ripple,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['the same boost ripples further in a deep slump',ripple({...figures.town,slump:true}).rounds>ripple(figures.town).rounds],
 ['a nationwide boost in a boom may meet a rate rise',ripple(figures.town).offset],
 ['one state draws none',!ripple(figures.state).offset],
 ['imports leak away',ripple({slump:true,local:false,country:true}).rounds===0],
];
