import {Injectable} from '@angular/core';
import {DataHandlerDataStatus} from '../modules/shared/model/data-handler-data-status.model';
import {DataStoreService} from './data-store.service';
import {DataHandlerDataId} from '../modules/shared/model/data-handler-data-id.model';
import {SpinnerService} from './spinner.service';
import {HealthChecksService} from "./load-data/health-checks.service";
import {HealthCheck} from "../shared/model/health-check.model";
import {ResourceIdLookup} from "../shared/model/resource-id-lookup.model";
import {ResourceIdLookupService} from "./load-data/resource-id-lookup.service";
import {ResourceReportUserService} from "./load-data/resource-report-user.service";
import {ResourceReportUser} from "../shared/model/resource-report-user.model";
import {ResourceReportFieldService} from "./load-data/resource-report-field.service";
import {ResourceReportField} from "../shared/model/resource-report-field.model";
import {ResourceReportElementService} from "./load-data/resource-report-element.service";
import {ResourceReportElement} from "../shared/model/resource-report-element.model";
import {ResourceReportTemplate} from "../shared/model/resource-report-template.model";
import {ResourceReportTemplateService} from "./load-data/resource-report-template.service";
import {ResourceReportInstance} from "../shared/model/resource-report-instance.model";
import {ResourceReportInstanceService} from "./load-data/resource-report-instance.service";
import {ResourceReportValueConstraint} from "../shared/model/resource-report-value-constraint.model";
import {ResourceReportValueConstraintService} from "./load-data/resource-report-value-constraint.service";
import {ResourceReportGroup} from "../shared/model/resource-report-group.model";
import {ResourceReportGroupService} from "./load-data/resource-report-group.service";
import {ResourceReportFolder} from "../shared/model/resource-report-folder.model";
import {ResourceReportFolderService} from "./load-data/resource-report-folder.service";
import {RedisQueueCountsService} from "./load-data/redis-queue-counts.service";
import {RedisQueueCounts} from "../shared/model/redis-queue-counts.model";
import {ResourceCounts} from "../shared/model/resource-counts.model";
import {ResourceCountsService} from "./load-data/resource-counts.service";
import {ResourceCountsOpensearchIndex} from "../shared/model/resource-counts-opensearch-index.model";
import {MySqlCounts} from "../shared/model/mysql-counts.model";
import {MySqlCountsService} from "./load-data/mysql-counts.service";
import {SearchIndexService} from "./load-data/search-index.service";
import {SearchIndexJobStatus} from "../shared/model/search-index-job-status.model";

@Injectable({
  providedIn: 'root'
})
export class DataHandlerService {

  private dataIdMap: Map<string, DataHandlerDataStatus>;
  private successCallback?: Function;
  private errorCallback?: Function;
  private preCallback: Function | null;

  constructor(
    public dataStore: DataStoreService,
    public spinner: SpinnerService,
    private healthChecksService: HealthChecksService,
    private resourceIdLookupService: ResourceIdLookupService,
    private resourceReportUserService: ResourceReportUserService,
    private resourceReportGroupService: ResourceReportGroupService,
    private resourceReportFolderService: ResourceReportFolderService,
    private resourceReportFieldService: ResourceReportFieldService,
    private resourceReportElementService: ResourceReportElementService,
    private resourceReportTemplateService: ResourceReportTemplateService,
    private resourceReportInstanceService: ResourceReportInstanceService,
    private resourceReportValueConstraintService: ResourceReportValueConstraintService,
    private redisQueueCountsService: RedisQueueCountsService,
    private searchIndexService: SearchIndexService,
    private resourceCountsService: ResourceCountsService,
    private mySqlCountsService: MySqlCountsService
  ) {
    this.dataIdMap = new Map<string, DataHandlerDataStatus>();
    this.successCallback = undefined;
    this.errorCallback = undefined;
    this.preCallback = null;
  }

