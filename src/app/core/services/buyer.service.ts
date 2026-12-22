import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TenantContextService } from './tenant-context';

export interface ApiPaginator<T> {
  data: T[];
  current_page: number;
  last_page: number;
  total: number;
}

export interface BuyerOrder {
  id: string;
  numero_commande?: string;
  statut: string;
  total: number | string;
  created_at?: string;
  lignes_count?: number;
  lignes?: Array<{ id: string; quantite: number; produit?: { nom?: string } }>;
}

export interface BuyerAddress {
  id: string;
  rue: string;
  complement?: string | null;
  code_postal: string;
  ville: string;
  pays: string;
  telephone?: string | null;
  type: string;
  est_defaut?: boolean;
}

export interface BuyerReturn {
  id: string;
  statut: string;
  motif?: string;
  date_demande?: string;
  commande?: BuyerOrder;
}

export interface BuyerWishlistProduct {
  id: string;
  slug: string;
  nom?: string;
  prix_actuel?: number | string;
  image_principale?: string | null;
  image_thumb?: string | null;
  images?: string[];
}

export interface BuyerWishlistItem {
  id: string;
  quantite: number;
  note?: string | null;
  produit: BuyerWishlistProduct;
}

export interface BuyerWishlist {
  id: string;
  nom: string;
  est_publique?: boolean;
  items_count?: number;
}

export interface BuyerLoyaltyTransaction {
  id: string;
  type: string;
  points: number;
  raison?: string | null;
  date_transaction?: string;
}

export interface BuyerLoyaltyAccount {
  id: string;
  points: number;
  points_cumules?: number;
  niveau?: string;
  niveau_libelle?: string;
  prochain_seuil?: { niveau?: string; libelle?: string; points_requis?: number; points_manquants?: number } | null;
  transactions?: BuyerLoyaltyTransaction[];
}

export interface BuyerAddressPayload {
  rue: string;
  complement?: string | null;
  code_postal: string;
  ville: string;
  pays: string;
  telephone?: string | null;
  type: 'facturation' | 'livraison';
  est_defaut?: boolean;
}

export interface BuyerDashboard {
  stats: Record<string, number | string>;
  recentOrders: BuyerOrder[];
  advancedStats?: Record<string, number>;
  wishlist?: BuyerWishlist | null;
  loyalty?: BuyerLoyaltyAccount | null;
}

@Injectable({ providedIn: 'root' })
export class BuyerService {
  private readonly http = inject(HttpClient);
  private readonly tenantContext = inject(TenantContextService);

  private get apiUrl(): string {
    const slug = this.tenantContext.detectSubdomain() || this.tenantContext.activeTenantSlug();
    return slug ? `${this.tenantContext.getBackendBaseUrl(slug)}/api/v1` : environment.apiUrl;
  }

  checkAccess(): Observable<{ authorized: true }> {
    return this.http.get<{ authorized: true }>(`${this.apiUrl}/account/access`);
  }

  getDashboard(): Observable<BuyerDashboard> {
    return this.http.get<BuyerDashboard>(`${this.apiUrl}/account/dashboard`);
  }

  getOrders(page = 1): Observable<{ orders: ApiPaginator<BuyerOrder> }> {
    return this.http.get<{ orders: ApiPaginator<BuyerOrder> }>(`${this.apiUrl}/orders?page=${page}`);
  }

  getOrder(id: string): Observable<{ order: BuyerOrder }> {
    return this.http.get<{ order: BuyerOrder }>(`${this.apiUrl}/orders/${encodeURIComponent(id)}`);
  }

  cancelOrder(id: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/orders/${encodeURIComponent(id)}/cancel`, {});
  }

  getAddresses(): Observable<{ addresses: BuyerAddress[] }> {
    return this.http.get<{ addresses: BuyerAddress[] }>(`${this.apiUrl}/addresses`);
  }

  getAddress(id: string): Observable<{ address: BuyerAddress }> {
    return this.http.get<{ address: BuyerAddress }>(`${this.apiUrl}/addresses/${encodeURIComponent(id)}`);
  }

  createAddress(payload: BuyerAddressPayload): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/addresses`, payload);
  }

  updateAddress(id: string, payload: BuyerAddressPayload): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.apiUrl}/addresses/${encodeURIComponent(id)}`, payload);
  }

  deleteAddress(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/addresses/${encodeURIComponent(id)}`);
  }

  setDefaultAddress(id: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/addresses/${encodeURIComponent(id)}/default`, {});
  }

  getReturns(page = 1): Observable<{ returns: ApiPaginator<BuyerReturn> }> {
    return this.http.get<{ returns: ApiPaginator<BuyerReturn> }>(`${this.apiUrl}/return?page=${page}`);
  }

  getWishlist(): Observable<{ wishlist: BuyerWishlist; items: BuyerWishlistItem[] }> {
    return this.http.get<{ wishlist: BuyerWishlist; items: BuyerWishlistItem[] }>(`${this.apiUrl}/wishlist`);
  }

  removeWishlistProduct(productId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/wishlist/remove/${encodeURIComponent(productId)}`);
  }

  getLoyaltyAccount(): Observable<{ compte: BuyerLoyaltyAccount }> {
    return this.http.get<{ compte: BuyerLoyaltyAccount }>(`${this.apiUrl}/loyalty`);
  }

  getReturn(id: string): Observable<{ return: BuyerReturn }> {
    return this.http.get<{ return: BuyerReturn }>(`${this.apiUrl}/return/${encodeURIComponent(id)}`);
  }

  getReturnRequest(orderId: string): Observable<{ commande: BuyerOrder }> {
    return this.http.get<{ commande: BuyerOrder }>(`${this.apiUrl}/return/${encodeURIComponent(orderId)}/request`);
  }

  createReturn(payload: {
    commande_id: string;
    motif: string;
    lignes: Array<{ ligne_commande_id: string; quantite: number; etat: 'conforme' | 'defectueux' | 'endommage' | 'incomplet' }>;
  }): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/return`, payload);
  }
}
