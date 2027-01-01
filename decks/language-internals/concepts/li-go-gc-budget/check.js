import {run,settings as fields} from './model.js';
export const settings=s=>fields(s)[0][2].map(([mode])=>({mode}));
export const claims=[
 ["much room means one collection",run('small').runs===1&&!run('small').over],
 ["little room means frequent collection",run('near').runs===4],
 ["a live set above the soft limit exceeds it",run('over').over],
];
