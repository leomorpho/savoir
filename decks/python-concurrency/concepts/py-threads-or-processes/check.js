import {physics as simulate} from './model.js';
import {allSettings} from '../python-board.js';
export const settings=allSettings;
export const claims=[['Python CPU threads do not overlap execution under the interpreter lock',!simulate({mode:0,policy:1}).overlap],['Separate processes overlap Python CPU work',simulate({mode:0,policy:2}).overlap],['Threads overlap independent I/O waits',simulate({mode:1,policy:1}).overlap],['A process worker requires input transfer even for tiny work',simulate({mode:2,policy:2}).copy]];
