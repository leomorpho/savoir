import {years,fair,respond,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['coal harm builds far faster than solar',years({span:10}).coal>years({span:10}).solar*5],
 ['accidents alone can make coal look safer',fair({}).coal<fair({}).other],
 ['per unit with daily air coal is worse',fair({basis:'unit',harm:'all'}).coal>fair({basis:'unit',harm:'all'}).other],
 ['a blanket response can add harm when the hazard is low',respond({plan:'all',hazard:'low'}).moved>respond({plan:'none',hazard:'low'}).exposed],
];
