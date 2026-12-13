import {NgModule} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {ClipboardModule} from '@angular/cdk/clipboard';
import {SharedModule} from '../shared';
import {ScrollRegionDirective} from '../shared/directives/scroll-region.directive';
import {NounPipe} from '../shared/pipes/noun.pipe';
import {JsonViewComponent} from '../shared/components/json-view/json-view.component';
import {ResourcesRoutingModule} from './resources-routing.module';
import {MaterialModule} from '../material-module';
import {ResourcesMaterialModule} from './resources-material.module';
import {HealthChecksComponent} from "./pages/health-checks/health-checks.component";
import {ProfileComponent} from "./pages/profile/profile.component";
import {ResourceInfoComponent} from "./pages/resource-info/resource-info.component";
import {TerminologyComponent} from './pages/terminology/terminology.component';
import {SearchIndexComponent} from "./pages/search-index/search-index.component";
import {QueueCountsComponent} from "./pages/queue-counts/queue-counts.component";
import {ResourceCountsComponent} from "./pages/resource-counts/resource-counts.component";
import {ResourceCountsOpensearchComponent} from "./pages/resource-counts-opensearch/resource-counts-opensearch.component";
import {MySqlCountsComponent} from "./pages/mysql-counts/mysql-counts.component";
import {LogUsageComponent} from "./pages/log-usage/log-usage.component";
import {LogExplorerComponent} from "./pages/log-explorer/log-explorer.component";
import {EnvironmentMatrixComponent} from "./pages/environment-matrix/environment-matrix.component";
import {DeployMatrixComponent} from "./pages/deploy-matrix/deploy-matrix.component";
import {JvmInsightComponent} from "./pages/jvm-insight/jvm-insight.component";
import {ServerConfigurationComponent} from "./pages/server-configuration/server-configuration.component";
import {HostDiskComponent} from "./pages/host-disk/host-disk.component";
import {WorkerLagComponent} from "./pages/worker-lag/worker-lag.component";


@NgModule({
  declarations: [
    JsonViewComponent,
    HealthChecksComponent,
    ProfileComponent,
    ResourceInfoComponent,
    QueueCountsComponent,
    SearchIndexComponent,
    TerminologyComponent,
    ResourceCountsComponent,
    ResourceCountsOpensearchComponent,
    MySqlCountsComponent,
    LogUsageComponent,
    LogExplorerComponent,
    EnvironmentMatrixComponent,
    DeployMatrixComponent,
    JvmInsightComponent,
    ServerConfigurationComponent,
    HostDiskComponent,
    WorkerLagComponent
  ],
  imports: [
    SharedModule,
    ScrollRegionDirective,
    NounPipe,
    ResourcesRoutingModule,
    MaterialModule,
    ResourcesMaterialModule,
    ClipboardModule,
    FormsModule
  ],
  exports: [],
  providers: []
})
export class ResourcesModule {
}
