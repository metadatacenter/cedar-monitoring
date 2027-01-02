import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {HttpClient} from '@angular/common/http';
import {RestApiUrlService} from '../rest-api-url.service';
import {Router} from '@angular/router';
import {RedisQueueCounts} from "../../shared/model/redis-queue-counts.model";
import {GenericSingleLoaderService} from "./generic-single-loader";

@Injectable({
  providedIn: 'root'
})
export class RedisQueueCountsService extends GenericSingleLoaderService<RedisQueueCounts> {

  protected constructor(
    http: HttpClient,
    restApiUrl: RestApiUrlService,
    router: Router
  ) {
    super(http, restApiUrl, router);
  }

  getRedisQueueCounts(): Observable<RedisQueueCounts | null> | null {
    return this.getData(this.restApiUrl.redisQueueCounts());
  }
}
