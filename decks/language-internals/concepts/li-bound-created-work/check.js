import {run,settings as fields} from './model.js';
export const settings=s=>fields(s)[0][2].map(([mode])=>({mode}));
export const claims=[
 ["internal permits leave four waiting",run('inside').waiting===4],
 ["early admission fills both connections without waiters",run('before').created===2&&run('before').active===2],
 ["serial admission leaves one connection idle",run('serial').active===1],
];
