import { Component, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { TenantAdminService, TenantResourceData, TenantResourceField, TenantResourceRow } from '../../../core/services/tenant-admin.service';
import { TenantContextService } from '../../../core/services/tenant-context';
import { getTenantFilamentCreatePath } from '../../../core/services/tenant-filament-routes';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmTextareaImports } from '@spartan-ng/helm/textarea';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmAlertDialog, HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmTableImports } from '@spartan-ng/helm/table';

const RESOURCE_TITLES: Record<string, string> = {
  addresses: 'Adresses', reviews: 'Avis clients', 'abandoned-carts': 'Paniers abandonnés', campaigns: 'Campagnes marketing', brands: 'Marques',
  'blog-categories': 'Catégories du blog', inventories: 'Inventaires', warehouses: 'Entrepôts', 'purchase-orders': "Commandes d'achat",
  payments: 'Paiements', refunds: 'Remboursements',
  'post-category-links': 'Liaisons des catégories', clients: 'Clients', suppliers: 'Fournisseurs', wishlists: 'Listes de souhaits',
  'comment-reports': 'Signalements de commentaires', comments: 'Commentaires', currencies: 'Devises', coupons: 'Coupons',
  'promotion-clients': 'Promotions clients', 'comment-mentions': 'Mentions de commentaires', 'wishlist-items': 'Articles souhaités',
  media: 'Médias', contacts: 'Contacts', 'loyalty-programs': 'Programmes de fidélité', 'comment-likes': 'J’aime des commentaires',
  'return-lines': 'Lignes de retours', 'stock-movements': 'Mouvements de stock', deliveries: 'Livraisons', variants: 'Variantes', posts: 'Articles',
  'order-lines': 'Lignes de commandes', 'product-suppliers': 'Produits fournisseurs', 'product-categories': 'Catégories produits', returns: 'Retours',
  promotions: 'Promotions', 'cart-reminders': 'Relances paniers', 'purchase-lines': "Lignes d'achat", carts: 'Paniers',
  'cart-promotions': 'Promotions paniers', 'cart-rules': 'Règles de paniers', taxes: 'Taxes', tags: 'Tags',
  'loyalty-transactions': 'Transactions fidélité', 'cart-items': 'Articles des paniers', 'product-promotions': 'Promotions produits',
};

@Component({
  selector: 'app-tenant-resource-admin',
  imports: [FormsModule, HlmButtonImports, HlmDropdownMenuImports, HlmInputImports, HlmLabelImports, HlmTextareaImports, HlmSelectImports, HlmAlertDialogImports, HlmSkeletonImports, HlmSpinnerImports, HlmTableImports],
  templateUrl: './resource-admin.html',
})
export class TenantResourceAdmin {
  private readonly api = inject(TenantAdminService);
  private readonly tenantContext = inject(TenantContextService);
  private readonly route = inject(ActivatedRoute);
  private loadSequence = 0;
  readonly resource = signal('');
  readonly title = signal('Gestion de la boutique');
  readonly fields = signal<TenantResourceField[]>([]);
  readonly rows = signal<TenantResourceRow[]>([]);
  readonly page = signal(1);
  readonly lastPage = signal(1);
  readonly totalRows = signal(0);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly success = signal('');
  readonly formOpen = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly pendingDelete = signal<TenantResourceRow | null>(null);
  readonly deleting = signal(false);
  readonly searchTerm = signal('');
  readonly sortKey = signal('');
  readonly sortDirection = signal<'asc' | 'desc'>('desc');
  readonly selectedRowIds = signal<Set<string>>(new Set());
  readonly visibleColumns = signal<Set<string>>(new Set());
  form: Record<string, unknown> = {};

  readonly displayedRows = computed(() => {
    const query = this.searchTerm().trim().toLocaleLowerCase();
    const sortKey = this.sortKey();
    const direction = this.sortDirection() === 'asc' ? 1 : -1;
    return this.rows()
      .filter((row) => !query || this.fields().some((field) => this.display(row[field.name]).toLocaleLowerCase().includes(query)))
      .sort((first, second) => {
        if (!sortKey) return 0;
        const firstValue = first[sortKey];
        const secondValue = second[sortKey];
        if (typeof firstValue === 'number' && typeof secondValue === 'number') return direction * (firstValue - secondValue);
        return direction * this.display(firstValue).localeCompare(this.display(secondValue), undefined, { numeric: true, sensitivity: 'base' });
      });
  });

  readonly allDisplayedRowsSelected = computed(() => {
    const currentRows = this.displayedRows();
    return currentRows.length > 0 && currentRows.every((row) => this.selectedRowIds().has(row.id));
  });

  constructor() {
    this.route.paramMap.subscribe((params) => {
      const key = params.get('resource') ?? '';
      this.resource.set(key);
      this.title.set(RESOURCE_TITLES[key] ?? 'Gestion de la boutique');
      this.formOpen.set(false);
      this.editingId.set(null);
      this.searchTerm.set('');
      this.sortKey.set('');
      this.selectedRowIds.set(new Set());
      this.visibleColumns.set(new Set());
      this.load();
    });
  }

  load(page = this.page()): void {
    const loadSequence = ++this.loadSequence;
    this.loading.set(true);
    this.error.set('');
    this.api.getResource(this.resource(), page, {
      q: this.searchTerm().trim(),
      sort: this.sortKey(),
      direction: this.sortDirection(),
    }).subscribe({
      next: (result: TenantResourceData) => {
        if (loadSequence !== this.loadSequence) return;
        this.fields.set(result.fields);
        this.rows.set(result.rows.data);
        this.page.set(result.rows.current_page);
        this.lastPage.set(result.rows.last_page);
        this.totalRows.set(result.rows.total);
        if (!this.sortKey() && result.fields.length) this.sortKey.set(result.fields[0].name);
        if (!this.visibleColumns().size) this.visibleColumns.set(new Set(result.fields.map((field) => field.name)));
        this.selectedRowIds.set(new Set());
        this.loading.set(false);
      },
      error: (error) => {
        if (loadSequence !== this.loadSequence) return;
        this.error.set(this.describeError(error, 'Impossible de charger cette rubrique tenant.'));
        this.loading.set(false);
      },
    });
  }

