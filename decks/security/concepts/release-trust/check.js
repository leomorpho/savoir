import {release,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=c=>release({...figures.rule,...c});
export const claims=[
 ['any valid signature lets the stranger in',run({}).harm],
 ['asking only for the shared build service lets the stranger in too',run({gate:'service'}).harm],
 ['asking for our workflow stops the stranger and keeps our release',!run({gate:'workflow'}).harm&&run({gate:'workflow'}).goodIn],
 ['our own signature on unreviewed code passes a signer-only rule',release({gate:'workflow',by:'ours',code:'unreviewed'}).harm],
 ['a source claim alone can be written by anyone',release({gate:'source',by:'stranger',code:'unreviewed'}).harm],
 ['one pinned file blocks the next new build',!run({gate:'digest'}).goodIn],
];
