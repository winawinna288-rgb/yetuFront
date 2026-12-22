import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { TenantAdminService, VendorProduct } from '../../../core/services/tenant-admin.service';
import { TenantContextService } from '../../../core/services/tenant-context';
import { TENANT_FILAMENT_CREATE_PATHS } from '../../../core/services/tenant-filament-routes';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmAlertDialog, HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmTableImports } from '@spartan-ng/helm/table';

type ProductColumnKey = 'nom' | 'reference' | 'slug' | 'prix' | 'stock' | 'statut';
type ProductStatusFilter = 'all' | 'brouillon' | 'publie' | 'out_of_stock' | 'discontinued';
type ProductStockFilter = 'all' | 'available' | 'low' | 'empty';

interface ProductTableColumn {
  key: ProductColumnKey;
  label: string;
}

@Component({
  selector: 'app-products-admin',
  imports: [CurrencyPipe, HlmButtonImports, HlmDropdownMenuImports, HlmInputImports, HlmSelectImports, HlmAlertDialogImports, HlmSkeletonImports, HlmSpinnerImports, HlmTableImports],
  templateUrl: './products-admin.html',
})
export class ProductsAdmin {
  private readonly api = inject(TenantAdminService);
  private readonly tenantContext = inject(TenantContextService);
  private loadSequence = 0;
  readonly products = signal<VendorProduct[]>([]);
  readonly page = signal(1);
  readonly lastPage = signal(1);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly pendingDelete = signal<VendorProduct | null>(null);
  readonly deleting = signal(false);
  readonly searchTerm = signal('');
  readonly statusFilter = signal<ProductStatusFilter>('all');
  readonly stockFilter = signal<ProductStockFilter>('all');
  readonly sortKey = signal<ProductColumnKey>('nom');
  readonly sortDirection = signal<'asc' | 'desc'>('asc');
  readonly selectedProductIds = signal<Set<string>>(new Set());
  readonly visibleColumns = signal<Set<ProductColumnKey>>(new Set(['nom', 'reference', 'prix', 'stock', 'statut']));

  readonly tableColumns: readonly ProductTableColumn[] = [
    { key: 'nom', label: 'Produit' },
    { key: 'reference', label: 'Référence' },
    { key: 'slug', label: 'Slug' },
    { key: 'prix', label: 'Prix' },
    { key: 'stock', label: 'Stock' },
    { key: 'statut', label: 'Statut' },
  ];

  readonly filteredProducts = computed(() => {
    const query = this.searchTerm().trim().toLocaleLowerCase();
    const status = this.statusFilter();
    const stock = this.stockFilter();
    const sortKey = this.sortKey();
    const direction = this.sortDirection() === 'asc' ? 1 : -1;

    return this.products()
      .filter((product) => {
        const matchesQuery = !query || [product.nom, product.slug, product.reference, product.sku]
          .some((value) => String(value ?? '').toLocaleLowerCase().includes(query));
        const matchesStatus = status === 'all' || product.statut === status;
        const matchesStock = stock === 'all'
          || (stock === 'available' && product.stock > 5)
          || (stock === 'low' && product.stock > 0 && product.stock <= 5)
          || (stock === 'empty' && product.stock <= 0);
        return matchesQuery && matchesStatus && matchesStock;
      })
      .sort((first, second) => direction * this.compareProducts(first, second, sortKey));
  });

  readonly allFilteredProductsSelected = computed(() => {
    const rows = this.filteredProducts();
    return rows.length > 0 && rows.every((product) => this.selectedProductIds().has(product.id));
  });

  readonly filamentCreateUrl = this.tenantContext.getFilamentUrl(TENANT_FILAMENT_CREATE_PATHS.products);

  constructor() {
    this.load();
  }

