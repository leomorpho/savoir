import {call,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
export const claims=[
 ['a client that reads the words breaks when they change',['reword','translate'].every(change=>call({def:'words',change}).ends==='gives-up')],
 ['a client that reads the code still delivers',['reword','translate','inside','none'].every(change=>call({def:'code',change}).delivered)],
 ['resending at once on any error overloads the server',call({def:'any',change:'none'}).ends==='flood'],
 ['a private rename breaks no client that reads words or codes',['words','code'].every(def=>call({def,change:'inside'}).delivered)],
];
