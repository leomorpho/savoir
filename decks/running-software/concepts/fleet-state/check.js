import {dashboard,figures,EVIDENCE,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['with the report lost, an updated and a rolled back machine look the same',dashboard(figures.unseen).shows===dashboard({...figures.unseen,truth:'old'}).shows],
 ['a matching screen does not prove health once reports stop',dashboard({kind:'good',truth:'bad',report:'lost'}).wrong],
 ['a key proof and an old report leave the result unknown',EVIDENCE.signed.is==='unknown'&&EVIDENCE.stale.is==='unknown'],
];
