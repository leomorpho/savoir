import {swap,held,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['going through the dollar can beat a thin direct market',swap(figures.roads).via<swap(figures.roads).direct],
 ['a busy direct market can beat it',swap({depth:2,route:'direct'}).direct<4],
 ['limits on money leave the export money unheld',!held(figures.legs).held],
 ['all three conditions let it be held in this case',held({free:true,assets:true,law:true}).held],
];
