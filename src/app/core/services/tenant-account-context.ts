import { effect, inject, Injectable, signal } from '@angular/core';
import { catchError, map, of } from 'rxjs';
import { BuyerService } from './buyer.service';
import { AuthUsers } from './auth-Tenant';
import { TenantAdminService } from './tenant-admin.service';

export type TenantAccountKind = 'guest' | 'checking' | 'buyer' | 'tenant' | 'authenticated';

/** Résout le type d'accès de la session pour ne pas confondre acheteur et vendeur. */
@Injectable({ providedIn: 'root' })
export class TenantAccountContextService {
  private readonly authUsers = inject(AuthUsers);
  private readonly buyerService = inject(BuyerService);
  private readonly tenantAdminService = inject(TenantAdminService);

  readonly kind = signal<TenantAccountKind>(this.authUsers.isAuthenticated() ? 'checking' : 'guest');

  constructor() {
    effect((onCleanup) => {
      this.authUsers.currentUser();
      if (!this.authUsers.isAuthenticated()) {
        this.kind.set('guest');
        return;
      }

      this.kind.set('checking');
      const subscription = this.tenantAdminService.checkAccess().pipe(
        map((): TenantAccountKind => 'tenant'),
        catchError(() => this.buyerService.checkAccess().pipe(
          map((): TenantAccountKind => 'buyer'),
          catchError(() => of<TenantAccountKind>('authenticated')),
        )),
      ).subscribe((kind) => this.kind.set(kind));

      onCleanup(() => subscription.unsubscribe());
    });
  }
}
