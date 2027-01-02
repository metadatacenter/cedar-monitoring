import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {HttpClient} from '@angular/common/http';
import {RestApiUrlService} from '../rest-api-url.service';
import {Router} from '@angular/router';
import {GenericSingleLoaderService} from "./generic-single-loader";
import {ResourceCounts} from "../../shared/model/resource-counts.model";
import {ResourceCountsOpensearchIndex} from "../../shared/model/resource-counts-opensearch-index.model";

@Injectable({
  providedIn: 'root'
})
export class ResourceCountsService extends GenericSingleLoaderService<ResourceCounts> {

  protected constructor(
    http: HttpClient,
    restApiUrl: RestApiUrlService,
    router: Router
  ) {
    super(http, restApiUrl, router);
  }

  getResourceCounts(): Observable<ResourceCounts | null> | null {
    return this.getData(this.restApiUrl.resourceCounts());
  }

  getResourceCountsOpensearch(): Observable<ResourceCountsOpensearchIndex | null> | null {
    return this.getData(this.restApiUrl.resourceCountsOpensearch());
  }
}
