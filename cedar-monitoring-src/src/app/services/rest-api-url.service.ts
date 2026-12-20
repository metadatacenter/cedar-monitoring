import { resourcePathId, resourceSelector } from "../resource-address";
import {Injectable} from '@angular/core';
import {globalAppConfig} from "../../environments/global-app-config";

@Injectable({
  providedIn: 'root'
})
export class RestApiUrlService {

  private API_URL: string;

  constructor() {
    this.API_URL = globalAppConfig.apiUrl;
  }

  private base() {
    return `${this.API_URL}`;
  }

  terminologyReport(acronym?: string): string {
    return this.base() + 'terminology-report' + (acronym ? '/' + encodeURIComponent(acronym) : '');
  }

  private healthChecks() {
    return `${this.base()}healthcheck`;
  }

  /**
   * Per-server report routes. One server per call by design: the monitor proxies these, and fanning
   * out server-side rather than in the browser would serialize every service's call behind one request.
   */
  private serverReports(server: string) {
    return `${this.base()}server-report/${encodeURIComponent(server)}`;
  }

  private resourceIdLookups() {
    return `${this.base()}resources/lookup`;
  }

  private resourceReportUsers() {
    return `${this.base()}resources/users`;
  }

  private resourceReportGroups() {
    return `${this.base()}resources/groups`;
  }

  private resourceReportFolders() {
    return `${this.base()}resources/folders`;
  }

  private resourceReportFields() {
    return `${this.base()}resources/template-fields`;
  }

  private resourceReportElements() {
    return `${this.base()}resources/template-elements`;
  }

  private resourceReportTemplates() {
    return `${this.base()}resources/templates`;
  }

  private resourceReportInstances() {
    return `${this.base()}resources/template-instances`;
  }

  private resourceReportValueConstraints() {
    return `${this.base()}resources/value-constraints`;
  }

  public healthCheck(server: string) {
    return `${this.healthChecks()}/${encodeURIComponent(server)}`;
  }

  serverEnvironment(server: string) {
    return `${this.serverReports(server)}/environment`;
  }

  serverConfiguration(server: string) {
    return `${this.serverReports(server)}/configuration`;
  }

  serverBuild(server: string) {
    return `${this.serverReports(server)}/build`;
  }

  serverInsight(server: string) {
    return `${this.serverReports(server)}/insight`;
  }

  environmentDeclarations() {
    return `${this.base()}environment-model/declarations`;
  }

  environmentUnmodelled() {
    return `${this.base()}environment-model/unmodelled`;
  }

  hostGit() {
    return `${this.base()}host/git`;
  }

  hostDisk() {
    return `${this.base()}host/disk`;
  }

  workerLag() {
    return `${this.base()}worker/lag`;
  }

  public resourceIdLookup(resourceId: string) {
    return `${this.resourceIdLookups()}?q=${encodeURIComponent(resourceSelector(resourceId))}`;
  }

  public resourceReportUser(userId: string) {
    return `${this.resourceReportUsers()}/${encodeURIComponent(userId)}`;
  }

  public resourceReportGroup(groupId: string) {
    return `${this.resourceReportGroups()}/${encodeURIComponent(groupId)}`;
  }

  public resourceReportFolder(folderId: string) {
    return `${this.resourceReportFolders()}/${encodeURIComponent(resourcePathId(folderId))}`;
  }

  resourceReportField(fieldId: string) {
    return `${this.resourceReportFields()}/${encodeURIComponent(resourcePathId(fieldId))}`;
  }

  resourceReportElement(elementId: string) {
    return `${this.resourceReportElements()}/${encodeURIComponent(resourcePathId(elementId))}`;
  }

  resourceReportTemplate(templateId: string) {
    return `${this.resourceReportTemplates()}/${encodeURIComponent(resourcePathId(templateId))}`;
  }

  resourceReportInstance(instanceId: string) {
    return `${this.resourceReportInstances()}/${encodeURIComponent(resourcePathId(instanceId))}`;
  }

  resourceReportValueConstraint(valueConstraintId: string) {
    return `${this.resourceReportValueConstraints()}/${encodeURIComponent(resourcePathId(valueConstraintId))}`;
  }

  redisQueueCounts() {
    return `${this.base()}redis/queue-counts`;
  }

  resourceCounts() {
    return `${this.base()}resources/counts`;
  }

  resourceCountsOpensearch() {
    return `${this.base()}resources/counts/opensearch`;
  }

  mysqlCounts(exact: boolean = false) {
    return `${this.base()}mysql/counts${exact ? '?exact=true' : ''}`;
  }

  private logsRange(path: string, from: string, to: string, limit?: number, offset?: number) {
    let url = `${this.base()}logs/usage/${path}?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`;
    if (limit != null) {
      url += `&limit=${limit}`;
    }
    if (offset) {
      url += `&offset=${offset}`;
    }
    return url;
  }

  logsUsageSummary(from: string, to: string) {
    return this.logsRange('summary', from, to);
  }

  logsUsageEndpoints(from: string, to: string, limit: number, offset = 0) {
    return this.logsRange('endpoints', from, to, limit, offset);
  }

  logsUsageCypher(from: string, to: string, limit: number, offset = 0) {
    return this.logsRange('cypher', from, to, limit, offset);
  }

  logsUsageUsers(from: string, to: string, limit: number, offset = 0) {
    return this.logsRange('users', from, to, limit, offset);
  }

  logsUsageInsights(from: string, to: string) {
    return this.logsRange('insights', from, to);
  }

  /**
   * Structured query engine. POST because a spec with several filters plus a metric list exceeds a
   * sane URL length — the shareable state lives in the Angular route, not here.
   */
  logsQuery() {
    return `${this.base()}logs/query`;
  }

  logsFacet(table: string, column: string, from: string, to: string) {
    return `${this.base()}logs/facets/${encodeURIComponent(column)}`
      + `?table=${encodeURIComponent(table)}`
      + `&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`;
  }

  /** The latest search index rebuild, and how far it has got if it is running. */
  searchIndexJobStatus() {
    return `${this.base()}jobs?kind=search-index&limit=1`;
  }

  /** Start a full rebuild. The Monitor forwards the caller's credential; the resource server decides. */
  searchIndexRegenerate() {
    return `${this.base()}command/regenerate-search-index`;
  }

  logsCoverage() {
    return `${this.base()}logs/coverage`;
  }

  logsBoards() {
    return `${this.base()}logs/boards`;
  }

  logsTrace(globalRequestId: string) {
    return `${this.base()}logs/trace/${encodeURIComponent(globalRequestId)}`;
  }

  /** A board that declares its own endpoint (the cross-table ones), with the page's range applied. */
  logsBoardEndpoint(endpoint: string, from: string, to: string, limit: number) {
    return `${this.base()}${endpoint}?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&limit=${limit}`;
  }
}
