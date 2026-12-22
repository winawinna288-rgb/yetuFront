import { Component} from '@angular/core';
import { CommonModule } from '@angular/common';
import { provideIcons } from '@ng-icons/core';
import { NavabarTenant } from '../../../components/public-tenant/navabar-tenant/navabar-tenant';

import {
  lucideStore,
  lucideShoppingBag,
  lucideSparkles,
  lucideTag,
  lucideArrowRight,
  lucideStar
} from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
@Component({
  imports: [CommonModule, HlmButtonImports],
  providers: [
    provideIcons({
      lucideStore,
      lucideShoppingBag,
      lucideSparkles,
      lucideTag,
      lucideArrowRight,
      lucideStar
    })
  ],
  selector: 'app-home-tenant',
  styleUrl: './home-tenant.css',
  templateUrl: './home-tenant.html',
})
export class HomeTenant {
}