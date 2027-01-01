import {read,settings as controls} from './model.js';
export const settings=s=>controls(s)[0][2].map(([source])=>({source}));
export const claims=[
 ['A saved approval leaks a new page after removal',read({change:'leaves',source:'saved'}).leak],
 ['A saved refusal blocks a new member',read({change:'joins',source:'saved'}).denied],
 ['A decision including the change follows membership',['joins','leaves'].every(change=>read({change,source:'latest'}).sent===(change==='joins'))],
];
