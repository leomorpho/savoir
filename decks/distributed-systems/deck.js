import * as retry from './concepts/retry/model.js';
import * as fence from './concepts/fence/model.js';
import * as bulk from './concepts/bulk/model.js';
import * as stamp from './concepts/stamp/model.js';
import * as skew from './concepts/skew/model.js';
import * as replay from './concepts/replay/model.js';
import * as crash_window from './concepts/crash-window/model.js';
import * as code_change from './concepts/code-change/model.js';
import * as waiting_lines from './concepts/waiting-lines/model.js';
import * as unknown_outcome from './concepts/unknown-outcome/model.js';
import * as never_heal from './concepts/never-heal/model.js';
import * as idempotency from './concepts/idempotency/model.js';
import * as deadlines from './concepts/deadlines/model.js';
import * as heartbeats from './concepts/heartbeats/model.js';
import * as overload_loop from './concepts/overload-loop/model.js';
import * as lease from './concepts/lease/model.js';
import * as decide_effect from './concepts/decide-effect/model.js';
import * as pull_work from './concepts/pull-work/model.js';
import * as split_brain from './concepts/split-brain/model.js';
import * as long_wait from './concepts/long-wait/model.js';
import * as fair_line from './concepts/fair-line/model.js';
import * as two_saves from './concepts/two-saves/model.js';
import * as record_answer from './concepts/record-answer/model.js';
import * as shared_limit from './concepts/shared-limit/model.js';
import * as stale_read from './concepts/stale-read/model.js';
import * as saga from './concepts/saga/model.js';
import * as block_loop from './concepts/block-loop/model.js';
import * as run_graph from './concepts/run-graph/model.js';
import * as branch_fails from './concepts/branch-fails/model.js';
import * as stop_clean from './concepts/stop-clean/model.js';
import * as long_history from './concepts/long-history/model.js';
import * as crash_tests from './concepts/crash-tests/model.js';
import * as split_data from './concepts/split-data/model.js';
import * as lost_copies from './concepts/lost-copies/model.js';
import * as slowest_call from './concepts/slowest-call/model.js';
import * as new_leader from './concepts/new-leader/model.js';
import * as log_order from './concepts/log-order/model.js';
import * as write_conflict from './concepts/write-conflict/model.js';
import * as what_first from './concepts/what-first/model.js';
import * as correct_or_up from './concepts/correct-or-up/model.js';
import * as add_machine from './concepts/add-machine/model.js';
import * as shared_fate from './concepts/shared-fate/model.js';
import * as events_commands from './concepts/events-commands/model.js';
import * as circuit_breaker from './concepts/circuit-breaker/model.js';
import * as health_check from './concepts/health-check/model.js';
import * as in_flight from './concepts/in-flight/model.js';
import * as read_overlap from './concepts/read-overlap/model.js';
import * as queue_or_log from './concepts/queue-or-log/model.js';
import * as fallback from './concepts/fallback/model.js';
import * as other_key from './concepts/other-key/model.js';
import * as honest_load_test from './concepts/honest-load-test/model.js';
import * as two_phase from './concepts/two-phase/model.js';
import * as who_runs_code from './concepts/who-runs-code/model.js';
import * as ask_around from './concepts/ask-around/model.js';
import * as clock_bounds from './concepts/clock-bounds/model.js';
import * as cause_first from './concepts/cause-first/model.js';
import * as who_knew_what from './concepts/who-knew-what/model.js';
import * as lying_nodes from './concepts/lying-nodes/model.js';
import * as retry_together from './concepts/retry-together/model.js';
import * as idempotency_new_id from './concepts/idempotency-new-id/model.js';
import * as code_change_retire from './concepts/code-change-retire/model.js';
import * as waiting_lines_workers from './concepts/waiting-lines-workers/model.js';
export const models={
 'retry':retry,
 'fence':fence,
 'bulk':bulk,
 'stamp':stamp,
 'skew':skew,
 'replay':replay,
 'crash-window':crash_window,
 'code-change':code_change,
 'waiting-lines':waiting_lines,
 'unknown-outcome':unknown_outcome,
 'never-heal':never_heal,
 'idempotency':idempotency,
 'deadlines':deadlines,
 'heartbeats':heartbeats,
 'overload-loop':overload_loop,
 'lease':lease,
 'decide-effect':decide_effect,
 'pull-work':pull_work,
 'split-brain':split_brain,
 'long-wait':long_wait,
 'fair-line':fair_line,
 'two-saves':two_saves,
 'record-answer':record_answer,
 'shared-limit':shared_limit,
 'stale-read':stale_read,
 'saga':saga,
 'block-loop':block_loop,
 'run-graph':run_graph,
 'branch-fails':branch_fails,
 'stop-clean':stop_clean,
 'long-history':long_history,
 'crash-tests':crash_tests,
 'split-data':split_data,
 'lost-copies':lost_copies,
 'slowest-call':slowest_call,
 'new-leader':new_leader,
 'log-order':log_order,
 'write-conflict':write_conflict,
 'what-first':what_first,
 'correct-or-up':correct_or_up,
 'add-machine':add_machine,
 'shared-fate':shared_fate,
 'events-commands':events_commands,
 'circuit-breaker':circuit_breaker,
 'health-check':health_check,
 'in-flight':in_flight,
 'read-overlap':read_overlap,
 'queue-or-log':queue_or_log,
 'fallback':fallback,
 'other-key':other_key,
 'honest-load-test':honest_load_test,
 'two-phase':two_phase,
 'who-runs-code':who_runs_code,
 'ask-around':ask_around,
 'clock-bounds':clock_bounds,
 'cause-first':cause_first,
 'who-knew-what':who_knew_what,
 'lying-nodes':lying_nodes,
 'retry-together':retry_together,
 'idempotency-new-id':idempotency_new_id,
 'code-change-retire':code_change_retire,
 'waiting-lines-workers':waiting_lines_workers,
};
export {games} from './classic/games.js';
export {rules} from './classic/logic.js';
export {questions} from './classic/questions.js';
// The picture on each lever, by its name (cards/icons.js).
export const icons={
 'Recorded steps':'list','Unrecorded step':'page','Order':'mix','Crash':'bolt','Deduplicate':'tag','Failure point':'bolt','Recovery':'undo',
 'Budget':'gauge','At expiry':'clock','Retry':'repeat','Input source':'eye','Branch order':'list','Replay day':'calendar','Dispatch':'route',
 'Queue':'queue','Model answer':'spark','Action identity':'tag','Traffic':'mix','Read route':'route','Freshness gate':'door','Repair':'wrench',
 'Undo delivery':'undo','Work':'wrench','Placement':'server','Declaration':'page','Join state':'check','Reports':'page','Policy':'shield',
 'Completed':'check','Uncertain':'search','Stop method':'hand','Work boundary':'flag','Crash point':'bolt','Repeat ID':'tag','Replay test':'repeat',
 'Partition key':'key','Query':'search','Confirm after':'check','Follower':'copies','Promote':'flag','Page dependency':'link','Slow call':'clock',
 'Candidate':'person','Voting':'people','Reader':'eye','Failed event':'bolt','Request':'person','Partition':'link','Normal link':'link',
 'Mapping':'branch','New owner':'server','Capacity':'gauge','Rollout':'layers','Owner':'person','Event change':'wrench','Deadline':'clock',
 'While down':'door','Probe result':'search','Dependency':'database','Pool':'layers','Admission':'door','Write copies':'copies','Read copies':'eye',
 'Storage':'database','Backup path':'route','Exercise':'wrench','On uncertainty':'scale','Index':'list','Arrivals':'people','Timing':'clock',
 'Generator':'gauge','Prepared participant':'lock','Coordinator record':'page','Workers':'people','Service':'server','Second probe':'search',
 'Declare dead':'ban','Target':'server','Clock error':'clock','Event gap':'mix','Confirm':'flag','Reply arrives':'mail','Dependencies':'link',
 'Display':'eye','Before edit':'eye','Conflict rule':'scale','Shared node':'server','Evidence':'search','Decision':'scale','Wait':'clock',
 'Random seed':'mix','ID source':'tag','Intent scope':'box','Restart':'bolt','Old run':'clock','History':'list','Remove':'trash',
 'Shared dependency':'database',
};
