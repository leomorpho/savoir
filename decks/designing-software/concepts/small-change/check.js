import {rollback,figures,settings as controls} from './model.js';
export const settings=s=>controls(s)[0][2].map(([alone])=>({alone}));
const run=alone=>rollback({...figures.ship,alone});
export const claims=[
 ['one package removes both good changes',run('all').kept.length===0],
 ['three packages keep both good changes',run('each').kept.join()==='Tax,Mail'],
 ['a separate risky change also protects both',run('Search').kept.length===2],
 ['a good change bundled with the failure rolls back',run('Mail').removed.includes('Tax')],
];
