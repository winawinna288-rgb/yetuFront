import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { TenantAdminService, VendorProduct } from '../../../core/services/tenant-admin.service';
import { TenantContextService } from '../../../core/services/tenant-context';
import { TENANT_FILAMENT_CREATE_PATHS } from '../../../core/services/tenant-filament-routes';

interface DashboardStats {
  products_count: number;
  orders_count: number;
  revenue: number | string;
  customers_count: number;
  abandoned_carts: number;
  inventory_count: number;
  growth_percent: number;
}

interface DashboardResponse {
  stats: DashboardStats;
  recentProducts: VendorProduct[];
}

interface DashboardMetric {
  label: string;
  value: string;
  detail: string;
}

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, HlmButtonImports, HlmSkeletonImports],
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private readonly api = inject(TenantAdminService);
  private readonly tenantContext = inject(TenantContextService);

  readonly loading = signal(true);
  readonly error = signal('');
  readonly stats = signal<DashboardStats | null>(null);
  readonly recentProducts = signal<VendorProduct[]>([]);
  readonly filamentCreateUrl = this.tenantContext.getFilamentUrl(TENANT_FILAMENT_CREATE_PATHS.products);
  readonly metrics = computed<DashboardMetric[]>(() => {
    const stats = this.stats();
    if (!stats) return [];
    return [
      { label: 'Chiffre d’affaires', value: this.formatAmount(stats.revenue), detail: `Croissance de ${stats.growth_percent}%` },
      { label: 'Commandes', value: this.formatCount(stats.orders_count), detail: 'Commandes enregistrées' },
      { label: 'Produits', value: this.formatCount(stats.products_count), detail: `${this.formatCount(stats.inventory_count)} unités en stock` },
      { label: 'Clients', value: this.formatCount(stats.customers_count), detail: 'Clients de la boutique' },
      { label: 'Paniers actifs', value: this.formatCount(stats.abandoned_carts), detail: 'À relancer ou convertir' },
    ];
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.getDashboard<DashboardResponse>().subscribe({
      next: (response) => {
        this.stats.set(response.stats);
        this.recentProducts.set(response.recentProducts ?? []);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger le tableau de bord. Vérifiez la session et la boutique active.');
        this.loading.set(false);
      },
    });
  }

  private formatAmount(value: number | string): string {
    const amount = Number(value);
    return Number.isFinite(amount) ? amount.toLocaleString('fr-FR', { maximumFractionDigits: 2 }) : '0';
  }

  private formatCount(value: number): string {
    return Number(value ?? 0).toLocaleString('fr-FR');
  }
}
