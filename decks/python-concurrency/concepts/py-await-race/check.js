import {physics as simulate} from './model.js';
import {allSettings} from '../python-board.js';
export const settings=allSettings;
export const claims=[['Awaiting between the seat check and change permits a local double sale',!simulate({mode:0,policy:0,variant:0}).safe],['A shared process lock protects local buyers',simulate({mode:2,policy:0,variant:0}).safe],['A process lock cannot protect buyers in another process',!simulate({mode:2,policy:0,variant:1}).safe],['A database atomic check and take protects across processes',simulate({mode:0,policy:1,variant:1}).safe]];
