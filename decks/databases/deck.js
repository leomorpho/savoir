import * as lost_update from './concepts/lost-update/model.js';
import * as index_reach from './concepts/index-reach/model.js';
import * as log_first from './concepts/log-first/model.js';
import * as cache_age from './concepts/cache-age/model.js';
import * as all_not_alone from './concepts/all-not-alone/model.js';
import * as many_queries from './concepts/many-queries/model.js';
import * as saved_not_safe from './concepts/saved-not-safe/model.js';
import * as cache_key from './concepts/cache-key/model.js';
import * as index_cost from './concepts/index-cost/model.js';
import * as old_versions from './concepts/old-versions/model.js';
import * as sorted_files from './concepts/sorted-files/model.js';
import * as cache_race from './concepts/cache-race/model.js';
import * as missing_row from './concepts/missing-row/model.js';
import * as index_order from './concepts/index-order/model.js';
import * as maybe_filter from './concepts/maybe-filter/model.js';
import * as cache_only_copy from './concepts/cache-only-copy/model.js';
import * as change_queue from './concepts/change-queue/model.js';
import * as wrong_guess from './concepts/wrong-guess/model.js';
import * as file_cleanup from './concepts/file-cleanup/model.js';
import * as cache_hits from './concepts/cache-hits/model.js';
import * as serial_not_fresh from './concepts/serial-not-fresh/model.js';
import * as deep_pages from './concepts/deep-pages/model.js';
import * as silent_damage from './concepts/silent-damage/model.js';
import * as rows_or_columns from './concepts/rows-or-columns/model.js';
export const models={
 'lost-update':lost_update,
 'index-reach':index_reach,
 'log-first':log_first,
 'cache-age':cache_age,
 'all-not-alone':all_not_alone,
 'many-queries':many_queries,
 'saved-not-safe':saved_not_safe,
 'cache-key':cache_key,
 'index-cost':index_cost,
 'old-versions':old_versions,
 'sorted-files':sorted_files,
 'cache-race':cache_race,
 'missing-row':missing_row,
 'index-order':index_order,
 'maybe-filter':maybe_filter,
 'cache-only-copy':cache_only_copy,
 'change-queue':change_queue,
 'wrong-guess':wrong_guess,
 'file-cleanup':file_cleanup,
 'cache-hits':cache_hits,
 'serial-not-fresh':serial_not_fresh,
 'deep-pages':deep_pages,
 'silent-damage':silent_damage,
 'rows-or-columns':rows_or_columns,
};
export const games=[];
export const rules={};
export const questions={};
// The picture on each lever, by its name (cards/icons.js).
export const icons={
 'Save rule':'page','Read timing':'clock','Read path':'route','Matches':'search','Before confirmation':'check','After confirmation':'bolt',
 'Outer clock':'clock','Source changes':'wrench','Related rows':'list','Lookup index':'search','Confirmation':'check','Failure':'bolt',
 'Key includes':'key','Page varies by':'people','Keep indexes':'list','Waiting-job index':'queue','Sorted-file merging':'layers','Workload':'gauge',
 'Fill rule':'door','Reader returns':'undo','Protection':'lock','Second writer':'person','Index order':'list','Search':'search','Wanted key':'key',
 'After maybe':'eye','Confirm after':'check','Failure point':'bolt','Change waits':'clock','Report ends':'flag','Statistics':'gauge',
 'Extra index':'list','Incoming files':'page','Merge capacity':'layers','Cache real reads':'copies','Missing names':'ban','Read source':'database',
 'Report view':'eye','Continue with':'flag','List changes':'mix','Full scan':'search','Healthy other copy':'copies','Disk layout':'layers',
};
