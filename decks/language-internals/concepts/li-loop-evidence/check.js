import {run,settings as fields} from './model.js';
export const settings=s=>fields(s)[0][2].map(([mode])=>({mode}));
export const claims=[
 ["a blocking call holds up the timer",run('block').blocked],
 ["pool wait comes before sending",!run('queue').sent&&!run('queue').blocked],
 ["an outstanding reply leaves the loop free",run('remote').sent&&!run('remote').blocked],
];
