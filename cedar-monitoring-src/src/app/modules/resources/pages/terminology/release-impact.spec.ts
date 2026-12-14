import {CommonModule} from '@angular/common';
import {NO_ERRORS_SCHEMA} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {FormsModule} from '@angular/forms';
import {provideHttpClient} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {KeycloakService, KeycloakEventTypeLegacy} from 'keycloak-angular';
import {Subject} from 'rxjs';
import {RestApiUrlService} from '../../../../services/rest-api-url.service';
import {isReleaseImpact} from '../../../../shared/model/release-impact.model';
import {TerminologyComponent} from './terminology.component';

const approved = {
  schemaVersion: 1, source: 'EXAMPLE', policy: 'DESCENDANTS', generatedAt: 1800000000,
  before: 'a'.repeat(64), after: 'b'.repeat(64), inventoryComplete: true,
  counts: {templates: 25, fields: 25, membership: 5, metadataOrPath: 5, unchanged: 5, pinned: 5, unresolved: 5}
};

describe('Release impact in Terminology', () => {
  function start() {
    const events = new Subject<{type: KeycloakEventTypeLegacy}>();
    const identity = {authenticated: true, subject: 'test-admin'};
    TestBed.configureTestingModule({
      imports: [CommonModule, FormsModule],
      declarations: [TerminologyComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        provideHttpClient(), provideHttpClientTesting(),
        {provide: RestApiUrlService, useValue: {terminologyReport: () => '/catalog', releaseImpact: () => '/impact'}},
        {provide: KeycloakService, useValue: {getKeycloakInstance: () => identity, keycloakEvents$: events}}
      ]
    });
    const fixture = TestBed.createComponent(TerminologyComponent);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne('/catalog').flush({sources: [], storage: {}, checks: {}, indexOnly: [], uncataloguedRoutes: [], failedIngests: []});
    fixture.detectChanges();
    const request = http.expectOne('/impact');
    http.verify();
    const el = fixture.nativeElement as HTMLElement;
    const tabs = () => el.querySelectorAll<HTMLButtonElement>('[role=tab]');
    expect(tabs().length).toBe(3);
    return {fixture, http, request, el, tabs, events, identity};
  }

  afterEach(() => { TestBed.resetTestingModule(); });

  for (const status of [204, 401, 403, 404, 503]) {
    it('keeps the existing three tabs for HTTP ' + status, () => {
      const {request, fixture, tabs, el} = start();
      request.flush(null, {status, statusText: 'Unavailable'});
      fixture.detectChanges();
      expect(tabs().length).toBe(3);
      expect(el.textContent).not.toContain('Release impact');
    });
  }

  it('inherits the shared typography and spacing roles on the release impact tab', () => {
    const {fixture, request, tabs, el} = start();
    request.flush(approved);
    fixture.detectChanges();
    tabs()[3].click();
    fixture.detectChanges();
    const panel = el.querySelector<HTMLElement>('#term-panel-3')!;
    const role = (selector: string) => getComputedStyle(panel.querySelector(selector)!);
    expect(role('h2').fontFamily).toContain('CEDAR Roboto');
    expect(role('.metrics').display).toBe('grid');
    el.style.setProperty('--cedar-font-size-large', '19px');
    el.style.setProperty('--cedar-font-size-small', '13px');
    el.style.setProperty('--cedar-space-3', '15px');
    expect(role('h2').fontSize).toBe('19px');
    expect(role('.metrics dd').fontSize).toBe('19px');
    expect(role('.metrics dt').fontSize).toBe('13px');
    expect(role('.metrics').gap).toBe('15px');
  });

  it('shows only the authorized simulation, supports keyboard navigation and clears on logout', () => {
    const {fixture, request, tabs, events, el} = start();
    request.flush(approved);
    fixture.detectChanges();
    expect(tabs().length).toBe(4);
    tabs()[0].dispatchEvent(new KeyboardEvent('keydown', {key: 'End'}));
    fixture.detectChanges();
    expect(tabs()[3].getAttribute('aria-selected')).toBe('true');
    const panel = el.querySelector<HTMLElement>('#term-panel-3')!;
    expect(panel.hidden).toBe(false);
    expect(panel.textContent).toContain('25 fields across 25 templates');
    expect(panel.textContent).toContain('unresolved fields');
    el.style.width = '375px';
    expect(panel.scrollWidth).toBeLessThanOrEqual(panel.clientWidth + 1);
    events.next({type: KeycloakEventTypeLegacy.OnAuthLogout});
    fixture.detectChanges();
    expect(tabs().length).toBe(3);
    expect(el.textContent).not.toContain('EXAMPLE');
    expect(tabs()[0].getAttribute('aria-selected')).toBe('true');
  });

  it('does not treat suppression or incomplete coverage as zero changes', () => {
    const {fixture, request, el} = start();
    request.flush({...approved, inventoryComplete: false, counts: null});
    fixture.detectChanges();
    const panel = el.querySelector<HTMLElement>('#term-panel-3')!;
    expect(panel.textContent).toContain('withheld');
    expect(panel.textContent).toContain('incomplete');
    expect(panel.textContent).not.toContain('Allowed terms changed');
  });

  it('rejects a response for the previous session and cancels late work', () => {
    const {fixture, request, identity, tabs, http} = start();
    identity.subject = 'changed';
    request.flush(approved);
    fixture.detectChanges();
    expect(tabs().length).toBe(3);
    fixture.componentInstance.reload();
    http.expectOne('/catalog');
    const pending = http.expectOne('/impact');
    fixture.destroy();
    expect(pending.cancelled).toBe(true);
  });

  it('fails closed for invalid reports and sparse or inconsistent counts', () => {
    for (const patch of [{schemaVersion: 2}, {after: approved.before}, {source: '<b>unsafe</b>'},
      {counts: {...approved.counts, fields: 100}}, {counts: {...approved.counts, fields: 21, membership: 1}}]) {
      expect(isReleaseImpact({...approved, ...patch})).toBe(false);
    }
  });
});
