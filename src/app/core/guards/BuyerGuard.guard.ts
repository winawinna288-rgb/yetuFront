import { HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { BuyerService } from '../services/buyer.service';
import { TenantContextService } from '../services/tenant-context';

/** Un acheteur est un utilisateur qui possède un profil Client dans la base du tenant courant. */
export const buyerGuard: CanActivateFn = () => {
  const router = inject(Router);
  const context = inject(TenantContextService);
  const slug = context.detectSubdomain() || context.activeTenantSlug();

  if (!slug) return router.createUrlTree(['/StoreChoices']);

  return inject(BuyerService).checkAccess().pipe(
    map(() => true),
    catchError((error: HttpErrorResponse) => of(router.createUrlTree(error.status === 401 ? ['/login'] : ['/']))),
  );
};
