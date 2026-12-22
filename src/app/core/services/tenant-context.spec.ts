import { environment } from '../../../environments/environment';
import { data } from '../../components/spartan/shared/data';
import { TenantContextService } from './tenant-context';
import { getTenantFilamentCreatePath, TENANT_FILAMENT_CREATE_PATHS } from './tenant-filament-routes';

describe('TenantContextService Filament URLs', () => {
  let service: TenantContextService;

  beforeEach(() => {
    localStorage.clear();
    service = new TenantContextService();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('builds the tenant Filament vendeur URL from activeTenantSlug', () => {
    service.setTenant('ma-boutique');
    const url = service.getFilamentUrl('/vendeur/products/produits', '/admin');
    const apiParsed = new URL(environment.apiUrl);
    const portSuffix = apiParsed.port ? `:${apiParsed.port}` : '';
    const rootDomain = apiParsed.hostname.replace(/^(www|api)\./, '');

    expect(url).toBe(`${apiParsed.protocol}//ma-boutique.${rootDomain}${portSuffix}/vendeur/products/produits`);
  });

  it('normalizes underscores in tenant slugs to hyphens for subdomains', () => {
    service.setTenant('ma_super_boutique');
    const url = service.getFilamentUrl('/vendeur', '/admin');
    const apiParsed = new URL(environment.apiUrl);
    const portSuffix = apiParsed.port ? `:${apiParsed.port}` : '';
    const rootDomain = apiParsed.hostname.replace(/^(www|api)\./, '');

    expect(url).toBe(`${apiParsed.protocol}//ma-super-boutique.${rootDomain}${portSuffix}/vendeur`);
  });

  it('falls back to central admin URL when no tenant is active', () => {
    const url = service.getFilamentUrl('/vendeur/products/produits', '/admin/posts/posts');
    const apiOrigin = new URL(environment.apiUrl).origin;

    expect(url).toBe(`${apiOrigin}/admin/posts/posts`);
  });

  it('keeps tenant lists in Angular and maps each creation task to Filament', () => {
    service.setTenant('demo-shop');

    for (const item of data.navMain) {
      expect(item.url.startsWith('/admin')).toBe(true);

      for (const subItem of item.items ?? []) {
        expect(subItem.url.startsWith('/admin')).toBe(true);
        if (subItem.url.startsWith('/admin/tasks/')) {
          const resource = subItem.url.split('/').pop() ?? '';
          const filamentPath = getTenantFilamentCreatePath(resource);
          expect(filamentPath).toBeTruthy();
          if (filamentPath) {
            expect(filamentPath).toMatch(/^\/vendeur\/.+\/create$/);
            expect(service.getFilamentUrl(filamentPath)).toMatch(/^https?:\/\/demo-shop\.[^/]+\/vendeur\/.+\/create$/);
          }
        }
      }
    }

    const productCreate = data.navMain.find((item) => item.title === 'Produits')?.items?.find((item) => item.title === 'Créer un produit');
    expect(productCreate?.filamentPath).toBe('/vendeur/products/produits/create');
    expect(TENANT_FILAMENT_CREATE_PATHS.orders).toBe('/vendeur/commandes/commandes/create');
  });
});
