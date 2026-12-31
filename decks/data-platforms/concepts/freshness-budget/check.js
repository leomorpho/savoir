import {day,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
export const claims=[
 ['one nightly run is in time for a choice made at dawn',day({need:'dawn',run:'night'}).fine],
 ['running all the time costs more runs and changes nothing for that choice',day({need:'dawn',run:'live'}).waste&&day({need:'dawn',run:'live'}).runs>day({need:'dawn',run:'night'}).runs],
 ['a warning for a driver comes too late from a nightly or an hourly job',day(figures.driver).late&&day({need:'now',run:'hour'}).late],
 ['a stream meets the deadline of the warning',day({need:'now',run:'live'}).fine],
 ['an hourly decision needs an hourly run, not a nightly or a live one',day({need:'hour',run:'hour'}).fine&&day({need:'hour',run:'night'}).late&&day({need:'hour',run:'live'}).waste],
];
