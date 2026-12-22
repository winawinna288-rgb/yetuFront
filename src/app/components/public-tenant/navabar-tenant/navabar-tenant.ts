import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideHeart, lucideMoon, lucideShoppingCart, lucideStore, lucideSun } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { InputButtonGroup } from '../../spartan/inputProduct';
import { DropdownIcons } from '../../spartan/loginbutton';
import { ThemeService } from '../../spartan/shared/themes';
import { TenantAccountContextService } from '../../../core/services/tenant-account-context';

@Component({
  selector: 'app-store-navbar',
  standalone: true,
  imports: [RouterLink, NgIcon, HlmButtonImports, InputButtonGroup, AsyncPipe, DropdownIcons],
  providers: [provideIcons({ lucideStore, lucideShoppingCart, lucideHeart, lucideSun, lucideMoon })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './navabar-tenant.html',
  styleUrl: './navabar-tenant.css',
})
export class NavabarTenant {
  readonly accountContext = inject(TenantAccountContextService);
  readonly themeService = inject(ThemeService);

  toggleTheme(): void {
    this.themeService.toggleDarkMode();
  }
}
