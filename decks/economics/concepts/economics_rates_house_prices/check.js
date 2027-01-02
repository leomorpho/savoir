import {value,town,fall,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['the same rent is worth more at a lower rate',value(2)>value(4)&&value(4)>value(6)],
 ['building turns demand into homes and blocking turns it into price',town({build:'quick'}).price<town({build:'blocked'}).price],
 ['owners who can wait see a smaller fall than owners forced to sell',fall({}).price>fall({jobs:'lost'}).price],
];
