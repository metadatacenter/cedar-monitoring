export interface TerminologyCheck {
  status: string;
  lastChecked?: string;
  nextCheck?: string;
  upstream?: string;
  reason?: string;
  failures: number;
  candidate?: string;
  approval?: string;
}

export interface TerminologyReport {
  measuredAt: string;
  refreshEnabled?: boolean;
  checks?: Record<string, TerminologyCheck>;
  indexAvailable: boolean;
  indexedTerms: number;
  indexOnly: string[];
  uncataloguedRoutes: string[];
  failedIngests: {acronym: string; completedAt: string; errorType?: string}[];
  lastSuccess?: string;
  storage: {
    catalog: number; index: number; telemetry: number; snapshots: number;
    downloads: number; workingCopies: number; unreferenced: number; other: number; readErrors: number;
  };
  sources: TerminologySource[];
}

export interface TerminologySource {
  acronym: string;
  name?: string;
  kind: 'ontology' | 'value_set_collection';
  authority?: string;
  search: boolean;
  browse: boolean;
  releases: number;
  snapshots: number;
  bytes: number;
  missingFiles: number;
  currentId?: string;
  version?: string;
  releasedAt?: string;
  lastSnapshot?: string;
  lastSuccess?: string;
  lastAttempt?: string;
  indexedId?: string;
  indexedAt?: string;
  terms?: number;
}

export interface TerminologyHistory {
  acronym: string;
  snapshots: {
    versionId: string; version?: string; authority?: string; releasedAt?: string;
    ingestedAt: string; current: boolean; classes?: number; edges?: number; bytes?: number;
  }[];
  events: {
    kind: string; status: string; completedAt?: string; retrievedAt?: string; versionId?: string; errorType?: string;
  }[];
}
