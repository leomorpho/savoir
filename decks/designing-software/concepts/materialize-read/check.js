import {day,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const run=(f,c)=>day({...figures[f],...c});
export const claims=[
 ['with one reader in four, copying does four times the work of building',run('quiet',{}).work===4&&run('quiet',{feed:'pull'}).work===1],
 ['three of those copies are never read',run('quiet',{}).wasted===3],
 ['when all four come back three times, copying does less',run('keen',{}).work===4&&run('keen',{feed:'pull'}).work===12],
 ['a hybrid beats both when only some open often',day({who:'half',show:['keen','quiet'],keen:'push',quiet:'pull'}).work===2
  &&day({who:'half',show:['feed'],feed:'push'}).work===4&&day({who:'half',show:['feed'],feed:'pull'}).work===6],
];
