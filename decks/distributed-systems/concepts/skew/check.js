import {leave,figures} from './model.js';
const values={order:['turns','together'],lock:['none','own','read'],row:['none','ward','all']};
export const settings=s=>values.order.flatMap(order=>values.lock.flatMap(lock=>values.row.map(row=>({order,lock,row}))))
 .filter(c=>!s.fixed||c[s.fixed]===s[s.fixed]);
const run=c=>leave({...figures.gone,...c});
export const claims=[
 ['one after the other, the check alone keeps a doctor on call',run({order:'turns'}).onCall===1],
 ['asking at once, both checks pass and nobody is left',run({}).onCall===0],
 ['locking only your own row does not help',leave(figures.own).onCall===0],
 ['locking the rows you read makes Ben wait',run({lock:'read'}).onCall===1&&run({lock:'read'}).how==='waits'],
 ['a shared row makes the two collide',run({row:'ward'}).onCall===1&&run({row:'ward'}).how==='rejected'],
 ['one row for everybody also hits another ward',run({row:'all'}).cal&&!run({row:'ward'}).cal&&!run({lock:'read'}).cal],
];
