import {heaps,shock,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['a heap can grow while its share shrinks',heaps({coal:'more',total:'much'}).grows&&heaps({coal:'more',total:'much'}).shrinks],
 ['without much more of other fuels the share does not shrink',!heaps(figures.heap).shrinks],
 ['use can return once supply flows again',!shock({after:'back'}).peak],
];
