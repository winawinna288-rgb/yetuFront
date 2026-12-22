import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Component, computed, inject, signal } from '@angular/core';
import { TenantAdminService, VendorOrder, VendorOrderStatus } from '../../../core/services/tenant-admin.service';
import { TenantContextService } from '../../../core/services/tenant-context';
import { TENANT_FILAMENT_CREATE_PATHS } from '../../../core/services/tenant-filament-routes';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmTableImports } from '@spartan-ng/helm/table';

type OrderColumnKey = 'numero_commande' | 'client' | 'date_commande' | 'statut' | 'total';
type OrderStatusFilter = 'all' | VendorOrderStatus;

interface OrderTableColumn {
  key: OrderColumnKey;
  label: string;
}

@Component({
  imports: [DatePipe, DecimalPipe, FormsModule, HlmButtonImports, HlmDropdownMenuImports, HlmInputImports, HlmSelectImports, HlmSkeletonImports, HlmSpinnerImports, HlmTableImports],
  selector: 'app-order-admin',
  styleUrl: './order-admin.css',
  templateUrl: './order-admin.html',
})
export class OrderAdmin {
  private readonly tenantAdmin = inject(TenantAdminService);
  private readonly tenantContext = inject(TenantContextService);
  private loadSequence = 0;
  readonly filamentCreateUrl = this.tenantContext.getFilamentUrl(TENANT_FILAMENT_CREATE_PATHS.orders);
  readonly orders = signal<VendorOrder[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly statusError = signal('');
  readonly updatingOrderId = signal<string | null>(null);
  readonly page = signal(1);
  readonly lastPage = signal(1);
  readonly totalOrders = signal(0);
  readonly searchTerm = signal('');
  readonly statusFilter = signal<OrderStatusFilter>('all');
  readonly sortKey = signal<OrderColumnKey>('date_commande');
  readonly sortDirection = signal<'asc' | 'desc'>('desc');
  readonly selectedOrderIds = signal<Set<string>>(new Set());
  readonly visibleColumns = signal<Set<OrderColumnKey>>(new Set(['numero_commande', 'client', 'date_commande', 'statut', 'total']));

  readonly tableColumns: readonly OrderTableColumn[] = [
    { key: 'numero_commande', label: 'Référence' },
    { key: 'client', label: 'Client' },
    { key: 'date_commande', label: 'Date' },
    { key: 'statut', label: 'Statut' },
    { key: 'total', label: 'Total' },
  ];

  readonly filteredOrders = computed(() => {
    const query = this.searchTerm().trim().toLocaleLowerCase();
    const status = this.statusFilter();
    const sortKey = this.sortKey();
    const direction = this.sortDirection() === 'asc' ? 1 : -1;
    return this.orders()
      .filter((order) => (!query || [order.numero_commande, order.client, order.client_email].some((value) => String(value ?? '').toLocaleLowerCase().includes(query)))
        && (status === 'all' || order.statut === status))
      .sort((first, second) => direction * this.compareOrders(first, second, sortKey));
  });

  readonly allFilteredOrdersSelected = computed(() => {
    const rows = this.filteredOrders();
    return rows.length > 0 && rows.every((order) => this.selectedOrderIds().has(order.id));
  });

  constructor() {
    this.loadOrders();
  }

  loadOrders(page = this.page()): void {
    const loadSequence = ++this.loadSequence;
    this.loading.set(true);
    this.error.set('');
    this.selectedOrderIds.set(new Set());
    this.tenantAdmin.getOrders(page, {
      q: this.searchTerm().trim(),
      statut: this.statusFilter(),
      sort: this.orderSortParam(),
      direction: this.sortDirection(),
    }).subscribe({
      next: ({ commandes }) => {
        if (loadSequence !== this.loadSequence) return;
        this.orders.set(commandes.data ?? []);
        this.page.set(commandes.current_page ?? page);
        this.lastPage.set(commandes.last_page ?? 1);
        this.totalOrders.set(commandes.total ?? 0);
        this.loading.set(false);
      },
      error: () => {
        if (loadSequence !== this.loadSequence) return;
        this.error.set('Impossible de charger les commandes de la boutique.');
        this.loading.set(false);
      },
    });
  }

  setSearchTerm(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
    this.loadOrders(1);
  }

  setStatusFilter(value: unknown): void {
    this.statusFilter.set(String(value) as OrderStatusFilter);
    this.loadOrders(1);
  }

  sortBy(key: OrderColumnKey): void {
    if (this.sortKey() === key) this.sortDirection.update((direction) => direction === 'asc' ? 'desc' : 'asc');
    else {
      this.sortKey.set(key);
      this.sortDirection.set('asc');
    }
    this.loadOrders(1);
  }

  sortIndicator(key: OrderColumnKey): string {
    return this.sortKey() !== key ? '' : this.sortDirection() === 'asc' ? '↑' : '↓';
  }

  isColumnVisible(key: OrderColumnKey): boolean { return this.visibleColumns().has(key); }

  toggleColumn(key: OrderColumnKey): void {
    const next = new Set(this.visibleColumns());
    if (next.has(key) && next.size === 1) return;
    if (next.has(key)) next.delete(key);
    else next.add(key);
    this.visibleColumns.set(next);
  }

  toggleOrderSelection(id: string): void {
    const next = new Set(this.selectedOrderIds());
    if (next.has(id)) next.delete(id);
    else next.add(id);
    this.selectedOrderIds.set(next);
  }

  toggleFilteredSelection(): void {
    const next = new Set(this.selectedOrderIds());
    const rows = this.filteredOrders();
    if (this.allFilteredOrdersSelected()) rows.forEach((order) => next.delete(order.id));
    else rows.forEach((order) => next.add(order.id));
    this.selectedOrderIds.set(next);
  }

  isOrderSelected(id: string): boolean { return this.selectedOrderIds().has(id); }

  formatStatus(status: string): string {
    const labels: Record<string, string> = {
      en_attente: 'En attente', en_cours: 'En cours', termine: 'Terminée', annule: 'Annulée', rejete: 'Rejetée', payee: 'Payée',
    };
    return labels[status] ?? status.replaceAll('_', ' ');
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.lastPage()) this.loadOrders(page);
  }

  private orderSortParam(): string {
    return ({ numero_commande: 'reference', client: 'client', date_commande: 'date', statut: 'status', total: 'total' } as const)[this.sortKey()];
  }

  private compareOrders(first: VendorOrder, second: VendorOrder, key: OrderColumnKey): number {
    if (key === 'total') return Number(first.total) - Number(second.total);
    if (key === 'date_commande') return new Date(first.date_commande).getTime() - new Date(second.date_commande).getTime();
    const firstValue = String(first[key] ?? '').toLocaleLowerCase();
    const secondValue = String(second[key] ?? '').toLocaleLowerCase();
    return firstValue.localeCompare(secondValue);
  }

  updateStatus(order: VendorOrder, status: VendorOrderStatus): void {
    this.statusError.set('');
    this.updatingOrderId.set(order.id);
    this.tenantAdmin.updateOrderStatus(order.id, status).subscribe({
      next: () => {
        this.orders.update((orders) => orders.map((item) => item.id === order.id ? { ...item, statut: status } : item));
        this.updatingOrderId.set(null);
      },
      error: () => {
        this.statusError.set(`Le statut de la commande ${order.numero_commande} n’a pas pu être mis à jour.`);
        this.updatingOrderId.set(null);
      },
    });
  }

  changeStatus(order: VendorOrder, status: unknown): void {
    this.updateStatus(order, String(status) as VendorOrderStatus);
  }
}