  reset(): DataHandlerService {
    this.spinner.hide();
    this.dataIdMap.clear();
    this.successCallback = undefined;
    this.errorCallback = undefined;
    this.healthChecksService.reset();
    this.resourceIdLookupService.reset();
    this.resourceReportUserService.reset();
    this.resourceReportGroupService.reset();
    this.resourceReportFolderService.reset();
    this.resourceReportFieldService.reset();
    this.resourceReportElementService.reset();
    this.resourceReportTemplateService.reset();
    this.resourceReportInstanceService.reset();
    this.resourceReportValueConstraintService.reset();
    this.searchIndexService.reset();
    this.redisQueueCountsService.reset();
    this.mySqlCountsService.reset();
    this.resourceCountsService.reset();
    return this;
  }

  require(dataId: DataHandlerDataId): DataHandlerService {
    const status: DataHandlerDataStatus = DataHandlerDataStatus.forDataId(dataId);
    this.dataIdMap.set(status.getKey() ?? '', status);
    return this;
  }

  requireId(dataId: DataHandlerDataId, id: string): DataHandlerService {
    const status: DataHandlerDataStatus = DataHandlerDataStatus.forDataIdAndId(dataId, id);
    this.dataIdMap.set(status.getKey() ?? '', status);
    return this;
  }

  load(successCallback?: Function, errorCallback?: Function) {
    this.spinner.show();
    this.successCallback = successCallback;
    this.errorCallback = errorCallback;
    this.dataIdMap.forEach((dataStatus: DataHandlerDataStatus) => {
      this.loadData(dataStatus);
      if (dataStatus.canceled) {
        this.checkCompletion();
      }
    });
  }

  setPreCallback(preCallback: Function) {
    this.preCallback = preCallback;
  }

  private loadData(dataStatus: DataHandlerDataStatus) {
    switch (dataStatus.dataId) {
      case DataHandlerDataId.HEALTH_CHECK:
        this.loadHealthCheck(dataStatus);
        break;
      case DataHandlerDataId.DETECT_RESOURCE_ID:
        this.loadResourceIdLookup(dataStatus);
        break;
      case DataHandlerDataId.RESOURCE_REPORT_USER:
        this.loadResourceReportUser(dataStatus);
        break;
      case DataHandlerDataId.RESOURCE_REPORT_GROUP:
        this.loadResourceReportGroup(dataStatus);
        break;
      case DataHandlerDataId.RESOURCE_REPORT_FOLDER:
        this.loadResourceReportFolder(dataStatus);
        break;
      case DataHandlerDataId.RESOURCE_REPORT_FIELD:
        this.loadResourceReportField(dataStatus);
        break;
      case DataHandlerDataId.RESOURCE_REPORT_ELEMENT:
        this.loadResourceReportElement(dataStatus);
        break;
      case DataHandlerDataId.RESOURCE_REPORT_TEMPLATE:
        this.loadResourceReportTemplate(dataStatus);
        break;
      case DataHandlerDataId.RESOURCE_REPORT_INSTANCE:
        this.loadResourceReportInstance(dataStatus);
        break;
      case DataHandlerDataId.RESOURCE_REPORT_VALUE_CONSTRAINT:
        this.loadResourceReportValueConstraint(dataStatus);
        break;
      case DataHandlerDataId.REDIS_QUEUE_COUNTS:
        this.loadRedisQueueCounts(dataStatus);
        break;
      case DataHandlerDataId.RESOURCE_COUNTS:
        this.loadResourceCounts(dataStatus);
        break;
      case DataHandlerDataId.RESOURCE_COUNTS_OPENSEARCH:
        this.loadResourceCountsOpensearch(dataStatus);
        break;
      case DataHandlerDataId.MYSQL_COUNTS:
        this.loadMySqlCounts(dataStatus);
        break;
      case DataHandlerDataId.SEARCH_INDEX_JOB_STATUS:
        this.loadSearchIndexJobStatus(dataStatus);
        break;
    }
  }

  private handleLoadError(error: any, dataStatus: DataHandlerDataStatus) {
    dataStatus.errored = true;
    if (this.errorCallback != null) {
      this.errorCallback(error, dataStatus);
    }
    this.checkCompletion();
  }

