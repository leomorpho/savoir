import {physics as simulate} from './model.js';
import {allSettings} from '../python-board.js';
export const settings=allSettings;
export const claims=[['Discarded coroutines do not complete even if the caller tries to await results',simulate({mode:0,policy:1}).done===false],['Scheduled tasks overlap their waits when both results are awaited',simulate({mode:2,policy:1}).overlap],['Stored coroutines awaited in turn have sequential waits',!simulate({mode:1,policy:1}).overlap]];
