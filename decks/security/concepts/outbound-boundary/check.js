import {fetchBoth,settings as controls} from './model.js';
export const settings=s=>controls(s)[0][2].map(([rule])=>({rule}));
const run=rule=>fetchBoth({rule});
export const claims=[
 ['Following without a check reaches the private page',run('follow').secret],
 ['Checking each address keeps the public page and refuses the private one',run('check').news&&!run('check').secret],
 ['Refusing every move also loses the public page',!run('stop').news&&!run('stop').secret],
];
