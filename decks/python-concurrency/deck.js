import * as py_not_started from './concepts/py-not-started/model.js';
import * as py_await_race from './concepts/py-await-race/model.js';
import * as py_first_error from './concepts/py-first-error/model.js';
import * as py_thread_timeout from './concepts/py-thread-timeout/model.js';
import * as py_caught_cancel from './concepts/py-caught-cancel/model.js';
import * as py_threads_or_processes from './concepts/py-threads-or-processes/model.js';
import * as py_lost_task from './concepts/py-lost-task/model.js';
export const models={
 'py-not-started':py_not_started,
 'py-await-race':py_await_race,
 'py-first-error':py_first_error,
 'py-thread-timeout':py_thread_timeout,
 'py-caught-cancel':py_caught_cancel,
 'py-threads-or-processes':py_threads_or_processes,
 'py-lost-task':py_lost_task,
};
export const games=[];
export const rules={};
export const questions={};
// The picture on each lever, by its name (cards/icons.js).
export const icons={
 'Start':'play','Finish caller':'flag','Reservation':'lock','Database rule':'database','Child scope':'people','Sibling behavior':'person',
 'Work':'wrench','Stop via':'hand','Cancel handling':'ban','Release lock':'lock','Workload':'gauge','Execution':'layers','Task owner':'person',
 'Completion policy':'check',
};
