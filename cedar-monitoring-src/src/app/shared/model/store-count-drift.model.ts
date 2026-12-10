import {CedarMonitoring} from "./cedar-monitoring.model";

/** What one cross-store count comparison came to. */
export type DriftStatus = 'OK' | 'DRIFT' | 'UNVERIFIED' | 'UNAVAILABLE' | 'NOT_CHECKED';

/**
 * One store's count read against another's, with the rule that says what the second one ought to be.
 *
 * Two cross-store gaps are expected and permanent — the search index holds no user home or system
 * folders, and a Keycloak account only becomes a CEDAR user node on first sign-in — so each check
 * applies its rule to separate expected differences from actionable drift.
 */
export class StoreCountDrift extends CedarMonitoring {
  id: string = '';
  resourceType: string = '';
  authority: string = '';
  authorityCount: number = 0;
  compared: string = '';
  comparedCount: number = 0;
  /** What `comparedCount` should be. Absent where no exact rule gives it. */
  expected: number | null = null;
  /**
   * `comparedCount - authorityCount`: the whole difference, before any rule is applied. On the
   * folder row this includes unindexed home and system folders even when `drift` is 0.
   */
  gap: number = 0;
  /** `comparedCount - expected`. Signed: which way it leans says which failure happened. */
  drift: number | null = null;
  status: DriftStatus = 'UNVERIFIED';
  /**
   * Short human-readable verdict (e.g. "index in step", "80 orphaned documents"), composed
   * server-side per check so each label reads naturally without requiring knowledge of the rule.
   */
  label: string = '';
  rule: string = '';
  note: string | null = null;
}

export class StoreCountDriftReport extends CedarMonitoring {
  checks: StoreCountDrift[] = [];
  totalChecks: number = 0;
  driftingChecks: number = 0;
  unverifiedChecks: number = 0;
  unavailableChecks: number = 0;
}
