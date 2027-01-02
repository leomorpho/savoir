import {hill,gain,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,choices])=>all.flatMap(c=>choices.map(([value])=>({...c,[key]:value}))),[{}]);
export const claims=[
 ['equal amounts squash most households into the first group',hill(figures.ruler)[0]>hill(figures.ruler).reduce((a,b)=>a+b)/2],
 ['doublings show a hump with its peak inside',hill({doubling:true})[2]>hill({doubling:true})[0]&&hill({doubling:true})[2]>hill({doubling:true})[5]],
 ['one extra unit doubles an income of one',gain(figures.gain).doubled],
 ['and not an income of eight',!gain({...figures.gain,who:1}).doubled],
];
