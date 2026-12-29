import {physics as simulate} from './model.js';
import {allSettings} from '../python-board.js';
export const settings=allSettings;
export const claims=[['Default gather can raise while a sibling still runs',simulate({mode:0,policy:0}).early],['TaskGroup cancels cooperative siblings and joins them',simulate({mode:2,policy:0}).joined&&simulate({mode:2,policy:0}).cancel],['Collecting gather outcomes does not cancel siblings',!simulate({mode:1,policy:0}).cancel]];
