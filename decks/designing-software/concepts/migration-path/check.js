import {compare,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,values])=>all.flatMap(c=>values.map(([v])=>({...c,[key]:v}))),[{}]);
export const claims=[
 ['the original alone charges once while the trial has no real effect',['left','right'].every(original=>{const r=compare({who:original,original});return r.charges===1&&r.oldActs&&!r.trialActs})],
 ['allowing both engines to act duplicates the payment',['left','right'].every(original=>{const r=compare({who:'both',original});return r.charges===2&&r.oldActs&&r.trialActs})],
 ['a charge by the trial alone is a takeover, not the original staying responsible',['left','right'].every(original=>{const r=compare({who:original==='left'?'right':'left',original});return r.charges===1&&!r.oldActs&&r.trialActs})],
];
