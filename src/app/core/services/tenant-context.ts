import { Injectable, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Tenant } from '../models/tenant';

@Injectable({
  providedIn: 'root'
})
export class TenantContextService {
  // Signal contenant le slug du tenant actif
  public activeTenantSlug = signal<string | null>(
    localStorage.getItem('active_tenant_slug')
  );

  // Signal contenant l'objet Tenant complet
  public activeTenant = signal<Tenant | null>(null);

  constructor() {
    const savedTenant = localStorage.getItem('active_tenant_data');
    if (savedTenant) {
      try {
        this.activeTenant.set(JSON.parse(savedTenant));
      } catch (e) {
        localStorage.removeItem('active_tenant_data');
      }
    }
  }

  setTenant(tenantOrSlug: Tenant | string): void {
    if (typeof tenantOrSlug === 'string') {
      localStorage.setItem('active_tenant_slug', tenantOrSlug);
      this.activeTenantSlug.set(tenantOrSlug);
    } else {
      localStorage.setItem('active_tenant_slug', tenantOrSlug.slug);
      localStorage.setItem('active_tenant_data', JSON.stringify(tenantOrSlug));
      this.activeTenantSlug.set(tenantOrSlug.slug);
      this.activeTenant.set(tenantOrSlug);
    }
  }

  clearTenant(): void {
    localStorage.removeItem('active_tenant_slug');
    localStorage.removeItem('active_tenant_data');
    this.activeTenantSlug.set(null);
    this.activeTenant.set(null);
  }

