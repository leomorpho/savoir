import * as tool_call from './concepts/tool-call/model.js';
import * as call_cost from './concepts/call-cost/model.js';
import * as prompt_injection from './concepts/prompt-injection/model.js';
import * as grounded_answer from './concepts/grounded-answer/model.js';
import * as fixed_or_agent from './concepts/fixed-or-agent/model.js';
import * as current_facts from './concepts/current-facts/model.js';
import * as tool_permission from './concepts/tool-permission/model.js';
import * as finished_wrong from './concepts/finished-wrong/model.js';
import * as tool_turn from './concepts/tool-turn/model.js';
import * as prompt_cache from './concepts/prompt-cache/model.js';
import * as approve_action from './concepts/approve-action/model.js';
import * as first_word from './concepts/first-word/model.js';
import * as stuck_loop from './concepts/stuck-loop/model.js';
import * as use_evidence from './concepts/use-evidence/model.js';
import * as keep_apart from './concepts/keep-apart/model.js';
import * as model_choice from './concepts/model-choice/model.js';
import * as hand_off from './concepts/hand-off/model.js';
import * as compare_versions from './concepts/compare-versions/model.js';
import * as model_judge from './concepts/model-judge/model.js';
export const models={
 'tool-call':tool_call,
 'call-cost':call_cost,
 'prompt-injection':prompt_injection,
 'grounded-answer':grounded_answer,
 'fixed-or-agent':fixed_or_agent,
 'current-facts':current_facts,
 'tool-permission':tool_permission,
 'finished-wrong':finished_wrong,
 'tool-turn':tool_turn,
 'prompt-cache':prompt_cache,
 'approve-action':approve_action,
 'first-word':first_word,
 'stuck-loop':stuck_loop,
 'use-evidence':use_evidence,
 'keep-apart':keep_apart,
 'model-choice':model_choice,
 'hand-off':hand_off,
 'compare-versions':compare_versions,
 'model-judge':model_judge,
};
export const games=[];
export const rules={};
export const questions={};
// The picture on each lever, by its name (cards/icons.js).
export const icons={
 'Proposed call':'mail','Program gate':'door','Prompt payload':'page','Output budget':'gauge','Private access':'lock','Outbound gate':'door',
 'Retrieved text':'search','Answer behavior':'spark','Required path':'route','Open search':'search','Source':'database','ID match':'tag',
 'Access scope':'key','Tool rights':'wrench','Validation':'check','Publish rule':'door','Failed request':'bolt','Other request':'clock',
 'Prompt order':'list','Reuse store':'copies','Approval screen':'eye','Before running':'wrench','Intervention':'wrench','Delivery':'mail',
 'Stop rule':'hand','On stop':'flag','Passage selection':'filter','Placement':'layers','Tenant filter':'filter','Shared cache':'copies',
 'Escalation trigger':'bolt','Request route':'route','Routing':'route','Shared brief':'page','Evaluation set':'list','Decision view':'scale',
 'Pair presentation':'mix','Cross-check':'people',
};
