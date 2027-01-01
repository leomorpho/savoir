import {run,settings as fields} from './model.js';
export const settings=s=>fields(s)[0][2].map(([mode])=>({mode}));
export const claims=[
 ["an immediate answer can keep the turn",!run('hit').paused],
 ["a pending read suspends",run('read').paused&&!run('read').cached],
 ["a deliberate yield works on a hit",run('yielded').cached&&run('yielded').paused],
];
