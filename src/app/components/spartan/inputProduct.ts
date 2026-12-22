import {
  ChangeDetectionStrategy,
  Component,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmButtonGroupImports } from '@spartan-ng/helm/button-group';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';

@Component({
  selector: 'app-input-button-group',
  standalone: true,
  imports: [
    FormsModule,
    HlmInputImports,
    HlmFieldImports,
    HlmButtonGroupImports,
    HlmButtonImports,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full',
  },
  template: `
   <hlm-field class="w-full">

  <hlm-button-group class="w-full">

    <input
      hlmInput
      id="input-button-group"
      type="search"
      placeholder="Rechercher un produit..."
      class="min-w-full"
      [ngModel]="searchQuery()"
      (ngModelChange)="searchQuery.set($event)"
      (keyup.enter)="searchProducts()"
    />

    <button
      hlmBtn
      variant="outline"
      type="button"
      (click)="searchProducts()"
    >
      Search
    </button>

  </hlm-button-group>

</hlm-field>
  `,
})
export class InputButtonGroup {

  readonly searchQuery = signal('');

  searchProducts(): void {
    const query = this.searchQuery().trim();

    if (!query) {
      return;
    }

    console.log('Recherche de produit :', query);
  }
}