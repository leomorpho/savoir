import {player} from '../../../cards/player.js';
import {motif} from './motif.js';
import {threads} from './threads.js';
import {wheel} from './wheel.js';

export const kinds={motif,threads,wheel};
export const animate=player(kinds);
export {reveal} from './reveal.js';
