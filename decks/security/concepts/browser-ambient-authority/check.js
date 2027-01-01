import {bank,settings as controls} from './model.js';
export const settings=s=>controls(s)[0][2].map(([rule])=>({rule}));
const run=rule=>bank({rule});
export const claims=[
 ['A cookie alone also accepts the forged request',run('cookie').own&&run('cookie').forged],
 ['A page token keeps your payment and refuses the forged one',run('token').own&&!run('token').forged],
 ['Refusing everything also blocks your own payment',!run('none').own&&!run('none').forged],
];
