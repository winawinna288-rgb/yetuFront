import { Routes } from '@angular/router';
import { Public } from './layout/public/public/public';
import { Publictenant } from './layout/public-tenant/publictenant/publictenant';
import { HomePage } from './pages/public/home-page/home-page';
import { Homepages } from './components/public-tenant/home-page/home-page';
import { ProduitTenant } from './components/public-tenant/produit-tenant/produit-tenant';
import { CategoriesTenant } from './components/public-tenant/categories-tenant/categories-tenant';
import { PanierTenant } from './components/public-tenant/panier-tenant/panier-tenant';
import { OrdersTenant } from './components/public-tenant/orders-tenant/orders-tenant';
import {StepperTenant} from './pages/public/stepper-tenant/stepper-tenant';
import { Register } from './pages/public/register/register';
import { Login } from './pages/public/login/login';
import { StoreChoices } from './pages/public/store-choices/store-choices';
import { isTenantDomainGuard, isCentralDomainGuard } from './core/guards/subdomain.guard';
import LoginSimplePage from './components/spartan/public-acheteur/login';
import SignupSimplePage from './components/spartan/public-acheteur/register'


import { authGuard, guestGuard } from './core/guards/auth.guard';
import { buyerGuard } from './core/guards/BuyerGuard.guard';
import { tenantAdminGuard } from './core/guards/tenantAdminGuard.guard';

export const routes: Routes = [
    // ==========================================
    // 1. TENANT STORE SUBDOMAIN ROUTES (e.g. mon-shop.yetufy.com or mon-shop.localhost:4200)
    // ==========================================
    {
        path:'',
        canMatch:[isTenantDomainGuard],
        children:[
            {
                path:'',
                component:Publictenant,
                children:[
                    {path:'',component:Homepages},
                    {path:'product/:slug',component:ProduitTenant},
                    {path:'category/:slug',component:CategoriesTenant},
                    {path:'cart',component:PanierTenant},
                    {path:'orders',component:OrdersTenant},
                ]

            },
            {
                path:'login',
                component:LoginSimplePage
            },
            {
              path:'register',
              component: SignupSimplePage
            },
            {
                path: 'admin',
                loadComponent: () => import('./layout/Admin-tenant/admin/admin').then((module) => module.Admin),
                canActivate: [authGuard, tenantAdminGuard],
                children: [
                    { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
                    { path: 'dashboard', loadComponent: () => import('./components/Admin-tenant/dashboard/dashboard').then((module) => module.Dashboard) },
                    { path: 'activities', loadComponent: () => import('./components/Admin-tenant/analytics-admin/analytics-admin').then((module) => module.AnalyticsAdmin) },
                    { path: 'settings', loadComponent: () => import('./components/Admin-tenant/setting-admin/setting-admin').then((module) => module.SettingAdmin) },
                    { path: 'orders', loadComponent: () => import('./components/Admin-tenant/order-admin/order-admin').then((module) => module.OrderAdmin) },
                    { path: 'products', loadComponent: () => import('./components/Admin-tenant/products-admin/products-admin').then((module) => module.ProductsAdmin) },
                    { path: 'tasks/:resource', loadComponent: () => import('./components/Admin-tenant/resource-admin/resource-admin').then((module) => module.TenantResourceAdmin) },
                ],
            },
            {
                path: 'admin-acheteur',
                loadComponent: () => import('./layout/admin-acheteur/admin-acheteur').then((module) => module.AdminAcheteur),
                canActivate: [authGuard, buyerGuard],
                children: [
                    { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
                    { path: 'dashboard', loadComponent: () => import('./components/Admin-acheteur/dashbord/dashbord').then((module) => module.Dashbord) },
                    { path: 'orders', loadComponent: () => import('./components/Admin-acheteur/order/order').then((module) => module.Order) },
                    { path: 'wishlist', loadComponent: () => import('./components/Admin-acheteur/wishlist/wishlist').then((module) => module.Wishlist) },
                    { path: 'loyalty', loadComponent: () => import('./components/Admin-acheteur/fidelite/fidelite').then((module) => module.Fidelite) },
                    { path: 'addresses', loadComponent: () => import('./components/Admin-acheteur/adresse/adresse').then((module) => module.Adresse) },
                    { path: 'returns', loadComponent: () => import('./components/Admin-acheteur/refund/refund').then((module) => module.Refund) },
                ],
            },

            { path: '**', redirectTo: '' }
        ]

    },
    // ==========================================
    // 2. CENTRAL PLATFORM HOMEPAGE (yetufy.com or localhost:4200)
    // ==========================================
    {
        path: '',
        canMatch: [isCentralDomainGuard], // Only active on yetufy.com / localhost without subdomain
        component: Public,
        children: [
            {
                path: '',
                component: HomePage,
            }
        ]
    },
    // ==========================================
    // 3. COMMON PUBLIC ROUTES
    // ==========================================
    { path: 'tenant-signup', component: StepperTenant },
    { path: 'login', component: Login },
    { path: 'StoreChoices', component: StoreChoices },
    { path: 'register', component: Register },
     { path: '**', redirectTo: '' }
];
