import {office,pair,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ["the assistant typing frees all eight case hours",office({who:'assistant'}).cases===8&&office({who:'lawyer'}).cases===4],
 ["splitting by lower sacrifice gives 6 pages and 4 layouts",pair({ana:'translate',ben:'design'}).pages===6&&pair({ana:'translate',ben:'design'}).layouts===4],
];
