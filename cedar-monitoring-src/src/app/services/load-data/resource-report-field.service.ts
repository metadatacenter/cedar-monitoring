import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {HttpClient} from '@angular/common/http';
import {RestApiUrlService} from '../rest-api-url.service';
import {Router} from '@angular/router';
import {GenericMultiLoaderService} from "./generic-multi-loader";
import {ResourceReportField} from "../../shared/model/resource-report-field.model";

@Injectable({
  providedIn: 'root'
})
export class ResourceReportFieldService extends GenericMultiLoaderService<ResourceReportField> {

  protected constructor(
    http: HttpClient,
    restApiUrl: RestApiUrlService,
    router: Router
  ) {
    super(http, restApiUrl, router);
  }

  getResourceReportField(resourceId: string): Observable<ResourceReportField | null> | null {
    return this.getData(resourceId, this.restApiUrl.resourceReportField(resourceId));
  }
}
