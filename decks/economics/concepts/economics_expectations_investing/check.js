import {news,implied,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['record profit can arrive with falling shares',news({report:'record',assumed:'high'}).move<0],
 ['a loss can lift shares that assumed worse',news({report:'loss',assumed:'low'}).move>0],
 ['8 percent implies 3 percent growth and 10 percent implies 5',implied(8)===3&&implied(10)===5],
];
