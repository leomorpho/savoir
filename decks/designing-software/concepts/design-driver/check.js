import {serve,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['copies that update later can sell the last seat twice',serve(figures.seat).twice],
 ['one database sells once but the far buyer waits',!serve({...figures.seat,place:'one'}).twice&&serve({...figures.seat,place:'one'}).slow],
 ['for a count that may lag, copies win',serve({need:'likes',place:'two'}).ok&&!serve({need:'likes',place:'one'}).ok],
];
