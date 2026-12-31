import {read,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
export const claims=[
 ['reading the folder halfway through mixes two versions',read(figures.mix).mixed],
 ['following the published list gives one version',!read({rule:'keep'}).mixed],
 ['deleting old files at once breaks a reader that still follows the old list',read({rule:'delete'}).gone],
 ['a list is only useful while its files remain',read({rule:'keep'}).fine&&!read({rule:'delete'}).fine],
];
