import * as numbers_mean_median from './concepts/numbers_mean_median/model.js';
import * as population_momentum from './concepts/numbers_population_momentum/model.js';
import * as age_standardised from './concepts/numbers_age_standardised/model.js';
import * as poverty_line from './concepts/numbers_poverty_line/model.js';
import * as capacity_vs_generation from './concepts/numbers_capacity_vs_generation/model.js';
import * as co2_flows from './concepts/numbers_co2_flows/model.js';
import * as recycling_limits from './concepts/numbers_recycling_limits/model.js';
import * as primary_final_useful from './concepts/numbers_primary_final_useful/model.js';
import * as carbon_budget from './concepts/numbers_carbon_budget/model.js';
export const models={
 numbers_mean_median,
 'numbers_population_momentum':population_momentum,
 'numbers_age_standardised':age_standardised,
 'numbers_poverty_line':poverty_line,
 'numbers_capacity_vs_generation':capacity_vs_generation,
 'numbers_co2_flows':co2_flows,
 'numbers_recycling_limits':recycling_limits,
 'numbers_primary_final_useful':primary_final_useful,
 'numbers_carbon_budget':carbon_budget,
};
export const games=[];
export const rules={};
export const questions={};
// The picture on each lever, by its name (cards/icons.js).
export const icons={
 'Children per two adults':'people','Starting ages':'layers','Town A older share':'people','Town B older share':'people','Age mix used':'scale',
 'Poverty line':'flag','Price data':'search','Line last year':'flag','Line this year':'flag','Solar rating':'gauge','Battery power':'gauge','Battery energy':'database',
 'Emissions':'gauge','Sinks':'door','Production':'gauge','Recovery':'undo','Product life':'clock','Machine':'wrench','Electricity':'bolt','Heater':'wrench',
 'Cut to':'gauge','Starts':'clock',
};
