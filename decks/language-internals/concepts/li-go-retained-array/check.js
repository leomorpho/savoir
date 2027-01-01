import {run,settings as fields} from './model.js';
export const settings=s=>fields(s)[0][2].map(([mode])=>({mode}));
export const claims=[
 ["a subslice keeps the buffer",!run('view').copied],
 ["capacity does not free it",run('capped').capped&&!run('capped').ok],
 ["a copy frees it",run('copy').ok],
];