  // Détection automatique du sous-domaine (ex: shop.yetufy.com ou shop.localhost)
  detectSubdomain(): string | null {
    const hostname = window.location.hostname.toLowerCase();

    // Si adresse IP directe (ex: 127.0.0.1 ou 192.168.x.x), domaine central
    if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname)) {
      return null;
    }

    const parts = hostname.split('.');

    // Développement local : ex: "boutique.localhost"
    if (hostname.includes('localhost')) {
      if (parts.length >= 2 && parts[0] !== 'localhost' && parts[0] !== 'www') {
        return parts[0];
      }
      return null;
    }

    // Production : ex: "boutique.yetufy.com" (parts = ["boutique", "yetufy", "com"])
    if (parts.length >= 3) {
      const subdomain = parts[0];
      const reservedSubdomains = ['www', 'api', 'admin', 'mail', 'app'];
      if (!reservedSubdomains.includes(subdomain)) {
        return subdomain;
      }
    }

    return null;
  }

  // Construit l'URL publique complète pour accéder au sous-domaine d'une boutique
  getTenantUrl(tenantOrSlug: Tenant | string): string {
    const slug = typeof tenantOrSlug === 'string' ? tenantOrSlug : tenantOrSlug.slug;

    if (typeof tenantOrSlug !== 'string' && tenantOrSlug.url) {
      return tenantOrSlug.url;
    }

    const { hostname, protocol, port } = window.location;
    const portSuffix = port ? `:${port}` : '';

    // En développement local (ex: localhost, 127.0.0.1 ou sous-domaine déjà actif)
    if (hostname.includes('localhost') || /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname)) {
      return `${protocol}//${slug}.localhost${portSuffix}/`;
    }

    // En production : extrait le domaine de base (ex: yetufy.com)
    const parts = hostname.split('.');
    const rootDomain = parts.length >= 3 ? parts.slice(-2).join('.') : hostname;
    return `${protocol}//${slug}.${rootDomain}${portSuffix}/`;
  }

  /**
   * Retourne l'origine du backend Laravel (central ou sous-domaine tenant).
   * Ex. dev : http://{slug}.localhost:8000 | central : http://localhost:8000
   * Ex. prod : https://{slug}.yetufy.com | central : https://www.yetufy.com
   */
  getBackendBaseUrl(tenantOrSlug?: Tenant | string | null): string {
    const { protocol, hostname, portSuffix, rootDomain } = this.getApiOriginParts();
    const rawSlug = typeof tenantOrSlug === 'string'
      ? tenantOrSlug
      : (tenantOrSlug?.slug ?? this.detectSubdomain() ?? this.activeTenantSlug());

    if (!rawSlug) {
      return `${protocol}//${hostname}${portSuffix}`;
    }

    const normalizedSlug = rawSlug.trim().toLowerCase().replace(/_/g, '-');
    const currentTenant = typeof tenantOrSlug === 'object' && tenantOrSlug
      ? tenantOrSlug
      : this.activeTenant();

    if (currentTenant?.url) {
      try {
        const tenantHost = new URL(currentTenant.url).hostname.toLowerCase();
        const isStandardSubdomain =
          tenantHost === `${normalizedSlug}.localhost`
          || tenantHost === `${normalizedSlug}.${rootDomain}`;
        if (!isStandardSubdomain && tenantHost && tenantHost !== 'localhost') {
          return `${protocol}//${tenantHost}${portSuffix}`;
        }
      } catch {
        // Ignore invalid stored URL and fall back to standard subdomain format
      }
    }

    if (hostname === 'localhost' || hostname.endsWith('.localhost') || /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
      return `${protocol}//${normalizedSlug}.localhost${portSuffix}`;
    }

    return `${protocol}//${normalizedSlug}.${rootDomain}${portSuffix}`;
  }

  /**
   * Construit l'URL complète vers le panel Filament correspondant :
   * - Si un tenant est actif (sous-domaine, contexte ou fallback), cible le panel Vendeur (/vendeur/...).
   * - Sinon, cible le panel central Admin (/admin/...).
   */
  getFilamentUrl(
    vendeurPath: string = '/vendeur',
    centralAdminPath: string = '/admin',
    fallbackTenantSlug?: string | null,
  ): string {
    const activeSlug = this.detectSubdomain() || this.activeTenantSlug() || fallbackTenantSlug || null;

    if (activeSlug) {
      const normalizedVendeurPath = this.normalizePanelPath(vendeurPath, '/vendeur');
      return `${this.getBackendBaseUrl(activeSlug)}${normalizedVendeurPath}`;
    }

    const normalizedAdminPath = this.normalizePanelPath(centralAdminPath, '/admin');
    return `${this.getBackendBaseUrl(null)}${normalizedAdminPath}`;
  }

  private normalizePanelPath(path: string, panelPrefix: '/vendeur' | '/admin'): string {
    const trimmed = path.trim();
    if (!trimmed || trimmed === '/') {
      return panelPrefix;
    }

    const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
    if (withLeadingSlash === panelPrefix || withLeadingSlash.startsWith(`${panelPrefix}/`)) {
      return withLeadingSlash;
    }

    return `${panelPrefix}${withLeadingSlash}`;
  }

  private getApiOriginParts(): {
    protocol: string;
    hostname: string;
    portSuffix: string;
    rootDomain: string;
  } {
    try {
      const parsed = new URL(environment.apiUrl);
      const hostname = parsed.hostname.toLowerCase();
      const portSuffix = parsed.port ? `:${parsed.port}` : '';
      const rootDomain = hostname.replace(/^(www|api)\./, '');
      return {
        protocol: parsed.protocol,
        hostname,
        portSuffix,
        rootDomain,
      };
    } catch {
      const { protocol, hostname } = window.location;
      const isLocal = hostname.includes('localhost') || /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname);
      const parts = hostname.split('.');
      const rootDomain = isLocal
        ? 'localhost'
        : (parts.length >= 3 ? parts.slice(-2).join('.') : hostname).replace(/^(www|api)\./, '');
      return {
        protocol,
        hostname: isLocal ? 'localhost' : hostname,
        portSuffix: isLocal ? ':8000' : '',
        rootDomain,
      };
    }
  }
}
