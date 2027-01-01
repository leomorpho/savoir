import {run,settings as fields} from './model.js';
export const settings=s=>fields(s)[0][2].map(([mode])=>({mode}));
export const claims=[
 ["a plain flag orders nothing",!run('plain').ordered],
 ["an atomic store publishes earlier writes",run('atomic').ok],
 ["later writes are not covered",run('late').ordered&&!run('late').ok],
];
