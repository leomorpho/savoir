import {counts,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
const r=counts(figures.room);
export const claims=[
 ['most of the children who cannot read do attend',r.inClass>(r.poor-r.inClass)],
 ['enrolment looks far better than reading',r.enrolled>figures.room.can],
];
