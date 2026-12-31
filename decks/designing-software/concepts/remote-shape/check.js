import {fetch,ROOM,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
export const claims=[
 ['one query per order grows with the list',fetch({def:'each',n:6}).queries===6&&fetch({def:'each',n:8}).queries===8],
 ['running them at once does the same work and crowds the database',fetch({def:'all'}).queries===fetch({def:'each'}).queries&&fetch({def:'all'}).atOnce>ROOM],
 ['a batch needs one query',fetch({def:'batch',n:8}).queries===1],
 ['with one order every way costs one query',['each','all','batch'].every(def=>fetch({def,screen:'one'}).queries===1)],
];
