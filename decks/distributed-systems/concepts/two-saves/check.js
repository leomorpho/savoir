import {place,figures,orders,crashes,recvs} from './model.js';
export const settings=s=>(s.lock==='order'?[s.order]:orders).flatMap(order=>crashes.flatMap(crash=>(s.lock==='recv'?[s.recv]:recvs).map(recv=>({order,crash,recv}))));
const run=(f,c)=>place({...figures[f],...c});
export const claims=[
 ['saved, then crashed: an order nobody hears about',run('gap').saved&&!run('gap').shipped],
 ['sent, then crashed: others hear of an order that was never saved',!run('gap',{order:'msg'}).saved&&run('gap',{order:'msg'}).shipped===1],
 ['with an outbox every crash leaves a saved order whose message arrives',crashes.every(crash=>{const o=run('outbox',{crash});return o.saved&&o.sent>0})],
 ['a relay that crashes before marking sends twice',run('outbox').sent===2&&run('outbox').shipped===2],
 ['a receiver that skips repeats ships once',run('outbox',{recv:'skip'}).shipped===1],
];
