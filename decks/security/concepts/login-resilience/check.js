import {signIns,settings as controls} from './model.js';
export const settings=s=>controls(s)[0][2].map(([rule])=>({rule}));
const run=rule=>signIns({rule});
export const claims=[
 ['A lock of five lets one try per account through',run('account').opened&&run('account').owner],
 ['A lock of one shuts the owner out and still misses a correct first try',run('strict').opened&&!run('strict').owner],
 ['A shared count stops the later tries and lets the owner pass',!run('total').opened&&run('total').owner],
];
