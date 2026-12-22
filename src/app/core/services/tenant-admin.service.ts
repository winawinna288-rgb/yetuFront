import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Tenant } from '../models/tenant';
import { TenantContextService } from './tenant-context';

export interface TenantSettings extends Pick<Tenant, 'id' | 'raison_sociale' | 'slug' | 'email' | 'telephone' | 'url' | 'is_active'> {
  description?: string | null;
  logo_url?: string | null;
  facebook_url?: string | null;
  instagram_url?: string | null;
  twitter_url?: string | null;
  youtube_url?: string | null;
  tiktok_url?: string | null;
}

export interface VendorOrder {
  id: string;
  numero_commande: string;
  client: string;
  client_email?: string;
  total: number;
  statut: string;
  date_commande: string;
}

export type VendorOrderStatus = 'en_attente' | 'en_cours' | 'termine' | 'annule' | 'rejete';

export interface VendorProduct {
  id: string;
  nom: string;
  slug: string;
  prix: number | string;
  stock: number;
  statut: string;
  image: string;
  reference?: string | null;
  brand_id?: string;
  prix_promotion?: number | string | null;
  short_description?: string | null;
  description_longue?: string | null;
  sku?: string | null;
  prix_ht?: number | string;
  prix_ttc?: number | string;
  categories?: string[];
}

export interface VendorProductCategory { id: string; nom: string; }
export interface VendorBrand { id: string; name: string; }
export interface VendorProductPayload {
  nom: string; slug: string; reference?: string; short_description?: string; description_longue?: string;
  brand_id: string; categories: string[]; prix_ht: number; prix_ttc: number; prix_promotion?: number | null;
  quantite_stock: number; seuil_alerte?: number | null; sku?: string; statut: 'brouillon' | 'publie' | 'out_of_stock' | 'discontinued';
}

export interface TenantPaginator<T> {
  data: T[];
  current_page: number;
  last_page: number;
  total: number;
}

export interface TenantResourceField { name: string; label: string; type: string; required: boolean; options?: string[]; }
export interface TenantResourceRow { id: string; [key: string]: unknown; }
export interface TenantResourceData { resource: string; fields: TenantResourceField[]; rows: TenantPaginator<TenantResourceRow>; }

export interface TenantVisitorAnalytics {
  activeVisitors: number;
  totalVisitors: number;
  totalPageViews: number;
  todayVisitors: number;
  topPages: Array<{ url: string; views: number | string }>;
  visitsByDay: Array<{ date: string; count: number | string }>;
}

export type TenantSettingsUpdate = Pick<TenantSettings, 'raison_sociale' | 'email'> & Partial<Pick<
  TenantSettings,
  'description' | 'telephone' | 'facebook_url' | 'instagram_url' | 'twitter_url' | 'youtube_url' | 'tiktok_url'
>>;

@Injectable({ providedIn: 'root' })
export class TenantAdminService {
  private readonly http = inject(HttpClient);
  private readonly tenantContext = inject(TenantContextService);

  private get apiUrl(): string {
    const tenantSlug = this.tenantContext.detectSubdomain() || this.tenantContext.activeTenantSlug();
    return tenantSlug
      ? `${this.tenantContext.getBackendBaseUrl(tenantSlug)}/api/v1`
      : environment.apiUrl;
  }

  checkAccess(): Observable<{ authorized: true; tenant: { id: string; slug: string } }> {
    return this.http.get<{ authorized: true; tenant: { id: string; slug: string } }>(`${this.apiUrl}/vendor/access`);
  }

  getDashboard<T = unknown>(): Observable<T> {
    return this.http.get<T>(`${this.apiUrl}/vendor/dashboard`);
  }

  getSettings(): Observable<{ tenant: TenantSettings }> {
    return this.http.get<{ tenant: TenantSettings }>(`${this.apiUrl}/vendor/settings`);
  }

  updateSettings(payload: TenantSettingsUpdate): Observable<{ success: string }> {
    return this.http.put<{ success: string }>(`${this.apiUrl}/vendor/settings`, payload);
  }

