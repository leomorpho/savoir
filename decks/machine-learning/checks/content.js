import {fileURLToPath} from 'node:url';
import {checkContent} from '../../../cards/content.js';
checkContent(fileURLToPath(new URL('../', import.meta.url)).replace(/\/$/, ''));
