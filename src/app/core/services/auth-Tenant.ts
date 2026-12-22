import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { User } from '../models/user';
import { environment } from '../../../environments/environment';
import { Tenant } from '../models/tenant';



import { Observable, catchError, map, switchMap, tap, throwError } from 'rxjs';
import { TenantContextService } from './tenant-context';

export interface AuthResponse {
    user: any;
    access_token: string;
    token_type: string;
}

@Injectable({
    providedIn: 'root'
})
export class AuthUsers {
    private http = inject(HttpClient);
    private tenantContext = inject(TenantContextService);
    private url = environment.apiUrl;

    // Signals pour l'état de la session
    public currentUser = signal<User | null>(null);
    public isAuthenticated = signal<boolean>(!!localStorage.getItem('auth_token'));

    constructor() {
        // Restaurer l'utilisateur sauvegardé au rechargement de la page
        const savedUser = localStorage.getItem('user_data');
        if (savedUser) {
            try {
                this.currentUser.set(JSON.parse(savedUser));
            } catch (e) {
                this.logout();
            }
        }
    }

   createUser(user: User): Observable<AuthResponse> {
     const payload = {
        name:`${user.first_name} ${user.last_name}`.trim(),
        email:user.email,
        password:user.password,
        password_confirmation: user.confirmPassword
     };
     return this.http.post<AuthResponse>(`${this.url}/register`, payload).pipe(
       tap((response) => this.storeSession(response))
     );
   }

   login(credentials: { email: string; password: string }): Observable<AuthResponse> {
     return this.http.post<AuthResponse>(`${this.url}/login`, credentials).pipe(
       tap((response) => this.storeSession(response))
     );
   }

   /** Creates the user and tenant-local Client profile through the active tenant API. */
   registerBuyer(payload: { name: string; email: string; password: string; password_confirmation: string }): Observable<AuthResponse> {
     const tenantApiUrl = this.getTenantApiUrl();
     if (!tenantApiUrl) {
       return throwError(() => new Error('L’inscription acheteur doit être effectuée depuis la boutique.'));
     }

     return this.http.post<AuthResponse>(`${tenantApiUrl}/register`, payload).pipe(
       tap((response) => this.storeSession(response))
     );
   }

   /** Authenticates on the active tenant and confirms the account has its Client profile. */
   loginBuyer(credentials: { email: string; password: string }): Observable<AuthResponse> {
     const tenantApiUrl = this.getTenantApiUrl();
     if (!tenantApiUrl) {
       return throwError(() => new Error('La connexion acheteur doit être effectuée depuis la boutique.'));
     }

     return this.http.post<AuthResponse>(`${tenantApiUrl}/login`, credentials).pipe(
       tap((response) => this.storeSession(response)),
       switchMap((response) => this.http.get<{ authorized: true }>(`${tenantApiUrl}/account/access`).pipe(
         map(() => response),
         catchError((error) => {
           this.logout();
           return throwError(() => error);
         })
       ))
     );
   }

   fetchCurrentUser(): Observable<User> {
     return this.http.get<User>(`${this.url}/user`).pipe(
       tap((user) => {
         this.currentUser.set(user);
         localStorage.setItem('user_data', JSON.stringify(user));
       })
     );
   }

   getTenantSsoLoginUrl(tenantId: string): Observable<{ sso_url: string }> {
     return this.http.get<{ sso_url: string }>(`${this.url}/tenants/${encodeURIComponent(tenantId)}/sso-login`);
   }

   private getTenantApiUrl(): string | null {
     const slug = this.tenantContext.detectSubdomain();
     return slug ? `${this.tenantContext.getBackendBaseUrl(slug)}/api/v1` : null;
   }

   private storeSession(response: AuthResponse): void {
     if (!response?.access_token) return;
     localStorage.setItem('auth_token', response.access_token);
     localStorage.setItem('user_data', JSON.stringify(response.user));
     this.currentUser.set(response.user);
     this.isAuthenticated.set(true);
   }

   acceptSsoToken(token: string): void {
     localStorage.setItem('auth_token', token);
     this.isAuthenticated.set(true);
   }

   createTenant(tenant: Tenant): Observable<Tenant> {
     return this.http.post<Tenant>(this.url, tenant);
   }

    logout(): void {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_data');
        this.currentUser.set(null);
        this.isAuthenticated.set(false);
    }
}

