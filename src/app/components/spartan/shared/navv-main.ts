import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
	lucideAward,
	lucideChevronRight,
	lucideHeart,
	lucideLayoutDashboard,
	lucideMapPinned,
	lucideRotateCcw,
	lucideShoppingBag,
} from '@ng-icons/lucide';
import { HlmCollapsibleImports } from '@spartan-ng/helm/collapsible';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';

@Component({
	selector: 'spartan-nav-main',
	imports: [HlmSidebarImports, NgIcon, HlmCollapsibleImports, RouterLink, RouterLinkActive],
	providers: [provideIcons({ lucideLayoutDashboard, lucideShoppingBag, lucideHeart, lucideAward, lucideMapPinned, lucideRotateCcw, lucideChevronRight })],
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: `
		<hlm-sidebar-group>
			<div hlmSidebarGroupLabel>{{ groupLabel() }}</div>
			<ul hlmSidebarMenu>
				@for (item of items(); track $index) {
					<hlm-collapsible [expanded]="item.isActive ?? false">
						<li hlmSidebarMenuItem>
							<a hlmSidebarMenuButton [routerLink]="item.url" routerLinkActive="bg-emerald-600 text-white shadow-md shadow-emerald-500/20 hover:bg-emerald-600 hover:text-white" [routerLinkActiveOptions]="{ exact: true }">
								<ng-icon [name]="item.icon" />
								{{ item.title }}
							</a>
							@if (item.items; as subItems) {
								<button hlmCollapsibleTrigger hlmSidebarMenuAction class="data-[state=open]:rotate-90">
									<ng-icon name="lucideChevronRight" />
								</button>
								<hlm-collapsible-content>
									<ul hlmSidebarMenuSub>
										@for (subItem of subItems; track $index) {
											<li hlmSidebarMenuSubItem>
											<a hlmSidebarMenuSubButton [routerLink]="subItem.url" routerLinkActive="text-emerald-700 dark:text-emerald-300" [routerLinkActiveOptions]="{ exact: true }">{{ subItem.title }}</a>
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
	`,
})
export class NavvMain {
	public readonly groupLabel = input('Mon espace');
	public readonly items = input.required<
		{
			title: string;
			url: string;
			icon: string;
			isActive?: boolean;
			items?: {
				title: string;
				url: string;
			}[];
		}[]
	>();
}
