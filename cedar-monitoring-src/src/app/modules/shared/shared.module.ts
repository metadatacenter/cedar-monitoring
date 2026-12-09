import {CedarIconDirective} from './directives/cedar-icon.directive';
import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
import {TranslatePipe} from '@ngx-translate/core';
import {SpinnerComponent} from './components/spinner/spinner.component';
import {DashboardComponent} from './pages/dashboard/dashboard.component';
import {NoAccessComponent} from './pages/no-access/no-access.component';
import {MaterialModule} from '../../modules/material-module';
import {HeaderComponent} from "./components/header/header.component";

@NgModule({
  imports: [
    CedarIconDirective,
    CommonModule,
    RouterModule,
    TranslatePipe,
    MaterialModule,
  ],
  declarations: [
    SpinnerComponent,
    DashboardComponent,
    NoAccessComponent,
    HeaderComponent,
  ],
  exports: [
    CedarIconDirective,
    CommonModule,
    RouterModule,
    TranslatePipe,
    SpinnerComponent,
    HeaderComponent,
  ]
})
export class SharedModule {
}
