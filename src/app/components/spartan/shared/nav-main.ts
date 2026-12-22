import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
	lucideBarChart3,
	lucideBell,
	lucideBookOpen,
	lucideBot,
	lucideChevronRight,
	lucideCreditCard,
	lucideEye,
	lucideLayoutDashboard,
	lucideMegaphone,
	lucideMessageSquare,
	lucideNewspaper,
	lucidePackage,
	lucideSettings2,
	lucideShoppingBag,
	lucideShoppingCart,
	lucideSquareTerminal,
	lucideTruck,
	lucideUsers,
	lucideWarehouse,
} from '@ng-icons/lucide';
import { HlmCollapsibleImports } from '@spartan-ng/helm/collapsible';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';
import type { NavMainItem } from './data';
import { TenantContextService } from '../../../core/services/tenant-context';

@Component({
	selector: 'spartan-nav-main',
	imports: [HlmSidebarImports, NgIcon, HlmCollapsibleImports, RouterLink, RouterLinkActive],
	providers: [
		provideIcons({
			lucideLayoutDashboard,
			lucidePackage,
			lucideShoppingBag,
			lucideShoppingCart,
			lucideTruck,
			lucideMegaphone,
			lucideWarehouse,
			lucideUsers,
			lucideNewspaper,
			lucideBarChart3,
			lucideEye,
			lucideBell,
			lucideSettings2,
			lucideChevronRight,
			lucideCreditCard,
			lucideMessageSquare,
			lucideSquareTerminal,
			lucideBot,
			lucideBookOpen,
		}),
	],
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: `
		@for (group of groups(); track group.title) {
			<hlm-sidebar-group>
				<div hlmSidebarGroupLabel>{{ group.title }}</div>
				<ul hlmSidebarMenu>
					@for (item of group.items; track item.title) {
						<hlm-collapsible [expanded]="item.isActive ?? false">
							<li hlmSidebarMenuItem>
								@if (isExternalUrl(item.url) || item.filamentPath) {
									<a hlmSidebarMenuButton [href]="resolvedUrl(item.url, item.filamentPath)" target="_blank" rel="noopener noreferrer">
										<ng-icon [name]="item.icon" />{{ item.title }}
									</a>
								} @else {
									<a
										hlmSidebarMenuButton
										[routerLink]="item.url"
										routerLinkActive="bg-sidebar-accent text-sidebar-accent-foreground font-medium"
										[routerLinkActiveOptions]="{ exact: true }"
										ariaCurrentWhenActive="page"
									>
										<ng-icon [name]="item.icon" />{{ item.title }}
									</a>
								}
								@if (item.items?.length) {
									<button hlmCollapsibleTrigger hlmSidebarMenuAction aria-label="Ouvrir le groupe {{ item.title }}" class="data-[state=open]:rotate-90">
										<ng-icon name="lucideChevronRight" />
									</button>
									<hlm-collapsible-content>
										<ul hlmSidebarMenuSub>
											@for (subItem of item.items; track subItem.title) {
												<li hlmSidebarMenuSubItem>
													@if (isExternalUrl(subItem.url) || subItem.filamentPath) {
														<a hlmSidebarMenuSubButton [href]="resolvedUrl(subItem.url, subItem.filamentPath)" target="_blank" rel="noopener noreferrer">{{ subItem.title }}</a>
													} @else {
														<a hlmSidebarMenuSubButton [routerLink]="subItem.url">{{ subItem.title }}</a>
													}
												</li>
											}
										</ul>
									</hlm-collapsible-content>
								}
							</li>
						</hlm-collapsible>
					}
				</ul>
			</hlm-sidebar-group>
		}
	`,
})
export class NavMain {
	public readonly items = input.required<NavMainItem[]>();
	private readonly tenantContext = inject(TenantContextService);
	public readonly groups = computed(() => {
		const groups = new Map<string, NavMainItem[]>();
		for (const item of this.items()) {
			const title = item.group ?? 'Gestion';
			groups.set(title, [...(groups.get(title) ?? []), item]);
		}
		return [...groups.entries()].map(([title, items]) => ({ title, items }));
	});

	protected isExternalUrl(url: string): boolean {
		return /^https?:\/\//i.test(url);
	}

	protected resolvedUrl(url: string, filamentPath?: string): string {
		return filamentPath ? this.tenantContext.getFilamentUrl(filamentPath) : url;
	}
}
