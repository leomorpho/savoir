import {settings as controls,meets,sales} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['The better terms depend on the goal',meets('protect',{terms:'none'})&&meets('attend',{terms:'school'})&&!meets('protect',{terms:'school'})],
 ['Sales rise only with local spending and spare room',sales({shops:'spare',spent:'local'})&&!sales({shops:'full',spent:'local'})&&!sales({shops:'spare',spent:'away'})],
];
