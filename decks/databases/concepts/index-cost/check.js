import {simulate} from './model.js';
export {settings} from '../../storage.js';
const run=(a,b)=>simulate({a,b,v:0});
export const claims=[
 ["partial indexing avoids finished-job maintenance",run(1,1).cost<run(1,0).cost],
 ["dropping a useful index loses search support",!run(2,1).search]
];
