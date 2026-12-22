import { TENANT_FILAMENT_CREATE_PATHS, TenantFilamentResource } from '../../../core/services/tenant-filament-routes';

export interface NavSubItem { title: string; url: string; filamentPath?: string; }
export interface NavMainItem { title: string; url: string; icon: string; group?: string; filamentPath?: string; isActive?: boolean; items?: NavSubItem[]; }
export interface NavSecondaryItem { title: string; url: string; icon: string; }
export interface NavUserData { name: string; email: string; avatar: string; }

const task = (title: string, resource: TenantFilamentResource): NavSubItem => ({ title, url: `/admin/tasks/${resource}` });
const filamentPage = (title: string, path: string, icon: string, group: string): NavMainItem => ({ title, url: path, filamentPath: path, icon, group });

export const data: {
  user: NavUserData;
  navMain: NavMainItem[];
  navSecondary: NavSecondaryItem[];
  projects: { name: string; url: string; icon: string }[];
} = {
  user: { name: 'Administrateur', email: '', avatar: '' },
  navMain: [
    { group: 'Dashboard', title: 'Tableau de bord', url: '/admin/dashboard', icon: 'lucideLayoutDashboard' },
    { group: 'Dashboard', title: 'Activités récentes', url: '/admin/activities', icon: 'lucideBarChart3' },
    {
      group: 'Market', title: 'Produits', url: '/admin/products', icon: 'lucidePackage', items: [
        { title: 'Tous les produits', url: '/admin/products' },
        { title: 'Créer un produit', url: '/admin/products', filamentPath: TENANT_FILAMENT_CREATE_PATHS.products },
        task('Catégories produits', 'product-categories'), task('Marques', 'brands'), task('Variantes', 'variants'),
        task('Fournisseurs produits', 'product-suppliers'), task('Promotions produits', 'product-promotions'),
      ],
    },
    {
      group: 'Market', title: 'Commandes', url: '/admin/orders', icon: 'lucideShoppingBag', items: [
        { title: 'Toutes les commandes', url: '/admin/orders' },
        { title: 'Créer une commande', url: '/admin/orders', filamentPath: TENANT_FILAMENT_CREATE_PATHS.orders },
        task('Lignes de commandes', 'order-lines'), task('Livraisons', 'deliveries'), task('Retours', 'returns'),
        task('Lignes de retours', 'return-lines'), task('Paiements', 'payments'), task('Remboursements', 'refunds'),
      ],
    },
    {
      group: 'Market', title: 'Inventaire', url: '/admin/tasks/inventories', icon: 'lucideWarehouse', items: [
        task('Inventaires', 'inventories'), task('Entrepôts', 'warehouses'), task('Mouvements de stock', 'stock-movements'), task('Fournisseurs', 'suppliers'),
      ],
    },
    {
      group: 'Market', title: 'Paniers', url: '/admin/tasks/carts', icon: 'lucideShoppingCart', items: [
        task('Paniers', 'carts'), task('Articles des paniers', 'cart-items'), task('Paniers abandonnés', 'abandoned-carts'),
        task('Relances', 'cart-reminders'), task('Règles de paniers', 'cart-rules'), task('Promotions paniers', 'cart-promotions'),
      ],
    },
    {
      group: 'Market', title: 'Achats', url: '/admin/tasks/purchase-orders', icon: 'lucideTruck', items: [
        task("Commandes d'achat", 'purchase-orders'), task("Lignes d'achat", 'purchase-lines'),
      ],
    },
    {
      group: 'Market', title: 'Promotions', url: '/admin/tasks/promotions', icon: 'lucideMegaphone', items: [
        task('Campagnes marketing', 'campaigns'), task('Promotions', 'promotions'), task('Promotions clients', 'promotion-clients'),
        task('Coupons', 'coupons'), task('Programmes de fidélité', 'loyalty-programs'),
      ],
    },
    { group: 'Market', title: 'Listes de souhaits', url: '/admin/tasks/wishlists', icon: 'lucideEye', items: [task('Listes de souhaits', 'wishlists'), task('Articles souhaités', 'wishlist-items')] },
    { group: 'Market', title: 'Avis clients', url: '/admin/tasks/reviews', icon: 'lucideMessageSquare', items: [task('Avis clients', 'reviews')] },
    { group: 'Market', title: 'Transactions fidélité', url: '/admin/tasks/loyalty-transactions', icon: 'lucideCreditCard', items: [task('Transactions fidélité', 'loyalty-transactions')] },
    {
      group: 'Blog', title: 'Articles', url: '/admin/tasks/posts', icon: 'lucideNewspaper', items: [
        task('Articles', 'posts'), task('Catégories du blog', 'blog-categories'), task('Liaisons catégories', 'post-category-links'),
      ],
    },
    {
      group: 'Paramètres', title: 'Paramètres', url: '/admin/settings', icon: 'lucideSettings2', items: [
        { title: 'Paramètres boutique', url: '/admin/settings' }, task('Devises', 'currencies'), task('Taxes', 'taxes'),
      ],
    },
    { group: 'Compte', title: 'Adresses', url: '/admin/tasks/addresses', icon: 'lucideUsers' },
    { group: 'Compte', title: 'Clients', url: '/admin/tasks/clients', icon: 'lucideUsers' },
    { group: 'Compte', title: 'Fournisseurs', url: '/admin/tasks/suppliers', icon: 'lucideTruck' },
    filamentPage('Utilisateurs', '/vendeur/users', 'lucideUsers', 'Compte'),
    filamentPage('Permissions', '/vendeur/permissions', 'lucideSquareTerminal', 'Bouclier'),
    { group: 'Partager', title: 'Comment Likes', url: '/admin/tasks/comment-likes', icon: 'lucideBookOpen' },
    { group: 'Partager', title: 'Mentions', url: '/admin/tasks/comment-mentions', icon: 'lucideBookOpen' },
    { group: 'Partager', title: 'Signalements', url: '/admin/tasks/comment-reports', icon: 'lucideBookOpen' },
    { group: 'Partager', title: 'Commentaires', url: '/admin/tasks/comments', icon: 'lucideBookOpen' },
    { group: 'Partager', title: 'Contacts', url: '/admin/tasks/contacts', icon: 'lucideUsers' },
    { group: 'Partager', title: 'Médias', url: '/admin/tasks/media', icon: 'lucideEye' },
    { group: 'Partager', title: 'Tags', url: '/admin/tasks/tags', icon: 'lucideBookOpen' },
    filamentPage('Rôles', '/vendeur/shield/roles', 'lucideBot', 'Filament Shield'),
  ],
  navSecondary: [{ title: 'Voir la boutique', url: '/', icon: 'lucideStore' }],
  projects: [],
};
