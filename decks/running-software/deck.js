import * as network_plan from './concepts/network-plan/model.js';
import * as network_paths from './concepts/network-paths/model.js';
import * as network_boundaries from './concepts/network-boundaries/model.js';
import * as connection_routing from './concepts/connection-routing/model.js';
import * as name_and_edge from './concepts/name-and-edge/model.js';
import * as compute_fit from './concepts/compute-fit/model.js';
import * as capacity_delay from './concepts/capacity-delay/model.js';
import * as lifecycle_probes from './concepts/lifecycle-probes/model.js';
import * as release_safety from './concepts/release-safety/model.js';
import * as cost_units from './concepts/cost-units/model.js';
import * as commitments from './concepts/commitments/model.js';
import * as cost_ownership from './concepts/cost-ownership/model.js';
import * as user_slo from './concepts/user-slo/model.js';
import * as budget_action from './concepts/budget-action/model.js';
import * as red_use from './concepts/red-use/model.js';
import * as diagnostic_evidence from './concepts/diagnostic-evidence/model.js';
import * as failure_domains from './concepts/failure-domains/model.js';
import * as recovery_targets from './concepts/recovery-targets/model.js';
import * as recovery_copies from './concepts/recovery-copies/model.js';
import * as recovery_chain from './concepts/recovery-chain/model.js';
import * as performance_cpu_memory from './concepts/performance-cpu-memory/model.js';
import * as performance_io from './concepts/performance-io/model.js';
import * as performance_network from './concepts/performance-network/model.js';
import * as profiling_evidence from './concepts/profiling-evidence/model.js';
import * as safety_analysis from './concepts/safety-analysis/model.js';
import * as adaptive_safety from './concepts/adaptive-safety/model.js';
import * as edge_autonomy from './concepts/edge-autonomy/model.js';
import * as fleet_state from './concepts/fleet-state/model.js';
export const models={
 'network-plan':network_plan,
 'network-paths':network_paths,
 'network-boundaries':network_boundaries,
 'connection-routing':connection_routing,
 'name-and-edge':name_and_edge,
 'compute-fit':compute_fit,
 'capacity-delay':capacity_delay,
 'lifecycle-probes':lifecycle_probes,
 'release-safety':release_safety,
 'cost-units':cost_units,
 'commitments':commitments,
 'cost-ownership':cost_ownership,
 'user-slo':user_slo,
 'budget-action':budget_action,
 'red-use':red_use,
 'diagnostic-evidence':diagnostic_evidence,
 'failure-domains':failure_domains,
 'recovery-targets':recovery_targets,
 'recovery-copies':recovery_copies,
 'recovery-chain':recovery_chain,
 'performance-cpu-memory':performance_cpu_memory,
 'performance-io':performance_io,
 'performance-network':performance_network,
 'profiling-evidence':profiling_evidence,
 'safety-analysis':safety_analysis,
 'adaptive-safety':adaptive_safety,
 'edge-autonomy':edge_autonomy,
 'fleet-state':fleet_state,
};
export const games=[];
export const rules={};
export const questions={};
export const icons={};   // the name of a lever: its icon in cards/icons.js
