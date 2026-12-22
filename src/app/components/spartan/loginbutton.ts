import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideHeart, lucideLayoutDashboard, lucideLogOut, lucideShoppingBag, lucideStore, lucideUserRound } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { AuthUsers } from '../../core/services/auth-Tenant';
import { TenantAccountContextService } from '../../core/services/tenant-account-context';

@Component({
	selector: 'spartan-dropdown-icons',
	imports: [HlmDropdownMenuImports, HlmButtonImports, NgIcon, RouterLink],
	providers: [provideIcons({ lucideUserRound, lucideLayoutDashboard, lucideShoppingBag, lucideHeart, lucideStore, lucideLogOut })],
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: `
		@if (accountContext.kind() === 'guest') {
			<a hlmBtn variant="ghost" routerLink="/login" class="h-10 rounded-full border border-slate-200/80 bg-white/80 px-4 text-[13.5px] font-medium text-slate-700 shadow-xs backdrop-blur-sm transition hover:border-emerald-300 hover:text-emerald-700 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-emerald-600/50 dark:hover:text-emerald-400"><ng-icon name="lucideUserRound" class="mr-2" />Connexion</a>
		} @else if (accountContext.kind() === 'checking') {
			<button hlmBtn variant="ghost" size="icon" class="size-10 rounded-full border border-slate-200/80 bg-white/80 text-slate-500 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-400" disabled aria-label="Vérification du compte"><ng-icon name="lucideUserRound" /></button>
		} @else {
			<button hlmBtn variant="ghost" size="icon" class="size-10 rounded-full border border-slate-200/80 bg-white/80 text-slate-700 shadow-xs transition hover:border-emerald-300 hover:text-emerald-700 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-emerald-600/50 dark:hover:text-emerald-400" [hlmDropdownMenuTrigger]="menu" align="end" aria-label="Ouvrir le menu du compte">
				<span class="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-emerald-50 to-teal-100 text-emerald-800 dark:from-emerald-950 dark:to-teal-900 dark:text-emerald-300">{{ initials() }}</span>
			</button>

			<ng-template #menu>
				<hlm-dropdown-menu class="w-64 rounded-2xl border border-slate-200/70 bg-white/95 shadow-xl backdrop-blur-xl dark:border-slate-800/70 dark:bg-slate-950/95">
					<hlm-dropdown-menu-label>
						<div class="grid gap-0.5 px-1 py-1.5">
							<span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">{{ accountLabel() }}</span>
							<span class="truncate text-sm font-semibold text-slate-900 dark:text-white">{{ userName() }}</span>
							<span class="truncate text-xs font-normal text-slate-500 dark:text-slate-400">{{ userEmail() }}</span>
						</div>
					</hlm-dropdown-menu-label>
					<hlm-dropdown-menu-separator />
					<hlm-dropdown-menu-group>
						@if (accountContext.kind() === 'buyer') {
							<a hlmDropdownMenuItem routerLink="/admin-acheteur/dashboard"><ng-icon name="lucideLayoutDashboard" />Tableau de bord acheteur</a>
							<a hlmDropdownMenuItem routerLink="/admin-acheteur/orders"><ng-icon name="lucideShoppingBag" />Mes commandes</a>
							<a hlmDropdownMenuItem routerLink="/admin-acheteur/wishlist"><ng-icon name="lucideHeart" />Liste de souhaits</a>
						} @else if (accountContext.kind() === 'tenant') {
							<a hlmDropdownMenuItem routerLink="/admin/dashboard"><ng-icon name="lucideStore" />Administration boutique</a>
						}
					</hlm-dropdown-menu-group>
					<hlm-dropdown-menu-separator />
					<button hlmDropdownMenuItem variant="destructive" (click)="logout()"><ng-icon name="lucideLogOut" />Se déconnecter</button>
				</hlm-dropdown-menu>
			</ng-template>
		}
	`,
})
export class DropdownIcons {
	private readonly authUsers = inject(AuthUsers);
	readonly accountContext = inject(TenantAccountContextService);
	private readonly router = inject(Router);
	private readonly user = this.authUsers.currentUser;
	readonly userName = computed(() => {
		const user = this.user();
		return user?.name || `${user?.first_name ?? ''} ${user?.last_name ?? ''}`.trim() || 'Compte connecté';
	});
	readonly accountLabel = computed(() => this.accountContext.kind() === 'buyer' ? 'Espace acheteur' : this.accountContext.kind() === 'tenant' ? 'Compte tenant' : 'Compte');
	readonly userEmail = computed(() => this.user()?.email ?? '');
	readonly initials = computed(() => this.userName().trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'A');

	logout(): void {
		this.authUsers.logout();
		void this.router.navigateByUrl('/');
	}
}
