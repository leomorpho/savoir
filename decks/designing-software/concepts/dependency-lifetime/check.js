import {serve,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
export const claims=[
 ['one session made at startup reaches later requests',serve({def:'startup'}).leaks===2],
 ['a factory called once behaves the same',serve({def:'kept'}).leaks===2&&!serve({def:'kept'}).closed],
 ['a new session per request leaks nothing and is closed',serve({def:'each'}).leaks===0&&serve({def:'each'}).closed],
 ['a field is safe when the handler lives for one request',serve({clerk:'each',session:'field'}).leaks===0],
 ['a long-lived handler is safe when the session is only passed in',serve({clerk:'one',session:'arg'}).leaks===0],
];
