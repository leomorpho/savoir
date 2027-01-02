import {meadow,fishery,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['with no limit the shared grass runs out',!meadow(figures.graze).kept],
 ['a limit needs watching to hold',!meadow({rule:'limit',entry:'members'}).kept&&meadow({rule:'watched',entry:'members'}).kept],
 ['outsiders can break a working arrangement',!meadow({rule:'watched',entry:'open',newcomers:2}).kept],
 ['shares help only when landings are checked',!fishery(figures.share).kept&&!fishery({shares:true}).kept&&fishery({shares:true,check:true}).kept],
];
