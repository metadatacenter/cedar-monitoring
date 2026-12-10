import {CedarMonitoring} from "./cedar-monitoring.model";

/**
 * Three depths per queue, as the monitor server reports them.
 *
 * `<queue>` is waiting to be claimed, `<queue>Processing` is claimed and not yet acknowledged, and
 * `<queue>DeadLetter` is parked after repeated handling failures. Processing stuck at 1 indicates
 * a wedged permission cascade, and dead-letter depth is reported without marking the worker
 * unhealthy, so both are surfaced here.
 *
 * -1 means "not loaded yet", as elsewhere in these models.
 */
export class RedisQueueCounts extends CedarMonitoring {
  appLog: number = -1;
  appLogProcessing: number = -1;
  appLogDeadLetter: number = -1;
  searchPermission: number = -1;
  searchPermissionProcessing: number = -1;
  searchPermissionDeadLetter: number = -1;
  cloneInstances: number = -1;
  cloneInstancesProcessing: number = -1;
  cloneInstancesDeadLetter: number = -1;
}
