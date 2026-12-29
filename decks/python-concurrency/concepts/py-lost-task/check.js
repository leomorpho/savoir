import {physics as simulate} from './model.js';
import {allSettings} from '../python-board.js';
export const settings=allSettings;
export const claims=[['Draining an empty ownership set cannot retain an unowned task',!simulate({mode:0,policy:2}).held],['A strong set with a callback observes failures without joining',simulate({mode:1,policy:1}).observed&&!simulate({mode:1,policy:1}).joined],['TaskGroup joins its child work',simulate({mode:2,policy:0}).joined]];
