import {NgModule} from '@angular/core';

import {MatButtonModule} from '@angular/material/button';
import {MatCardModule} from '@angular/material/card';
import {MatIconModule} from '@angular/material/icon';
import {MatMenuModule} from '@angular/material/menu';
import {MatToolbarModule} from '@angular/material/toolbar';

// The Material components the initial shell (header, dashboard, no-access) uses, and no others.
// An NgModule's exports are never tree-shaken, so diagnostic-only Material modules live in
// resources/resources-material.module.ts to stay in the lazy ResourcesModule chunk.
// styles.scss themes both modules.
@NgModule({
  exports: [
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatMenuModule,
    MatToolbarModule,
  ]
})
export class MaterialModule {
}
