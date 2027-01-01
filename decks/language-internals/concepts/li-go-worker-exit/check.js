import {run,settings as fields} from './model.js';
export const settings=s=>fields(s)[0][2].map(([mode])=>({mode}));
export const claims=[
 ["an unbuffered send with no receiver never returns",!run('bare').exits],
 ["a buffer lets the send finish",run('buffer').exits&&!run('buffer').stops],
 ["cancellation stops the work",run('cancel').stops&&run('cancel').exits],
];
