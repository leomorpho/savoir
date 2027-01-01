import {run,settings as fields} from './model.js';
export const settings=s=>fields(s)[0][2].map(([mode])=>({mode}));
export const claims=[
 ["the request context cancels the job",run('request').tied],
 ["no deadline leaves the wait unbounded",!run('open').tied&&!run('open').bounded],
 ["an owned deadline bounds the job",!run('own').tied&&run('own').bounded],
];
