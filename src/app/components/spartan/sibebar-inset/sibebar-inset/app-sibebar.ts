import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideShoppingBag } from '@ng-icons/lucide';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';
import { AuthUsers } from '../../../../core/services/auth-Tenant';
import { TenantContextService } from '../../../../core/services/tenant-context';
import { datta } from '../../shared/datta';
import { NavvMain } from '../../shared/navv-main';
import { NavvSecondary } from '../../shared/navv-secondary';
import { NavvUser } from '../../shared/navv-user';

@Component({
	selector: 'spartan-app-sidebar-inset',
	imports: [HlmSidebarImports, NgIcon, RouterLink, NavvMain, NavvUser, NavvSecondary],
	providers: [provideIcons({ lucideShoppingBag })],
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: `
		<div hlmSidebarWrapper>
			<hlm-sidebar variant="inset">
				<hlm-sidebar-header>
					<ul hlmSidebarMenu>
						<li hlmSidebarMenuItem>
							<a hlmSidebarMenuButton size="lg" routerLink="/admin-acheteur/dashboard">
								<div
									class="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg"
								>
									<ng-icon name="lucideShoppingBag" class="text-base" />
								</div>
								<div class="grid flex-1 text-left text-sm leading-tight">
									<span class="truncate font-medium">{{ tenantName() }}</span>
									<span class="truncate text-xs">Espace acheteur</span>
								</div>
							</a>
						</li>
					</ul>
				</hlm-sidebar-header>

				<hlm-sidebar-content>
					<spartan-nav-main [items]="data.navMain" />
					<spartan-nav-secondary class="mt-auto" [items]="data.navSecondary" />
				</hlm-sidebar-content>
				<hlm-sidebar-footer>
					<spartan-nav-user [user]="user()" (logout)="logout.emit()" />
				</hlm-sidebar-footer>
			</hlm-sidebar>
			<ng-content />
		</div>
	`,
})
export class AppSidebarInset {
	public readonly data = datta;
	public readonly logout = output<void>();
	private readonly authUsers = inject(AuthUsers);
	private readonly tenantContext = inject(TenantContextService);
	public readonly user = computed(() => {
		const currentUser = this.authUsers.currentUser();
		const name = currentUser?.name || `${currentUser?.first_name ?? ''} ${currentUser?.last_name ?? ''}`.trim() || currentUser?.email || 'Acheteur';
		return { name, email: currentUser?.email ?? '', avatar: '' };
	});
	public readonly tenantName = computed(() => {
		const slug = this.tenantContext.detectSubdomain();
		const tenant = this.tenantContext.activeTenant();
		return tenant?.slug === slug && tenant.raison_sociale ? tenant.raison_sociale : slug || 'Ma boutique';
	});
}