  getProducts(page = 1, filters: { q?: string; status?: string; stock?: string; sort?: string; direction?: string } = {}): Observable<{ products: TenantPaginator<VendorProduct>; recentProducts: VendorProduct[]; categories: VendorProductCategory[]; brands: VendorBrand[] }> {
    let params = new HttpParams().set('page', page);
    for (const [key, value] of Object.entries(filters)) {
      if (value && value !== 'all') params = params.set(key, value);
    }
    return this.http.get<{ products: TenantPaginator<VendorProduct>; recentProducts: VendorProduct[]; categories: VendorProductCategory[]; brands: VendorBrand[] }>(`${this.apiUrl}/vendor/products`, { params });
  }

  getProduct(id: string): Observable<{ product: VendorProduct }> {
    return this.http.get<{ product: VendorProduct }>(`${this.apiUrl}/vendor/products/${encodeURIComponent(id)}`);
  }

  createProduct(payload: VendorProductPayload): Observable<{ product: VendorProduct }> {
    return this.http.post<{ product: VendorProduct }>(`${this.apiUrl}/vendor/products`, payload);
  }

  updateProduct(id: string, payload: VendorProductPayload): Observable<{ product: VendorProduct }> {
    return this.http.put<{ product: VendorProduct }>(`${this.apiUrl}/vendor/products/${encodeURIComponent(id)}`, payload);
  }

  deleteProduct(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/vendor/products/${encodeURIComponent(id)}`);
  }

  getResource(resource: string, page = 1, filters: { q?: string; sort?: string; direction?: string } = {}): Observable<TenantResourceData> {
    let params = new HttpParams().set('page', page);
    for (const [key, value] of Object.entries(filters)) {
      if (value) params = params.set(key, value);
    }
    return this.http.get<TenantResourceData>(`${this.apiUrl}/vendor/resources/${encodeURIComponent(resource)}`, { params });
  }

  createResourceRecord(resource: string, payload: Record<string, unknown>): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/vendor/resources/${encodeURIComponent(resource)}`, payload);
  }

  updateResourceRecord(resource: string, id: string, payload: Record<string, unknown>): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.apiUrl}/vendor/resources/${encodeURIComponent(resource)}/${encodeURIComponent(id)}`, payload);
  }

  deleteResourceRecord(resource: string, id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/vendor/resources/${encodeURIComponent(resource)}/${encodeURIComponent(id)}`);
  }

  getOrders(page = 1, filters: { q?: string; statut?: string; sort?: string; direction?: string } = {}): Observable<{ commandes: TenantPaginator<VendorOrder> }> {
    let params = new HttpParams().set('page', page);
    for (const [key, value] of Object.entries(filters)) {
      if (value && value !== 'all') params = params.set(key, value);
    }
    return this.http.get<{ commandes: TenantPaginator<VendorOrder> }>(`${this.apiUrl}/vendor/orders`, { params });
  }

  updateOrderStatus(id: string, statut: VendorOrderStatus): Observable<{ message: string; statut: VendorOrderStatus }> {
    return this.http.patch<{ message: string; statut: VendorOrderStatus }>(`${this.apiUrl}/vendor/orders/${encodeURIComponent(id)}`, { statut });
  }

  getStatistics<T = unknown>(): Observable<T> {
    return this.http.get<T>(`${this.apiUrl}/vendor/statistics`);
  }

  getRecentActivities<T = unknown>(): Observable<T> {
    return this.http.get<T>(`${this.apiUrl}/vendor/analytics/events/recent`);
  }

  getVisitorAnalytics(): Observable<TenantVisitorAnalytics> {
    return this.http.get<TenantVisitorAnalytics>(`${this.apiUrl}/vendor/analytics`);
  }

  getTheme<T = unknown>(): Observable<T> {
    return this.http.get<T>(`${this.apiUrl}/vendor/theme`);
  }

  updateTheme(payload: { accent_color: string; neutral_color: string }): Observable<{ success: boolean; theme: unknown }> {
    return this.http.post<{ success: boolean; theme: unknown }>(`${this.apiUrl}/vendor/theme`, payload);
  }
}
