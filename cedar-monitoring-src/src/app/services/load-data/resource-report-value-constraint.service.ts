import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {HttpClient} from '@angular/common/http';
import {RestApiUrlService} from '../rest-api-url.service';
import {Router} from '@angular/router';
import {TranslateService} from '@ngx-translate/core';
import {GenericMultiLoaderService} from "./generic-multi-loader";
import {ResourceReportValueConstraint} from "../../shared/model/resource-report-value-constraint.model";

@Injectable({
  providedIn: 'root'
})
export class ResourceReportValueConstraintService extends GenericMultiLoaderService<ResourceReportValueConstraint> {

  protected constructor(
    http: HttpClient,
    restApiUrl: RestApiUrlService,
    router: Router,
    translateService: TranslateService
  ) {
    super(http, restApiUrl, router, translateService);
  }

  getResourceReportValueConstraint(resourceId: string): Observable<ResourceReportValueConstraint | null> | null {
    return this.getData(resourceId, this.restApiUrl.resourceReportValueConstraint(resourceId));
  }
}
