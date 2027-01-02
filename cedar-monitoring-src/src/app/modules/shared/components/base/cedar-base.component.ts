import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {DataStoreService} from '../../../../services/data-store.service';
import {DataHandlerService} from '../../../../services/data-handler.service';
import {KeycloakService} from "keycloak-angular";
import {UiService} from "../../../../services/ui.service";

@Component({
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export abstract class CedarBase implements OnInit {

  protected router: Router;
  protected route: ActivatedRoute;
  protected dataStore: DataStoreService;
  protected dataHandler: DataHandlerService;
  protected keycloak : KeycloakService;
  protected uiService: UiService;

  protected constructor(
    router: Router,
    route: ActivatedRoute,
    dataStore: DataStoreService,
    dataHandler: DataHandlerService,
    keycloak: KeycloakService,
    uiService: UiService
  ) {
    this.router = router;
    this.route = route;
    this.dataStore = dataStore;
    this.dataHandler = dataHandler;
    this.keycloak = keycloak;
    this.uiService = uiService;
  }

  abstract ngOnInit(): void;
}
