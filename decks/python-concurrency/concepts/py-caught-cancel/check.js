import {physics as simulate} from './model.js';
import {allSettings} from '../python-board.js';
export const settings=allSettings;
export const claims=[['Cleanup can release the lock while cancellation is still swallowed',simulate({mode:0,policy:1}).released&&!simulate({mode:0,policy:1}).stopped],['Finally releases the lock while uncaught cancellation propagates',simulate({mode:2,policy:1}).stopped&&simulate({mode:2,policy:1}).released]];
