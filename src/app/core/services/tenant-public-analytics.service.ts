import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { EMPTY } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { TenantContextService } from './tenant-context';

@Injectable({ providedIn: 'root' })
export class TenantPublicAnalyticsService {
  private readonly http = inject(HttpClient);
  private readonly tenantContext = inject(TenantContextService);

  trackPageView(path: string): void {
    const tenantSlug = this.tenantContext.detectSubdomain();
    if (!tenantSlug) return;

    const apiUrl = `${this.tenantContext.getBackendBaseUrl(tenantSlug)}/api/v1/analytics/page-view`;
    this.http.post(apiUrl, { path }).pipe(catchError(() => EMPTY)).subscribe();
  }
}
