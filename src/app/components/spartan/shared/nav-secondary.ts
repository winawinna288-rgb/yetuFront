import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideStore } from '@ng-icons/lucide';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';
import type { NavSecondaryItem } from './data';

@Component({
	selector: 'spartan-nav-secondary',
	imports: [HlmSidebarImports, NgIcon, RouterLink],
	providers: [provideIcons({ lucideStore })],
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: `
		<hlm-sidebar-group>
			<div hlmSidebarGroupContent>
				<ul hlmSidebarMenu>
					@for (item of items(); track $index) {
						<li hlmSidebarMenuItem>
							@if (isExternalUrl(item.url)) {
								<a hlmSidebarMenuButton size="sm" [href]="item.url">
									<ng-icon [name]="item.icon" />
									{{ item.title }}
								</a>
							} @else {
								<a hlmSidebarMenuButton size="sm" [routerLink]="item.url">
									<ng-icon [name]="item.icon" />
									{{ item.title }}
								</a>
							}
						</li>
					}
				</ul>
			</div>
		</hlm-sidebar-group>
	`,
})
export class NavSecondary {
	public readonly items = input.required<NavSecondaryItem[]>();

	protected isExternalUrl(url: string): boolean {
		return /^https?:\/\//i.test(url);
	}
}
