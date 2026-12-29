import {physics as simulate} from './model.js';
import {allSettings} from '../python-board.js';
export const settings=allSettings;
export const claims=[['A caller timeout does not end a running network call',!simulate({mode:0,policy:0}).ends],['A client deadline ends the blocking network call',simulate({mode:0,policy:1}).ends],['A checked stop flag ends an owned row loop',simulate({mode:1,policy:2}).ends],['A queued job can be cancelled before starting',simulate({mode:2,policy:0}).ends]];
