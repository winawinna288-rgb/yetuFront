import { HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { TenantAdminService } from '../services/tenant-admin.service';
import { TenantContextService } from '../services/tenant-context';

/** L'autorisation vendeur est décidée par Laravel pour le tenant du sous-domaine courant. */
export const tenantAdminGuard: CanActivateFn = () => {
  const router = inject(Router);
  const context = inject(TenantContextService);
  const slug = context.detectSubdomain() || context.activeTenantSlug();

  if (!slug) return router.createUrlTree(['/StoreChoices']);

  return inject(TenantAdminService).checkAccess().pipe(
    map(() => true),
    catchError((error: HttpErrorResponse) => of(router.createUrlTree(error.status === 401 ? ['/login'] : ['/']))),
  );
};
