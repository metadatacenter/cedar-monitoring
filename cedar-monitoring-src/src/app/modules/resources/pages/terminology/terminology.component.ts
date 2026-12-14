import {KeycloakEventTypeLegacy, KeycloakService} from 'keycloak-angular';
import {isReleaseImpact, ReleaseImpact} from '../../../../shared/model/release-impact.model';
import {ChangeDetectionStrategy, Component, HostListener, OnDestroy, OnInit, inject} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Subscription} from 'rxjs';
import {RestApiUrlService} from '../../../../services/rest-api-url.service';
import {TerminologyCheck, TerminologyHistory, TerminologyReport, TerminologySource} from '../../../../shared/model/terminology-report.model';

type Row = TerminologySource & {check?: TerminologyCheck; status: string; routing: string; displayVersion: string};
const columns = [
  ['acronym', 'Source'], ['displayVersion', 'Current version'], ['releases', 'Releases'],
  ['snapshots', 'Snapshots'], ['lastSuccess', 'Last ingest'], ['terms', 'Indexed terms'],
  ['bytes', 'Snapshot size'], ['routing', 'Local routing'], ['status', 'Status']
] as const;
type Column = typeof columns[number][0];

@Component({
  selector: 'app-terminology',
  templateUrl: './terminology.component.html',
  styleUrls: ['./terminology.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class TerminologyComponent implements OnInit, OnDestroy {
  private http = inject(HttpClient);
  private urls = inject(RestApiUrlService);
  private load?: Subscription;
  private detail?: Subscription;
  private readonly keycloak = inject(KeycloakService);
  private readonly standardTabs = ['Inventory', 'Storage', 'Health'];
  tabs = this.standardTabs;
  impact?: ReleaseImpact;
  private impactLoad?: Subscription;
  private authEvents?: Subscription;
  private recheck?: ReturnType<typeof setTimeout>;
  private resumeImpact = false;

  private clearImpact(): void {
    this.impactLoad?.unsubscribe();
    clearTimeout(this.recheck);
    this.impact = undefined;
    this.tabs = this.standardTabs;
    if (this.tab === 3) this.tab = 0;
  }

  private loadImpact(): void {
    this.impactLoad?.unsubscribe();
    clearTimeout(this.recheck);
    const instance = this.keycloak.getKeycloakInstance();
    const user = instance.subject;
    if (!user || !instance.authenticated) {
      this.clearImpact();
      return;
    }
    this.impactLoad = this.http.get<unknown>(this.urls.releaseImpact(), {timeout: 5000}).subscribe({
      next: report => {
        const current = this.keycloak.getKeycloakInstance();
        if (!current.authenticated || current.subject !== user || !isReleaseImpact(report)) {
          this.clearImpact();
          return;
        }
        this.impact = report;
        this.tabs = [...this.standardTabs, 'Release impact'];
        this.recheck = setTimeout(() => this.loadImpact(), 60000);
      },
      error: () => this.clearImpact()
    });
  }

  @HostListener('document:visibilitychange')
  visibilityChanged(): void {
    if (document.hidden) {
      this.resumeImpact = !!this.impact || (!!this.impactLoad && !this.impactLoad.closed);
      this.clearImpact();
    } else if (this.resumeImpact) {
      this.resumeImpact = false;
      this.loadImpact();
    }
  }
  readonly columns = columns;
  readonly pageSize = 25;
  tab = 0;
  report?: TerminologyReport;
  rows: Row[] = [];
  filtered: Row[] = [];
  authorities: string[] = [];
  sizes: {label: string; bytes: number}[] = [];
  total = 0;
  ontologies = 0;
  snapshots = 0;
  releases = 0;
  missing = 0;
  mismatches = 0;
  search = 0;
  browse = 0;
  query = '';
  authority = '';
  filter = '';
  sort: Column = 'acronym';
  ascending = true;
  offset = 0;
  error = '';
  selected = '';
  history?: TerminologyHistory;
  detailError = '';

  ngOnInit(): void {
    this.authEvents = this.keycloak.keycloakEvents$.subscribe(event => {
      if (event.type === KeycloakEventTypeLegacy.OnAuthRefreshSuccess) return;
      this.resumeImpact = false;
      this.clearImpact();
    });
    this.reload();
  }
  ngOnDestroy(): void {
    this.authEvents?.unsubscribe();
    this.clearImpact();
    this.load?.unsubscribe();
    this.detail?.unsubscribe();
  }

  reload(): void {
    this.clearImpact();
    this.loadImpact();
    this.load?.unsubscribe();
    this.close();
    this.report = undefined;
    this.error = '';
    this.load = this.http.get<TerminologyReport>(this.urls.terminologyReport()).subscribe({
      next: report => this.present(report),
      error: e => this.error = e.status === 503 ? 'The local terminology report is unavailable.'
        : 'Could not load the terminology report' + (e.status ? ' (HTTP ' + e.status + ').' : '.')
    });
  }

  private present(report: TerminologyReport): void {
    this.report = report;
    this.rows = report.sources.map(s => ({
      ...s,
      check: report.checks?.[s.acronym],
      displayVersion: s.version || s.releasedAt?.slice(0, 10) || s.currentId?.slice(0, 12) || '—',
      routing: s.search ? (s.browse ? 'Search & browse' : 'Search only') : s.browse ? 'Browse only' : 'Neither',
      status: s.missingFiles ? 'File unavailable' : !s.currentId ? 'No current tag' :
        s.lastAttempt === 'failed' ? 'Ingest failed' : !report.indexAvailable ? 'Index unavailable' :
        !s.indexedId ? 'Unindexed' : s.indexedId !== s.currentId ? 'Index mismatch' : 'Current'
    }));
    this.authorities = [...new Set(this.rows.map(r => r.authority || 'Unknown'))].sort();
    if (!this.authorities.includes(this.authority)) this.authority = '';
    this.ontologies = this.rows.filter(r => r.kind === 'ontology').length;
    this.releases = this.rows.reduce((sum, r) => sum + (r.kind === 'ontology' ? r.releases : 0), 0);
    this.snapshots = this.rows.reduce((sum, r) => sum + r.snapshots, 0);
    this.missing = this.rows.reduce((sum, r) => sum + r.missingFiles, 0);
    this.mismatches = this.rows.filter(r => !r.currentId || r.currentId !== r.indexedId).length;
    this.search = this.rows.filter(r => r.search).length;
    this.browse = this.rows.filter(r => r.browse).length;
    const s = report.storage;
    this.sizes = [
      {label: 'Catalogued snapshots', bytes: s.snapshots}, {label: 'Search index', bytes: s.index},
      {label: 'Catalog', bytes: s.catalog}, {label: 'Selection telemetry', bytes: s.telemetry},
      {label: 'Original downloads', bytes: s.downloads}, {label: 'Working copies', bytes: s.workingCopies},
      {label: 'Unreferenced snapshots', bytes: s.unreferenced}, {label: 'Other snapshot files', bytes: s.other}
    ].sort((a, b) => b.bytes - a.bytes);
    this.total = this.sizes.reduce((sum, item) => sum + item.bytes, 0);
    this.apply();
  }

  apply(): void {
    this.close();
    this.offset = 0;
    const query = this.query.trim().toLowerCase();
    this.filtered = this.rows.filter(r => {
      if (this.authority && (r.authority || 'Unknown') !== this.authority) return false;
      if (query && ![r.acronym, r.name, r.currentId, r.version].some(v => v?.toLowerCase().includes(query))) return false;
      switch (this.filter) {
        case 'changed': return ['Changed', 'Ready', 'Review'].includes(r.check?.status ?? '');
        case 'checkFailed': return ['Failed', 'Unverified', 'Unsupported'].includes(r.check?.status ?? '');
        case 'issues': return r.status !== 'Current';
        case 'partial': return !r.search || !r.browse;
        case 'confirmed': return !!r.lastSuccess;
        case 'unknown': return !r.lastSuccess;
        case 'failed': return r.lastAttempt === 'failed';
        case 'collections': return r.kind === 'value_set_collection';
        case 'ontologies': return r.kind === 'ontology';
        default: return true;
      }
    });
    const key = this.sort;
    this.filtered.sort((a, b) => {
      const x = a[key], y = b[key];
      if (key === 'lastSuccess' && !x && !y) {
        const order = (a.lastSnapshot ?? '').localeCompare(b.lastSnapshot ?? '');
        return this.ascending ? order : -order;
      }
      if (x == null || y == null) return Number(x == null) - Number(y == null);
      const cmp = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
      return this.ascending ? cmp : -cmp;
    });
  }

  order(key: Column): void {
    this.ascending = this.sort === key ? !this.ascending : !['bytes', 'terms', 'releases', 'snapshots', 'lastSuccess'].includes(key);
    this.sort = key;
    this.apply();
  }

  close(): void {
    this.detail?.unsubscribe();
    this.selected = '';
    this.history = undefined;
    this.detailError = '';
  }

  toggle(acronym: string): void {
    const collapse = this.selected === acronym;
    this.close();
    if (collapse) return;
    this.selected = acronym;
    this.detail = this.http.get<TerminologyHistory>(this.urls.terminologyReport(acronym)).subscribe({
      next: data => this.history = {...data, events: [...data.events].reverse()},
      error: () => this.detailError = 'Could not load history for ' + acronym + '.'
    });
  }

  tabKey(event: KeyboardEvent, position: number): void {
    const count = this.tabs.length;
    switch (event.key) {
      case 'Home': this.tab = 0; break;
      case 'End': this.tab = count - 1; break;
      case 'ArrowRight': this.tab = (position + 1) % count; break;
      case 'ArrowLeft': this.tab = (position + count - 1) % count; break;
      default: return;
    }
    event.preventDefault();
    document.getElementById('term-tab-' + this.tab)?.focus();
  }

  time(value?: string): string {
    return value ? value.replace('T', ' ').replace(/(\.\d+)?Z$/, ' UTC') : 'Unknown';
  }

  bytes(value?: number): string {
    if (value == null) return 'Unavailable';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let i = 0;
    while (value >= 1000 && i < units.length - 1) { value /= 1000; i++; }
    return value.toLocaleString('en-US', {maximumFractionDigits: 2}) + ' ' + units[i];
  }
}
