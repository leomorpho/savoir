import {release,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
export const claims=[
 ['a check that checkout can write lets a unit change reach the report',release(figures.release).wrong&&release(figures.release).total===540],
 ['a known sale with its value in dollars catches the unit change',release({...figures.release,plan:'sale'}).caught],
 ['a rename breaks a reader even though checkout can still write',release({change:'rename',plan:'writer'}).total===40],
 ['adding the field beside the old one keeps the report right while the change ships',(()=>{const r=release({change:'cents',plan:'beside'});return !r.wrong&&r.released})()],
];
