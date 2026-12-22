import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';
import { AuthUsers } from '../../../../core/services/auth-Tenant';
import { TenantContextService } from '../../../../core/services/tenant-context';
import { data, type NavMainItem, type NavSecondaryItem, type NavUserData } from '../../shared/data';
import { NavMain } from '../../shared/nav-main';
import { NavSecondary } from '../../shared/nav-secondary';
import { NavUser } from '../../shared/nav-user';

@Component({
	selector: 'spartan-app-sidebar-sticky',
	imports: [HlmSidebarImports, RouterLink, NavMain, NavUser, NavSecondary],
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: `
		<div hlmSidebarWrapper class="flex-col">
			<ng-content select="[header]" />
			<div class="flex flex-1">
				<hlm-sidebar sidebarContainerClass="top-(--header-height) h-[calc(100svh-var(--header-height))]">
					<hlm-sidebar-header>
						<ul hlmSidebarMenu>
							<li hlmSidebarMenuItem>
								<a hlmSidebarMenuButton size="lg" [routerLink]="dashboardUrl()">
									<div
										class="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg text-sm font-bold"
										aria-hidden="true"
									>
										Y
									</div>
									<div class="grid flex-1 text-left text-sm leading-tight">
										<span class="truncate font-semibold">Yetufy</span>
										<span class="truncate text-xs text-muted-foreground">Espace vendeur</span>
									</div>
								</a>
							</li>
						</ul>
					</hlm-sidebar-header>

					<hlm-sidebar-content>
						<spartan-nav-main [items]="navMain()" />
						<spartan-nav-secondary class="mt-auto" [items]="navSecondary()" />
					</hlm-sidebar-content>
					<hlm-sidebar-footer>
						<spartan-nav-user [user]="currentUser()" />
					</hlm-sidebar-footer>
				</hlm-sidebar>
				<ng-content />
			</div>
		</div>
	`,
})
export class AppSidebar {
	private readonly tenantContext = inject(TenantContextService);
	private readonly authUsers = inject(AuthUsers);
	private readonly router = inject(Router);
	private readonly routeUrl = signal(this.router.url.split('?')[0]);

	constructor() {
		this.router.events
			.pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
			.subscribe((event) => this.routeUrl.set(event.urlAfterRedirects.split('?')[0]));
	}

	public readonly dashboardUrl = computed(() => '/admin/dashboard');

	public readonly navMain = computed<NavMainItem[]>(() => {
		const currentPath = this.routeUrl();
		return data.navMain.map((item) => ({
			...item,
			isActive: currentPath === item.url || item.items?.some((subItem) => subItem.url === currentPath),
			items: item.items?.map((subItem) => subItem.filamentPath
				? { ...subItem, url: this.tenantContext.getFilamentUrl(subItem.filamentPath) }
				: subItem),
		}));
	});

	public readonly navSecondary = computed<NavSecondaryItem[]>(() => {
		const subdomain = this.tenantContext.detectSubdomain();
		const activeTenant = this.tenantContext.activeTenant() ?? this.authUsers.currentUser()?.tenants?.[0] ?? null;
		const activeSlug = this.tenantContext.activeTenantSlug() ?? activeTenant?.slug ?? null;

		return data.navSecondary.map((item) => {
			if (item.url === '/' && !subdomain && (activeTenant || activeSlug)) {
				return {
					...item,
					url: this.tenantContext.getTenantUrl(activeTenant ?? (activeSlug as string)),
				};
			}
			return item;
		});
	});

	public readonly currentUser = computed<NavUserData>(() => {
		const user = this.authUsers.currentUser();
		if (!user) {
			return data.user;
		}
		const displayName =
			user.name || `${user.first_name || ''} ${user.last_name || ''}`.trim() || data.user.name;
		return {
			name: displayName,
			email: user.email ?? data.user.email,
			avatar: (user as { avatar_url?: string }).avatar_url ?? data.user.avatar,
		};
	});
}