  load(page = this.page()): void {
    const loadSequence = ++this.loadSequence;
    this.loading.set(true);
    this.error.set('');
    this.selectedProductIds.set(new Set());
    this.api.getProducts(page, {
      q: this.searchTerm().trim(),
      status: this.statusFilter(),
      stock: this.stockFilter(),
      sort: this.sortKey(),
      direction: this.sortDirection(),
    }).subscribe({
      next: ({ products }) => {
        if (loadSequence !== this.loadSequence) return;
        this.products.set(products.data);
        this.page.set(products.current_page);
        this.lastPage.set(products.last_page);
        this.loading.set(false);
      },
      error: () => {
        if (loadSequence !== this.loadSequence) return;
        this.error.set('Impossible de charger les produits.');
        this.loading.set(false);
      },
    });
  }

  filamentEditUrl(productId: string): string {
    return this.tenantContext.getFilamentUrl(`/vendeur/products/produits/${encodeURIComponent(productId)}/edit`);
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.lastPage()) this.load(page);
  }

  setSearchTerm(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
    this.load(1);
  }

  setStatusFilter(value: unknown): void {
    this.statusFilter.set(String(value) as ProductStatusFilter);
    this.load(1);
  }

  setStockFilter(value: unknown): void {
    this.stockFilter.set(String(value) as ProductStockFilter);
    this.load(1);
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.statusFilter.set('all');
    this.stockFilter.set('all');
    this.load(1);
  }

  sortBy(key: ProductColumnKey): void {
    if (this.sortKey() === key) {
      this.sortDirection.update((direction) => direction === 'asc' ? 'desc' : 'asc');
      this.load(1);
      return;
    }
    this.sortKey.set(key);
    this.sortDirection.set('asc');
    this.load(1);
  }

  sortIndicator(key: ProductColumnKey): string {
    if (this.sortKey() !== key) return '';
    return this.sortDirection() === 'asc' ? '↑' : '↓';
  }

  isColumnVisible(key: ProductColumnKey): boolean {
    return this.visibleColumns().has(key);
  }

  toggleColumn(key: ProductColumnKey): void {
    const next = new Set(this.visibleColumns());
    if (next.has(key) && next.size === 1) return;
    if (next.has(key)) next.delete(key);
    else next.add(key);
    this.visibleColumns.set(next);
  }

  toggleProductSelection(id: string): void {
    const next = new Set(this.selectedProductIds());
    if (next.has(id)) next.delete(id);
    else next.add(id);
    this.selectedProductIds.set(next);
  }

  toggleFilteredSelection(): void {
    const next = new Set(this.selectedProductIds());
    const rows = this.filteredProducts();
    if (this.allFilteredProductsSelected()) {
      rows.forEach((product) => next.delete(product.id));
    } else {
      rows.forEach((product) => next.add(product.id));
    }
    this.selectedProductIds.set(next);
  }

  isProductSelected(id: string): boolean {
    return this.selectedProductIds().has(id);
  }

  formatStatus(status: string): string {
    const labels: Record<string, string> = {
      brouillon: 'Brouillon', publie: 'Publié', out_of_stock: 'Rupture', discontinued: 'Retiré',
    };
    return labels[status] ?? status;
  }

  private compareProducts(first: VendorProduct, second: VendorProduct, key: ProductColumnKey): number {
    const firstValue = key === 'prix' || key === 'stock'
      ? Number(key === 'prix' ? first.prix : first.stock) || 0
      : String(first[key] ?? '').toLocaleLowerCase();
    const secondValue = key === 'prix' || key === 'stock'
      ? Number(key === 'prix' ? second.prix : second.stock) || 0
      : String(second[key] ?? '').toLocaleLowerCase();
    return typeof firstValue === 'number' && typeof secondValue === 'number'
      ? firstValue - secondValue
      : String(firstValue).localeCompare(String(secondValue));
  }

  askDelete(product: VendorProduct): void {
    this.pendingDelete.set(product);
  }

  confirmDelete(dialog: HlmAlertDialog): void {
    const product = this.pendingDelete();
    if (!product) return;
    this.deleting.set(true);
    this.api.deleteProduct(product.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.pendingDelete.set(null);
        dialog.close();
        this.load();
      },
      error: () => {
        this.deleting.set(false);
        this.error.set('La suppression du produit a échoué.');
      },
    });
  }
}
