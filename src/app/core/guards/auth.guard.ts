import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, CanDeactivateFn, RedirectCommand, Router, RouterStateSnapshot } from '@angular/router';
import { AuthUsers } from '../services/auth-Tenant';
import { Form } from '@angular/forms';

/**
 * Empêche l'accès aux pages réservées aux utilisateurs connectés (/tenant-signup, /admin)
 * Redirige vers /login si non authentifié.
 */
// export const authGuard: CanActivateFn = () => {
//   const authService = inject(AuthUsers);
//   const router = inject(Router);

//   if (authService.isAuthenticated()) {
//     return true;
//   }
//   router.navigate(['/login']);
//   return false;
// };

export const authGuard: CanActivateFn =(
  _route: ActivatedRouteSnapshot,
  _state: RouterStateSnapshot,
)=>{
  const authService = inject(AuthUsers);

  // Le SSO transmet le jeton dans le fragment (jamais dans la requête HTTP).
  const ssoToken = new URLSearchParams(window.location.hash.slice(1)).get('access_token');
  if (ssoToken) {
    authService.acceptSsoToken(ssoToken);
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}`);
  }

  return authService.isAuthenticated() ? true : inject(Router).createUrlTree(['/login']);
}

// export const unsavedChangesGuard: CanDeactivateFn<Form> =(
//   component: Form,
//   currentRoute: ActivatedRouteSnapshot,
//   currentState: RouterStateSnapshot,
//   nextState: RouterStateSnapshot,
// )=>{
//   return component.getControl()
//    ? confirm('You have unsaved changes. Are you sure you want to leave?')
//   : true;

// }

/**
 * Empêche l'accès aux pages de connexion/inscription pour un utilisateur déjà connecté
 */
export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthUsers);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree(['/tenant-signup']);
};
