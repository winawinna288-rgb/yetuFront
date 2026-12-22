import {
  ChangeDetectionStrategy,
  Component,
} from '@angular/core';

import { NgIcon, provideIcons } from '@ng-icons/core';

import {
  lucideLayers3,
  lucideSlidersHorizontal,
  lucideGlobe,
  lucideChevronDown,
  lucideUsers,
  lucideHeadset,
  lucideCircleHelp,
} from '@ng-icons/lucide';

import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  selector: 'app-bar-categories',
  standalone: true,
  imports: [
    NgIcon,
    HlmButtonImports,
  ],
  providers: [
    provideIcons({
      lucideLayers3,
      lucideSlidersHorizontal,
      lucideGlobe,
      lucideChevronDown,
      lucideUsers,
      lucideHeadset,
      lucideCircleHelp,
    }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './bar-categories.html',
  styleUrl: './bar-categories.css',
})
export class BarCategories {

  selectedLanguage = 'FR';

  openCategories(): void {
    console.log('Ouverture des catégories');
  }

  openFilters(): void {
    console.log('Ouverture des filtres');
  }

  openProducts(): void {
    console.log('Ouverture des produits');
  }

  openFaq(): void {
    console.log('Ouverture FAQ');
  }

  openBuyers(): void {
    console.log('Ouverture espace acheteurs');
  }

  openHelp(): void {
    console.log('Ouverture assistance');
  }

  changeLanguage(): void {
    console.log('Changer la langue');
  }
}