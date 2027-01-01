import {run,samples,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,values])=>all.flatMap(c=>values.map(([v])=>({...c,[key]:v}))),[{}]);
export const claims=[
 ['absolute loss fits the median',Object.keys(samples).every(sample=>run({sample,loss:'absolute'}).fit===1.4)],
 ['squared loss fits the mean',Math.abs(run({loss:'square'}).fit-2.32)<1e-10],
 ['moving the distant flower moves the mean but not the median',run({sample:'b',loss:'square'}).fit>run({sample:'a',loss:'square'}).fit&&run({sample:'b',loss:'absolute'}).fit===run({sample:'a',loss:'absolute'}).fit],
 ['the absolute fit minimizes absolute cost among the two fits',Object.keys(samples).every(sample=>{const a=run({sample,loss:'absolute'}),b=run({sample,loss:'square'});return a.residuals.reduce((s,v)=>s+Math.abs(v),0)<b.residuals.reduce((s,v)=>s+Math.abs(v),0)})],
];
