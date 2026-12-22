import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Component, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';
import { NavabarTenant } from '../../../components/public-tenant/navabar-tenant/navabar-tenant';
import { BarCategories } from '../../../components/public-tenant/bar-categories/bar-categories';
import { TenantPublicAnalyticsService } from '../../../core/services/tenant-public-analytics.service';
@Component({
  imports: [RouterOutlet, NavabarTenant, BarCategories],
  selector: 'app-publictenant',
  styleUrl: './publictenant.css',
  templateUrl: './publictenant.html',
})
export class Publictenant {
  private readonly router = inject(Router);
  private readonly analytics = inject(TenantPublicAnalyticsService);

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((event) => this.analytics.trackPageView(event.urlAfterRedirects));
  }
}
