import {NgModule} from '@angular/core';

import {MatCheckboxModule} from '@angular/material/checkbox';
import {MatRippleModule} from '@angular/material/core';
import {MatExpansionModule} from '@angular/material/expansion';
import {MatInputModule} from '@angular/material/input';
import {MatTableModule} from '@angular/material/table';
import {MatTooltipModule} from '@angular/material/tooltip';

// Material components used only by the lazy-loaded ResourcesModule diagnostic screens.
// Kept in a separate file from MaterialModule so esbuild code-splitting keeps them out of
// the initial dashboard chunk. styles.scss themes both modules.
@NgModule({
  exports: [
    MatCheckboxModule,
    MatExpansionModule,
    MatInputModule,
    MatRippleModule,
    MatTableModule,
    MatTooltipModule,
  ]
})
export class ResourcesMaterialModule {
}