  private loadHealthCheck(dataStatus: DataHandlerDataStatus) {
    this.healthChecksService.getHealthCheck(dataStatus.id)
      ?.subscribe(healthCheck => {
          this.dataStore.setHealthCheck(dataStatus.id, Object.assign(new HealthCheck(), healthCheck));
          this.dataWasLoaded(dataStatus);
        },
        (error) => {
          this.handleLoadError(error, dataStatus);
        });
  }

  private loadResourceIdLookup(dataStatus: DataHandlerDataStatus) {
    this.resourceIdLookupService.getResourceIdLookup(dataStatus.id)
      ?.subscribe(resourceIdLookup => {
          this.dataStore.setResourceIdLookup(dataStatus.id, Object.assign(new ResourceIdLookup(), resourceIdLookup));
          this.dataWasLoaded(dataStatus);
        },
        (error) => {
          this.handleLoadError(error, dataStatus);
        });
  }

  private loadResourceReportUser(dataStatus: DataHandlerDataStatus) {
    this.resourceReportUserService.getResourceReportUser(dataStatus.id)
      ?.subscribe(resourceReportUser => {
          this.dataStore.setResourceReportUser(dataStatus.id, Object.assign(new ResourceReportUser(), resourceReportUser));
          this.dataWasLoaded(dataStatus);
        },
        (error) => {
          this.handleLoadError(error, dataStatus);
        });
  }

  private loadResourceReportGroup(dataStatus: DataHandlerDataStatus) {
    this.resourceReportGroupService.getResourceReportGroup(dataStatus.id)
      ?.subscribe(resourceReportGroup => {
          this.dataStore.setResourceReportGroup(dataStatus.id, Object.assign(new ResourceReportGroup(), resourceReportGroup));
          this.dataWasLoaded(dataStatus);
        },
        (error) => {
          this.handleLoadError(error, dataStatus);
        });
  }

  private loadResourceReportFolder(dataStatus: DataHandlerDataStatus) {
    this.resourceReportFolderService.getResourceReportFolder(dataStatus.id)
      ?.subscribe(resourceReportFolder => {
          this.dataStore.setResourceReportFolder(dataStatus.id, Object.assign(new ResourceReportFolder(), resourceReportFolder));
          this.dataWasLoaded(dataStatus);
        },
        (error) => {
          this.handleLoadError(error, dataStatus);
        });
  }

  private loadResourceReportField(dataStatus: DataHandlerDataStatus) {
    this.resourceReportFieldService.getResourceReportField(dataStatus.id)
      ?.subscribe(resourceReportField => {
          this.dataStore.setResourceReportField(dataStatus.id, Object.assign(new ResourceReportField(), resourceReportField));
          this.dataWasLoaded(dataStatus);
        },
        (error) => {
          this.handleLoadError(error, dataStatus);
        });
  }

  private loadResourceReportElement(dataStatus: DataHandlerDataStatus) {
    this.resourceReportElementService.getResourceReportElement(dataStatus.id)
      ?.subscribe(resourceReportElement => {
          this.dataStore.setResourceReportElement(dataStatus.id, Object.assign(new ResourceReportElement(), resourceReportElement));
          this.dataWasLoaded(dataStatus);
        },
        (error) => {
          this.handleLoadError(error, dataStatus);
        });
  }

  private loadResourceReportTemplate(dataStatus: DataHandlerDataStatus) {
    this.resourceReportTemplateService.getResourceReportTemplate(dataStatus.id)
      ?.subscribe(resourceReportTemplate => {
          this.dataStore.setResourceReportTemplate(dataStatus.id, Object.assign(new ResourceReportTemplate(), resourceReportTemplate));
          this.dataWasLoaded(dataStatus);
        },
        (error) => {
          this.handleLoadError(error, dataStatus);
        });
  }