  edit(row: TenantResourceRow): void {
    this.editingId.set(row.id);
    this.form = Object.fromEntries(this.fields().map((field) => [field.name, this.formValue(row[field.name], field)]));
    this.error.set('');
    this.formOpen.set(true);
  }

  cancel(): void { this.formOpen.set(false); this.editingId.set(null); }

  save(): void {
    const id = this.editingId();
    if (!id) {
      this.error.set('La création de cet élément se fait dans le panneau Filament.');
      return;
    }
    this.saving.set(true);
    this.error.set('');
    const payload = this.payload();
    this.api.updateResourceRecord(this.resource(), id, payload).subscribe({
      next: ({ message }) => { this.success.set(message); this.formOpen.set(false); this.saving.set(false); this.load(); },
      error: (error) => { this.error.set(this.describeError(error, 'Enregistrement impossible. Vérifiez les champs.')); this.saving.set(false); },
    });
  }

  askDelete(row: TenantResourceRow): void { this.pendingDelete.set(row); }

  confirmDelete(dialog: HlmAlertDialog): void {
    const row = this.pendingDelete();
    if (!row) return;
    this.deleting.set(true);
    this.api.deleteResourceRecord(this.resource(), row.id).subscribe({
      next: ({ message }) => {
        this.success.set(message);
        this.pendingDelete.set(null);
        this.deleting.set(false);
        dialog.close();
        this.load();
      },
      error: (error) => {
        this.error.set(this.describeError(error, 'La suppression a échoué.'));
        this.deleting.set(false);
      },
    });
  }

  changePage(page: number): void { if (page >= 1 && page <= this.lastPage()) this.load(page); }
  setSearchTerm(event: Event): void { this.searchTerm.set((event.target as HTMLInputElement).value); this.load(1); }
  sortBy(fieldName: string): void {
    if (this.sortKey() === fieldName) this.sortDirection.update((direction) => direction === 'asc' ? 'desc' : 'asc');
    else { this.sortKey.set(fieldName); this.sortDirection.set('asc'); }
    this.load(1);
  }
  sortIndicator(fieldName: string): string { return this.sortKey() !== fieldName ? '' : this.sortDirection() === 'asc' ? '↑' : '↓'; }
  isColumnVisible(fieldName: string): boolean { return this.visibleColumns().has(fieldName); }
  toggleColumn(fieldName: string): void {
    const next = new Set(this.visibleColumns());
    if (next.has(fieldName) && next.size === 1) return;
    if (next.has(fieldName)) next.delete(fieldName); else next.add(fieldName);
    this.visibleColumns.set(next);
  }
  toggleRowSelection(id: string): void {
    const next = new Set(this.selectedRowIds());
    if (next.has(id)) next.delete(id); else next.add(id);
    this.selectedRowIds.set(next);
  }
  toggleDisplayedSelection(): void {
    const next = new Set(this.selectedRowIds());
    const currentRows = this.displayedRows();
    if (this.allDisplayedRowsSelected()) currentRows.forEach((row) => next.delete(row.id));
    else currentRows.forEach((row) => next.add(row.id));
    this.selectedRowIds.set(next);
  }
  isRowSelected(id: string): boolean { return this.selectedRowIds().has(id); }
  filamentCreateUrl(): string | null {
    const path = getTenantFilamentCreatePath(this.resource());
    return path ? this.tenantContext.getFilamentUrl(path) : null;
  }
  setField(field: TenantResourceField, value: unknown): void {
    this.form[field.name] = field.type === 'boolean' ? value === 'true' : (value ?? '');
  }
  selectValue(field: TenantResourceField): string { return String(this.form[field.name] ?? ''); }
  isBoolean(field: TenantResourceField): boolean { return field.type === 'boolean'; }
  isLongText(field: TenantResourceField): boolean { return ['text', 'json'].includes(field.type); }
  inputType(field: TenantResourceField): string {
    if (field.type === 'number' || field.type === 'integer') return 'number';
    if (field.type === 'date') return 'datetime-local';
    if (field.type === 'email') return 'email';
    return 'text';
  }
  display(value: unknown): string {
    if (value === null || value === undefined || value === '') return '—';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  }

  private formValue(value: unknown, field: TenantResourceField): unknown {
    if (value === null || value === undefined) return field.type === 'boolean' ? false : '';
    if (field.type === 'json' && typeof value === 'object') return JSON.stringify(value, null, 2);
    if (field.type === 'date' && typeof value === 'string') return value.slice(0, 16);
    return value;
  }

  private payload(): Record<string, unknown> {
    return Object.fromEntries(this.fields().map((field) => {
      const value = this.form[field.name];
      if (field.type === 'json' && typeof value === 'string' && value.trim()) {
        try { return [field.name, JSON.parse(value)]; } catch { return [field.name, value]; }
      }
      return [field.name, value === '' ? null : value];
    }));
  }

  private describeError(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) return 'API Laravel inaccessible. Vérifiez que le serveur tourne et que son adresse correspond au tenant.';
      if (error.status === 401) return 'Session expirée ou absente. Reconnectez-vous au tenant.';
      if (error.status === 403) return 'Votre compte n’a pas les droits vendeur pour cette rubrique.';
      return error.error?.message || fallback;
    }
    return fallback;
  }
}
