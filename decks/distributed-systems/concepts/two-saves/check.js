import {place,figures,crashes,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=(f,c)=>place({...figures[f],...c});
export const claims=[
 ['saved, then crashed: an order nobody hears about',run('gap').saved&&!run('gap').shipped],
 ['sent, then crashed: others hear of an order that was never saved',!run('gap',{order:'msg'}).saved&&run('gap',{order:'msg'}).shipped===1],
 ['with an outbox every crash leaves a saved order whose message arrives',crashes.every(crash=>{const o=run('outbox',{crash});return o.saved&&o.sent>0})],
 ['a relay that crashes before marking sends twice',run('outbox').sent===2&&run('outbox').shipped===2],
 ['a receiver that skips repeats ships once',run('outbox',{recv:'skip'}).shipped===1],
];