  private loadResourceReportInstance(dataStatus: DataHandlerDataStatus) {
    this.resourceReportInstanceService.getResourceReportInstance(dataStatus.id)
      ?.subscribe(resourceReportInstance => {
          this.dataStore.setResourceReportInstance(dataStatus.id, Object.assign(new ResourceReportInstance(), resourceReportInstance));
          this.dataWasLoaded(dataStatus);
        },
        (error) => {
          this.handleLoadError(error, dataStatus);
        });
  }

  private loadResourceReportValueConstraint(dataStatus: DataHandlerDataStatus) {
    this.resourceReportValueConstraintService.getResourceReportValueConstraint(dataStatus.id)
      ?.subscribe(resourceReportValueConstraint => {
          this.dataStore.setResourceReportValueConstraint(
            dataStatus.id,
            Object.assign(new ResourceReportValueConstraint(), resourceReportValueConstraint),
          );
          this.dataWasLoaded(dataStatus);
        },
        (error) => {
          this.handleLoadError(error, dataStatus);
        });
  }

  private loadSearchIndexJobStatus(dataStatus: DataHandlerDataStatus) {
    this.searchIndexService.getSearchIndexJobStatus()
      ?.subscribe(searchIndexJobStatus => {
          this.dataStore.setSearchIndexJobStatus(Object.assign(new SearchIndexJobStatus(), searchIndexJobStatus));
          this.dataWasLoaded(dataStatus);
        },
        (error) => {
          this.handleLoadError(error, dataStatus);
        });
  }

  private loadRedisQueueCounts(dataStatus: DataHandlerDataStatus) {
    this.redisQueueCountsService.getRedisQueueCounts()
      ?.subscribe(redisQueueCounts => {
          this.dataStore.setRedisQueueCounts(Object.assign(new RedisQueueCounts(), redisQueueCounts));
          this.dataWasLoaded(dataStatus);
        },
        (error) => {
          this.handleLoadError(error, dataStatus);
        });
  }

  private loadResourceCounts(dataStatus: DataHandlerDataStatus) {
    this.resourceCountsService.getResourceCounts()
      ?.subscribe(resourceCounts => {
          this.dataStore.setResourceCounts(Object.assign(new ResourceCounts(), resourceCounts));
          this.dataWasLoaded(dataStatus);
        },
        (error) => {
          this.handleLoadError(error, dataStatus);
        });
  }

  private loadResourceCountsOpensearch(dataStatus: DataHandlerDataStatus) {
    this.resourceCountsService.getResourceCountsOpensearch()
      ?.subscribe(resourceCounts => {
          this.dataStore.setResourceCountsOpensearch(Object.assign(new ResourceCountsOpensearchIndex(), resourceCounts));
          this.dataWasLoaded(dataStatus);
        },
        (error) => {
          this.handleLoadError(error, dataStatus);
        });
  }

  /**
   * The report carries nested databases and tables, so Object.assign onto the model would leave
   * those as plain objects. The template reads them by name and the classes add no behavior, so
   * the response is stored as it arrived, typed by the class rather than rebuilt into it.
   */
  private loadMySqlCounts(dataStatus: DataHandlerDataStatus) {
    this.mySqlCountsService.getMySqlCounts(dataStatus.id === 'exact')
      ?.subscribe(mySqlCounts => {
          this.dataStore.setMySqlCounts(mySqlCounts as MySqlCounts);
          this.dataWasLoaded(dataStatus);
        },
        (error) => {
          this.handleLoadError(error, dataStatus);
        });
  }

  private dataWasLoaded(dataStatus: DataHandlerDataStatus) {
    dataStatus.loaded = true;
    this.checkCompletion();
  }

  private checkCompletion() {
    let allLoaded = true;
    this.dataIdMap.forEach((dataStatus: DataHandlerDataStatus) => {
      if (!dataStatus.loaded && !dataStatus.canceled && !dataStatus.errored) {
        allLoaded = false;
      }
    });
    if (allLoaded) {
      this.spinner.hide();
      if (this.preCallback != null) {
        this.preCallback();
      }
      if (this.successCallback != null) {
        this.successCallback();
      }
    }
  }

}
